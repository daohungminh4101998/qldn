import {
  AccountingDocument,
  CompanySettings,
  Partner,
  Product,
  TemplateSettings,
  Transaction,
} from '@/types';
import {
  DEFAULT_COMPANY_SETTINGS,
  DEFAULT_TEMPLATE_SETTINGS,
  SEED_DOCUMENTS,
  SEED_PARTNERS,
  SEED_PRODUCTS,
  SEED_TRANSACTIONS,
} from '@/data/seedData';
import { getSupabaseClient } from '@/lib/supabase';
import { generateId } from '@/utils/format';

const LOCAL_DB_KEY = 'tt_cms_database_v1';

export interface CmsDatabaseSnapshot {
  companySettings: CompanySettings;
  templateSettings: TemplateSettings;
  products: Product[];
  partners: Partner[];
  transactions: Transaction[];
  documents: AccountingDocument[];
}

/**
 * Tính toán lại Tồn kho & Công nợ một cách tất định (Idempotent 100%):
 * - Lưu cùng một chứng từ 1 lần hay 100 lần đều cho kết quả tồn kho & công nợ chính xác duy nhất.
 * - Bản nháp (status === 'draft') KHÔNG làm thay đổi tồn kho thực tế hay công nợ chính thức.
 * - Chỉ các chứng từ đã xác nhận / đã đính kèm chứng từ gốc mới được kết chuyển vào tồn kho & công nợ.
 */
export function recomputeLedgers(snapshot: CmsDatabaseSnapshot): CmsDatabaseSnapshot {
  const confirmedDocs = snapshot.documents.filter((d) => d.status !== 'draft');

  // 1. Tính lại tồn kho từng sản phẩm từ initialStock + Nhập kho / Hàng bán trả lại - Xuất kho
  const stockAdjustments = new Map<string, number>();

  for (const doc of confirmedDocs) {
    if (doc.type === 'inventory_import' || doc.type === 'sales_return') {
      for (const item of doc.items) {
        if (!item.productId) continue;
        const prev = stockAdjustments.get(item.productId) || 0;
        stockAdjustments.set(item.productId, prev + Number(item.quantity || 0));
      }
    } else if (doc.type === 'inventory_export') {
      for (const item of doc.items) {
        if (!item.productId) continue;
        const prev = stockAdjustments.get(item.productId) || 0;
        stockAdjustments.set(item.productId, prev - Number(item.quantity || 0));
      }
    }
  }

  const updatedProducts = snapshot.products.map((prod) => {
    const delta = stockAdjustments.get(prod.id) || 0;
    return {
      ...prod,
      stockQuantity: prod.initialStock + delta,
    };
  });

  // 2. Tính lại số tiền đã thu/chi & giảm trừ chiết khấu/trả hàng trên từng giao dịch
  const updatedTransactions = snapshot.transactions.map((tx) => {
    if (tx.status === 'cancelled') {
      return {
        ...tx,
        remainingDebt: 0,
      };
    }

    const txDocs = confirmedDocs.filter((d) => d.transactionId === tx.id);

    const paymentDocs = txDocs.filter((d) =>
      tx.type === 'sale'
        ? d.type === 'cash_receipt' || d.type === 'bank_credit_note'
        : d.type === 'cash_payment' || d.type === 'bank_debit_note'
    );

    // Nếu đã có chứng từ thu/chi chính thức liên kết -> lấy tổng chứng từ thu/chi chính thức (tránh cộng trùng với initialPaidAmount)
    const paidAmount =
      paymentDocs.length > 0
        ? paymentDocs.reduce((sum, d) => sum + Number(d.totalAmount || 0), 0)
        : Number(tx.initialPaidAmount || 0);

    // Các chứng từ giảm giá / hàng bán trả lại phát sinh SAU giao dịch (ledgerPosted === true)
    const postSaleAdjustments = txDocs.filter(
      (d) => (d.type === 'sales_return' || (d.type === 'discount_doc' && d.ledgerPosted))
    );
    const returnDeductionAmount = postSaleAdjustments.reduce(
      (sum, d) => sum + Number(d.totalAmount || 0),
      0
    );

    const remainingDebt = Math.max(0, tx.totalAmount - paidAmount - returnDeductionAmount);
    const nextStatus: Transaction['status'] =
      tx.status === 'draft'
        ? 'draft'
        : remainingDebt === 0 && paidAmount > 0
        ? 'completed'
        : 'confirmed';

    return {
      ...tx,
      paidAmount,
      returnDeductionAmount,
      remainingDebt,
      status: nextStatus,
    };
  });

  // Đánh dấu ledgerPosted chuẩn xác cho các chứng từ đã xác nhận
  const updatedDocuments = snapshot.documents.map((doc) => {
    if (doc.status === 'draft') {
      return { ...doc, ledgerPosted: false };
    }
    // Riêng chứng từ chiết khấu đã trừ thẳng trên hóa đơn mẫu CKGG0001 giữ nguyên cờ nếu false
    if (doc.id === 'doc_ckgg0001') {
      return doc;
    }
    return { ...doc, ledgerPosted: true };
  });

  return {
    ...snapshot,
    products: updatedProducts,
    transactions: updatedTransactions,
    documents: updatedDocuments,
  };
}

