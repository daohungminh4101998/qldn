export type ProductCategory =
  | 'Laptop'
  | 'Máy tính để bàn'
  | 'Màn hình máy tính'
  | 'CPU'
  | 'RAM'
  | 'Ổ cứng SSD, HDD'
  | 'Mainboard'
  | 'Card đồ họa'
  | 'Bàn phím'
  | 'Chuột máy tính'
  | 'Máy in'
  | 'Camera'
  | 'Thiết bị mạng'
  | 'Phụ kiện điện tử';

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'Laptop',
  'Máy tính để bàn',
  'Màn hình máy tính',
  'CPU',
  'RAM',
  'Ổ cứng SSD, HDD',
  'Mainboard',
  'Card đồ họa',
  'Bàn phím',
  'Chuột máy tính',
  'Máy in',
  'Camera',
  'Thiết bị mạng',
  'Phụ kiện điện tử',
];

export interface CompanySettings {
  companyName: string;
  shortName: string;
  businessField: string;
  taxCode: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  representative: string;
  representativeTitle: string;
  chiefAccountant: string;
  storekeeper: string;
  cashier: string;
  bankAccountNumber: string;
  bankName: string;
  bankBranch: string;
  bankAccountHolder: string;
  currency: string;
  dateFormat: string;
  defaultWarehouse: string;
}

export interface TemplateSettings {
  circularReference: string;
  invoiceLawReference: string;
  showSampleWatermark: boolean;
  defaultWarrantyPolicy: string;
  defaultContractTerms: string;
  defaultPaymentTerms: string;
  prefixes: {
    salesOrder: string;
    purchaseOrder: string;
    salesContract: string;
    vatInvoiceOut: string;
    vatInvoiceIn: string;
    deliveryNote: string;
    discountDoc: string;
    salesReturn: string;
    cashReceipt: string;
    cashPayment: string;
    bankCreditNote: string;
    bankDebitNote: string;
    inventoryExport: string;
    inventoryImport: string;
  };
}

export interface Product {
  id: string;
  code: string;
  name: string;
  brand: string;
  category: ProductCategory;
  model: string;
  serialNumber?: string;
  unit: string;
  importPrice: number;
  sellPrice: number;
  vatRate: number;
  initialStock: number;
  stockQuantity: number;
  minStock: number;
  warrantyMonths: number;
  imageUrl?: string;
  isSample?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type PartnerType = 'customer' | 'supplier' | 'both';

export interface Partner {
  id: string;
  code: string;
  type: PartnerType;
  name: string;
  taxCode: string;
  address: string;
  phone: string;
  email?: string;
  contactPerson?: string;
  bankAccount?: string;
  bankName?: string;
  initialReceivable: number;
  initialPayable: number;
  notes?: string;
  isSample?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type PaymentMethod = 'cash' | 'bank_transfer' | 'mixed' | 'credit';

export type TransactionStatus = 'draft' | 'confirmed' | 'completed' | 'cancelled';

export interface TransactionItem {
  id: string;
  productId: string;
  productCode: string;
  productName: string;
  unit: string;
  quantity: number;
  unitPrice: number;
  costPrice: number;
  discountPercent: number;
  discountAmount: number;
  vatRate: number;
  serialNumber?: string;
  warrantyMonths?: number;
}

export type DocumentType =
  | 'sales_contract'
  | 'vat_invoice_out'
  | 'vat_invoice_in'
  | 'delivery_note'
  | 'discount_doc'
  | 'sales_return'
  | 'cash_receipt'
  | 'cash_payment'
  | 'bank_credit_note'
  | 'bank_debit_note'
  | 'inventory_export'
  | 'inventory_import';

export type DocumentStatus = 'draft' | 'confirmed' | 'attached';

export type DossierItemStatus =
  | 'not_created'
  | 'draft'
  | 'confirmed'
  | 'attached'
  | 'not_applicable';

export interface Transaction {
  id: string;
  code: string;
  type: 'sale' | 'purchase';
  date: string; // YYYY-MM-DD
  deliveryDate?: string; // YYYY-MM-DD
  partnerId: string;
  partnerName: string;
  partnerTaxCode: string;
  partnerAddress: string;
  partnerPhone?: string;
  partnerContact?: string;
  items: TransactionItem[];
  subtotal: number;
  totalDiscount: number;
  amountBeforeTax: number;
  totalVat: number;
  totalAmount: number;
  amountInWords: string;
  paymentMethod: PaymentMethod;
  initialPaidAmount: number;
  paidAmount: number;
  returnDeductionAmount: number;
  remainingDebt: number;
  totalCost: number;
  grossProfit: number;
  status: TransactionStatus;
  notApplicableDocTypes: DocumentType[];
  notes?: string;
  isSample?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentLineItem {
  id: string;
  productId?: string;
  productCode: string;
  productName: string;
  unit: string;
  requestedQuantity?: number;
  quantity: number;
  unitPrice: number;
  costPrice?: number;
  discountPercent?: number;
  discountAmount?: number;
  vatRate: number;
  condition?: string;
  serialNumber?: string;
  warrantyMonths?: number;
}

export interface DocumentAttachment {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  fileUrl: string;
  storagePath?: string;
  category: 'original_voucher' | 'xml_invoice' | 'pdf_invoice' | 'bank_slip' | 'other';
  uploadedAt: string;
}

export type AdjustmentSubtype =
  | 'trade_discount'
  | 'price_reduction'
  | 'payment_discount'
  | 'sales_return';

export interface DocumentMetadata {
  // Hóa đơn GTGT
  invoiceSymbol?: string;
  invoiceNumber?: string;
  paymentMethodText?: string;
  xmlImported?: boolean;