export function createSeedSnapshot(): CmsDatabaseSnapshot {
  return recomputeLedgers({
    companySettings: DEFAULT_COMPANY_SETTINGS,
    templateSettings: DEFAULT_TEMPLATE_SETTINGS,
    products: SEED_PRODUCTS,
    partners: SEED_PARTNERS,
    transactions: SEED_TRANSACTIONS,
    documents: SEED_DOCUMENTS,
  });
}

export function loadLocalSnapshot(): CmsDatabaseSnapshot {
  try {
    const raw = localStorage.getItem(LOCAL_DB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CmsDatabaseSnapshot;
      if (parsed.products && parsed.transactions && parsed.documents) {
        return recomputeLedgers(parsed);
      }
    }
  } catch {
    // fallback to seed
  }
  const seeded = createSeedSnapshot();
  saveLocalSnapshot(seeded);
  return seeded;
}

export function saveLocalSnapshot(snapshot: CmsDatabaseSnapshot): CmsDatabaseSnapshot {
  const normalized = recomputeLedgers(snapshot);
  localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(normalized));
  return normalized;
}

// ============================================================================
// ĐỒNG BỘ SUPABASE POSTGRESQL & SUPABASE STORAGE
// ============================================================================

function mapProductToRow(p: Product) {
  return {
    id: p.id,
    code: p.code,
    name: p.name,
    brand: p.brand,
    category: p.category,
    model: p.model,
    serial_number: p.serialNumber || null,
    unit: p.unit,
    import_price: p.importPrice,
    sell_price: p.sellPrice,
    vat_rate: p.vatRate,
    initial_stock: p.initialStock,
    stock_quantity: p.stockQuantity,
    min_stock: p.minStock,
    warranty_months: p.warrantyMonths,
    image_url: p.imageUrl || null,
    is_sample: Boolean(p.isSample),
    updated_at: new Date().toISOString(),
  };
}

function mapRowToProduct(r: Record<string, unknown>): Product {
  return {
    id: String(r.id),
    code: String(r.code),
    name: String(r.name),
    brand: String(r.brand || ''),
    category: r.category as Product['category'],
    model: String(r.model || ''),
    serialNumber: r.serial_number ? String(r.serial_number) : undefined,
    unit: String(r.unit || 'Chiếc'),
    importPrice: Number(r.import_price || 0),
    sellPrice: Number(r.sell_price || 0),
    vatRate: Number(r.vat_rate ?? 10),
    initialStock: Number(r.initial_stock || 0),
    stockQuantity: Number(r.stock_quantity || 0),
    minStock: Number(r.min_stock || 3),
    warrantyMonths: Number(r.warranty_months || 12),
    imageUrl: r.image_url ? String(r.image_url) : undefined,
    isSample: Boolean(r.is_sample),
    createdAt: String(r.created_at || new Date().toISOString()),
    updatedAt: String(r.updated_at || new Date().toISOString()),
  };
}

function mapPartnerToRow(p: Partner) {
  return {
    id: p.id,
    code: p.code,
    type: p.type,
    name: p.name,
    tax_code: p.taxCode,
    address: p.address,
    phone: p.phone,
    email: p.email || null,
    contact_person: p.contactPerson || null,
    bank_account: p.bankAccount || null,
    bank_name: p.bankName || null,
    initial_receivable: p.initialReceivable,
    initial_payable: p.initialPayable,
    notes: p.notes || null,
    is_sample: Boolean(p.isSample),
    updated_at: new Date().toISOString(),
  };
}

function mapRowToPartner(r: Record<string, unknown>): Partner {
  return {
    id: String(r.id),
    code: String(r.code),
    type: r.type as Partner['type'],
    name: String(r.name),
    taxCode: String(r.tax_code || ''),
    address: String(r.address || ''),
    phone: String(r.phone || ''),
    email: r.email ? String(r.email) : undefined,
    contactPerson: r.contact_person ? String(r.contact_person) : undefined,
    bankAccount: r.bank_account ? String(r.bank_account) : undefined,
    bankName: r.bank_name ? String(r.bank_name) : undefined,
    initialReceivable: Number(r.initial_receivable || 0),
    initialPayable: Number(r.initial_payable || 0),
    notes: r.notes ? String(r.notes) : undefined,
    isSample: Boolean(r.is_sample),
    createdAt: String(r.created_at || new Date().toISOString()),
    updatedAt: String(r.updated_at || new Date().toISOString()),
  };
}

function mapTransactionToRow(t: Transaction) {
  return {
    id: t.id,
    code: t.code,
    type: t.type,
    date: t.date,
    delivery_date: t.deliveryDate || null,
    partner_id: t.partnerId,
    partner_name: t.partnerName,
    partner_tax_code: t.partnerTaxCode,
    partner_address: t.partnerAddress,
    partner_phone: t.partnerPhone || null,
    partner_contact: t.partnerContact || null,
    items: t.items,
    subtotal: t.subtotal,
    total_discount: t.totalDiscount,
    amount_before_tax: t.amountBeforeTax,
    total_vat: t.totalVat,
    total_amount: t.totalAmount,
    amount_in_words: t.amountInWords,
    payment_method: t.paymentMethod,
    initial_paid_amount: t.initialPaidAmount,
    paid_amount: t.paidAmount,
    return_deduction_amount: t.returnDeductionAmount,
    remaining_debt: t.remainingDebt,
    total_cost: t.totalCost,
    gross_profit: t.grossProfit,
    status: t.status,
    not_applicable_doc_types: t.notApplicableDocTypes || [],
    notes: t.notes || null,
    is_sample: Boolean(t.isSample),
    updated_at: new Date().toISOString(),
  };
}

function mapRowToTransaction(r: Record<string, unknown>): Transaction {
  return {
    id: String(r.id),
    code: String(r.code),
    type: r.type as Transaction['type'],
    date: String(r.date),
    deliveryDate: r.delivery_date ? String(r.delivery_date) : undefined,
    partnerId: String(r.partner_id),
    partnerName: String(r.partner_name),
    partnerTaxCode: String(r.partner_tax_code || ''),
    partnerAddress: String(r.partner_address || ''),
    partnerPhone: r.partner_phone ? String(r.partner_phone) : undefined,
    partnerContact: r.partner_contact ? String(r.partner_contact) : undefined,
    items: (r.items as Transaction['items']) || [],
    subtotal: Number(r.subtotal || 0),
    totalDiscount: Number(r.total_discount || 0),
    amountBeforeTax: Number(r.amount_before_tax || 0),
    totalVat: Number(r.total_vat || 0),
    totalAmount: Number(r.total_amount || 0),
    amountInWords: String(r.amount_in_words || ''),
    paymentMethod: (r.payment_method as Transaction['paymentMethod']) || 'bank_transfer',
    initialPaidAmount: Number(r.initial_paid_amount || 0),
    paidAmount: Number(r.paid_amount || 0),
    returnDeductionAmount: Number(r.return_deduction_amount || 0),
    remainingDebt: Number(r.remaining_debt || 0),
    totalCost: Number(r.total_cost || 0),
    grossProfit: Number(r.gross_profit || 0),
    status: (r.status as Transaction['status']) || 'confirmed',
    notApplicableDocTypes: (r.not_applicable_doc_types as Transaction['notApplicableDocTypes']) || [],
    notes: r.notes ? String(r.notes) : undefined,
    isSample: Boolean(r.is_sample),
    createdAt: String(r.created_at || new Date().toISOString()),
    updatedAt: String(r.updated_at || new Date().toISOString()),
  };
}