  // Hợp đồng mua bán
  contractPlace?: string;
  deliveryTerms?: string;
  paymentTerms?: string;
  warrantyTerms?: string;
  rightsAndObligations?: string;

  // Phiếu thu / Phiếu chi
  payerOrReceiverName?: string;
  reason?: string;
  debitAccount?: string;
  creditAccount?: string;
  attachedDocsCount?: string;

  // Giấy báo Có / Giấy báo Nợ
  bankName?: string;
  bankAccountNumber?: string;
  counterpartyBankAccount?: string;
  counterpartyBankName?: string;
  bankRefCode?: string;
  transferDescription?: string;
  isInternalReconciliation?: boolean;

  // Biên bản giao nhận hàng hóa
  deliveryLocation?: string;
  delivererName?: string;
  receiverName?: string;
  overallCondition?: string;

  // Chiết khấu / Giảm giá / Hàng bán bị trả lại
  adjustmentSubtype?: AdjustmentSubtype;
  adjustmentReason?: string;

  // Phiếu xuất kho / Phiếu nhập kho
  warehouseName?: string;
  exportImportReason?: string;
}

export interface AccountingDocument {
  id: string;
  code: string;
  type: DocumentType;
  status: DocumentStatus;
  date: string; // YYYY-MM-DD
  transactionId?: string;
  transactionCode?: string;
  linkedInvoiceId?: string;
  linkedInvoiceNumber?: string;
  partnerId?: string;
  partnerName: string;
  partnerTaxCode?: string;
  partnerAddress?: string;
  partnerPhone?: string;
  items: DocumentLineItem[];
  subtotal: number;
  totalDiscount: number;
  amountBeforeTax: number;
  totalVat: number;
  totalAmount: number;
  amountInWords: string;
  metadata: DocumentMetadata;
  attachments: DocumentAttachment[];
  ledgerPosted: boolean;
  notes?: string;
  isSample?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface InventoryMovement {
  id: string;
  documentId: string;
  documentCode: string;
  documentType: DocumentType;
  productId: string;
  direction: 'in' | 'out';
  quantity: number;
  unitCost: number;
  movementDate: string;
  createdAt: string;
}

export interface ConsistencyIssue {
  level: 'warning' | 'error' | 'info';
  code: string;
  message: string;
  relatedDocCode?: string;
}

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: string;
  isSupabaseAuth: boolean;
}