function mapDocumentToRow(d: AccountingDocument) {
  return {
    id: d.id,
    code: d.code,
    type: d.type,
    status: d.status,
    date: d.date,
    transaction_id: d.transactionId || null,
    transaction_code: d.transactionCode || null,
    linked_invoice_id: d.linkedInvoiceId || null,
    linked_invoice_number: d.linkedInvoiceNumber || null,
    partner_id: d.partnerId || null,
    partner_name: d.partnerName,
    partner_tax_code: d.partnerTaxCode || null,
    partner_address: d.partnerAddress || null,
    partner_phone: d.partnerPhone || null,
    items: d.items,
    subtotal: d.subtotal,
    total_discount: d.totalDiscount,
    amount_before_tax: d.amountBeforeTax,
    total_vat: d.totalVat,
    total_amount: d.totalAmount,
    amount_in_words: d.amountInWords,
    metadata: d.metadata || {},
    attachments: d.attachments || [],
    ledger_posted: Boolean(d.ledgerPosted),
    notes: d.notes || null,
    is_sample: Boolean(d.isSample),
    updated_at: new Date().toISOString(),
  };
}

function mapRowToDocument(r: Record<string, unknown>): AccountingDocument {
  return {
    id: String(r.id),
    code: String(r.code),
    type: r.type as AccountingDocument['type'],
    status: r.status as AccountingDocument['status'],
    date: String(r.date),
    transactionId: r.transaction_id ? String(r.transaction_id) : undefined,
    transactionCode: r.transaction_code ? String(r.transaction_code) : undefined,
    linkedInvoiceId: r.linked_invoice_id ? String(r.linked_invoice_id) : undefined,
    linkedInvoiceNumber: r.linked_invoice_number ? String(r.linked_invoice_number) : undefined,
    partnerId: r.partner_id ? String(r.partner_id) : undefined,
    partnerName: String(r.partner_name || ''),
    partnerTaxCode: r.partner_tax_code ? String(r.partner_tax_code) : undefined,
    partnerAddress: r.partner_address ? String(r.partner_address) : undefined,
    partnerPhone: r.partner_phone ? String(r.partner_phone) : undefined,
    items: (r.items as AccountingDocument['items']) || [],
    subtotal: Number(r.subtotal || 0),
    totalDiscount: Number(r.total_discount || 0),
    amountBeforeTax: Number(r.amount_before_tax || 0),
    totalVat: Number(r.total_vat || 0),
    totalAmount: Number(r.total_amount || 0),
    amountInWords: String(r.amount_in_words || ''),
    metadata: (r.metadata as AccountingDocument['metadata']) || {},
    attachments: (r.attachments as AccountingDocument['attachments']) || [],
    ledgerPosted: Boolean(r.ledger_posted),
    notes: r.notes ? String(r.notes) : undefined,
    isSample: Boolean(r.is_sample),
    createdAt: String(r.created_at || new Date().toISOString()),
    updatedAt: String(r.updated_at || new Date().toISOString()),
  };
}

export async function fetchFromSupabase(): Promise<CmsDatabaseSnapshot | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;

  const [settingsRes, prodRes, partRes, txRes, docRes] = await Promise.all([
    supabase.from('cms_settings').select('*'),
    supabase.from('products').select('*').order('code', { ascending: true }),
    supabase.from('partners').select('*').order('code', { ascending: true }),
    supabase.from('transactions').select('*').order('date', { ascending: false }),
    supabase.from('accounting_documents').select('*').order('date', { ascending: false }),
  ]);

  if (prodRes.error || partRes.error || txRes.error || docRes.error) {
    throw new Error(
      prodRes.error?.message ||
        partRes.error?.message ||
        txRes.error?.message ||
        docRes.error?.message ||
        'Không thể tải dữ liệu từ Supabase'
    );
  }

  let companySettings = DEFAULT_COMPANY_SETTINGS;
  let templateSettings = DEFAULT_TEMPLATE_SETTINGS;

  if (settingsRes.data) {
    const compRow = settingsRes.data.find((r) => r.key === 'company_settings');
    const tplRow = settingsRes.data.find((r) => r.key === 'template_settings');
    if (compRow?.value) companySettings = { ...DEFAULT_COMPANY_SETTINGS, ...compRow.value };
    if (tplRow?.value) templateSettings = { ...DEFAULT_TEMPLATE_SETTINGS, ...tplRow.value };
  }

  // Nếu database Supabase mới tinh chưa có dữ liệu, tự động đẩy dữ liệu khởi tạo lên
  if (
    (prodRes.data?.length || 0) === 0 &&
    (partRes.data?.length || 0) === 0 &&
    (txRes.data?.length || 0) === 0
  ) {
    const seed = createSeedSnapshot();
    await pushSnapshotToSupabase(seed);
    return seed;
  }

  const snapshot: CmsDatabaseSnapshot = recomputeLedgers({
    companySettings,
    templateSettings,
    products: (prodRes.data || []).map(mapRowToProduct),
    partners: (partRes.data || []).map(mapRowToPartner),
    transactions: (txRes.data || []).map(mapRowToTransaction),
    documents: (docRes.data || []).map(mapRowToDocument),
  });

  saveLocalSnapshot(snapshot);
  return snapshot;
}

export async function pushSnapshotToSupabase(snapshot: CmsDatabaseSnapshot): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) return;

  const normalized = recomputeLedgers(snapshot);

  await supabase.from('cms_settings').upsert([
    { key: 'company_settings', value: normalized.companySettings, updated_at: new Date().toISOString() },
    { key: 'template_settings', value: normalized.templateSettings, updated_at: new Date().toISOString() },
  ]);

  if (normalized.products.length > 0) {
    await supabase.from('products').upsert(normalized.products.map(mapProductToRow));
  }
  if (normalized.partners.length > 0) {
    await supabase.from('partners').upsert(normalized.partners.map(mapPartnerToRow));
  }
  if (normalized.transactions.length > 0) {
    await supabase.from('transactions').upsert(normalized.transactions.map(mapTransactionToRow));
  }
  if (normalized.documents.length > 0) {
    await supabase.from('accounting_documents').upsert(normalized.documents.map(mapDocumentToRow));
  }
}

export async function syncEntityToSupabase(
  table: 'products' | 'partners' | 'transactions' | 'accounting_documents',
  action: 'upsert' | 'delete',
  payload: unknown
): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) return;

  if (action === 'delete') {
    await supabase.from(table).delete().eq('id', String(payload));
    return;
  }

  let mapped: Record<string, unknown>;
  if (table === 'products') mapped = mapProductToRow(payload as Product);
  else if (table === 'partners') mapped = mapPartnerToRow(payload as Partner);
  else if (table === 'transactions') mapped = mapTransactionToRow(payload as Transaction);
  else mapped = mapDocumentToRow(payload as AccountingDocument);

  await supabase.from(table).upsert(mapped);
}

/**
 * Upload file đính kèm (PDF, XML, Hình ảnh) lên Supabase Storage bucket `accounting-files`
 * hoặc mã hóa Data URL bền vững nếu chạy ở chế độ Local Database.
 */
export async function uploadAccountingFile(
  file: File,
  folder = 'documents'
): Promise<{ fileUrl: string; storagePath?: string }> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storagePath = `${folder}/${Date.now()}_${generateId('f')}_${safeName}`;
    const { error } = await supabase.storage
      .from('accounting-files')
      .upload(storagePath, file, { upsert: true });

    if (!error) {
      const { data } = supabase.storage.from('accounting-files').getPublicUrl(storagePath);
      return { fileUrl: data.publicUrl, storagePath };
    }
  }

  // Fallback bền vững bằng Data URL
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve({ fileUrl: String(reader.result) });
    };
    reader.onerror = () => reject(new Error('Không thể đọc tệp đính kèm'));
    reader.readAsDataURL(file);
  });
}
