import dayjs from 'dayjs';
import {
  AccountingDocument,
  CompanySettings,
  ConsistencyIssue,
  DocumentLineItem,
  DocumentType,
  PaymentMethod,
  TemplateSettings,
  Transaction,
  TransactionItem,
} from '@/types';
import { generateId, numberToVietnameseWords } from './format';

export const DOCUMENT_TYPE_LABELS: Record<DocumentType, string> = {
  sales_contract: 'Hợp đồng mua bán',
  vat_invoice_out: 'Hóa đơn GTGT đầu ra',
  vat_invoice_in: 'Hóa đơn GTGT đầu vào',
  delivery_note: 'Biên bản giao nhận hàng hóa',
  discount_doc: 'Chứng từ chiết khấu & giảm giá',
  sales_return: 'Hàng bán bị trả lại',
  cash_receipt: 'Phiếu thu',
  cash_payment: 'Phiếu chi',
  bank_credit_note: 'Giấy báo Có',
  bank_debit_note: 'Giấy báo Nợ',
  inventory_export: 'Phiếu xuất kho',
  inventory_import: 'Phiếu nhập kho',
};

export const DOCUMENT_CIRCULAR_CODES: Record<
  DocumentType,
  { formCode: string; legalNote: string }
> = {
  sales_contract: {
    formCode: 'Mẫu HĐMB-TT',
    legalNote: 'Căn cứ Bộ luật Dân sự & Luật Thương mại hiện hành',
  },
  vat_invoice_out: {
    formCode: 'Mẫu số 01GTKT0/001',
    legalNote: 'Theo quy định pháp luật về Hóa đơn điện tử hiện hành',
  },
  vat_invoice_in: {
    formCode: 'Mẫu số 01GTKT0/001',
    legalNote: 'Hóa đơn GTGT đầu vào lưu trữ đối chiếu',
  },
  delivery_note: {
    formCode: 'Mẫu BBGN-TT',
    legalNote: 'Chứng từ giao nhận hàng hóa kiêm bảo hành',
  },
  discount_doc: {
    formCode: 'Mẫu CKGG-TT',
    legalNote: 'Tham chiếu Thông tư 99/2025/TT-BTC – Điều chỉnh giảm/chiết khấu',
  },
  sales_return: {
    formCode: 'Mẫu HBTL-TT',
    legalNote: 'Tham chiếu Thông tư 99/2025/TT-BTC – Biên bản & chứng từ hàng bán trả lại',
  },
  cash_receipt: {
    formCode: 'Mẫu số 01-TT',
    legalNote: 'Tham chiếu biểu mẫu Thông tư 99/2025/TT-BTC của Bộ Tài chính',
  },
  cash_payment: {
    formCode: 'Mẫu số 02-TT',
    legalNote: 'Tham chiếu biểu mẫu Thông tư 99/2025/TT-BTC của Bộ Tài chính',
  },
  bank_credit_note: {
    formCode: 'Chứng từ NH - GBC',
    legalNote: 'Chứng từ ngân hàng / Bản ghi đối chiếu tiền gửi (TK 112)',
  },
  bank_debit_note: {
    formCode: 'Chứng từ NH - GBN',
    legalNote: 'Chứng từ ngân hàng / Ủy nhiệm chi - Giấy báo Nợ (TK 112)',
  },
  inventory_export: {
    formCode: 'Mẫu số 02-VT',
    legalNote: 'Tham chiếu biểu mẫu Thông tư 99/2025/TT-BTC của Bộ Tài chính',
  },
  inventory_import: {
    formCode: 'Mẫu số 01-VT',
    legalNote: 'Tham chiếu biểu mẫu Thông tư 99/2025/TT-BTC của Bộ Tài chính',
  },
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cash: 'Tiền mặt',
  bank_transfer: 'Chuyển khoản ngân hàng',
  mixed: 'Tiền mặt & Chuyển khoản',
  credit: 'Công nợ (Trả sau)',
};

export const ADJUSTMENT_SUBTYPE_LABELS: Record<string, string> = {
  trade_discount: 'Chiết khấu thương mại',
  price_reduction: 'Giảm giá hàng bán',
  payment_discount: 'Chiết khấu thanh toán',
  sales_return: 'Hàng bán bị trả lại',
};

export function calculateTransactionTotals(
  items: TransactionItem[],
  paidAmount = 0,
  returnDeductionAmount = 0
) {
  let subtotal = 0;
  let totalDiscount = 0;
  let totalVat = 0;
  let totalCost = 0;

  const normalizedItems = items.map((item) => {
    const qty = Number(item.quantity || 0);
    const price = Number(item.unitPrice || 0);
    const cost = Number(item.costPrice || 0);
    const lineGross = qty * price;
    const discAmt =
      item.discountPercent > 0
        ? Math.round((lineGross * Number(item.discountPercent)) / 100)
        : Number(item.discountAmount || 0);
    const lineBeforeTax = Math.max(0, lineGross - discAmt);
    const lineVat = Math.round((lineBeforeTax * Number(item.vatRate || 0)) / 100);

    subtotal += lineGross;
    totalDiscount += discAmt;
    totalVat += lineVat;
    totalCost += qty * cost;

    return {
      ...item,
      discountAmount: discAmt,
    };
  });

  const amountBeforeTax = Math.max(0, subtotal - totalDiscount);
  const totalAmount = amountBeforeTax + totalVat;
  const remainingDebt = Math.max(
    0,
    totalAmount - Number(paidAmount || 0) - Number(returnDeductionAmount || 0)
  );
  const grossProfit = amountBeforeTax - totalCost;

  return {
    items: normalizedItems,
    subtotal,
    totalDiscount,
    amountBeforeTax,
    totalVat,
    totalAmount,
    amountInWords: numberToVietnameseWords(totalAmount),
    remainingDebt,
    totalCost,
    grossProfit,
  };
}

export function calculateDocumentTotals(
  items: DocumentLineItem[],
  docType: DocumentType,
  manualAmount?: number
) {
  // Với Phiếu thu, Phiếu chi, Giấy báo Có, Giấy báo Nợ không có bảng hàng hóa
  if (
    ['cash_receipt', 'cash_payment', 'bank_credit_note', 'bank_debit_note'].includes(docType) &&
    items.length === 0
  ) {
    const amt = Math.round(Number(manualAmount || 0));
    return {
      subtotal: amt,
      totalDiscount: 0,
      amountBeforeTax: amt,
      totalVat: 0,
      totalAmount: amt,
      amountInWords: numberToVietnameseWords(amt),
    };
  }

  // Phiếu xuất kho sử dụng đơn giá vốn nếu là xuất kho nội bộ/bán hàng
  const useCostPrice = docType === 'inventory_export';

  let subtotal = 0;
  let totalDiscount = 0;
  let totalVat = 0;

  items.forEach((item) => {
    const qty = Number(item.quantity || 0);
    const price = useCostPrice
      ? Number(item.costPrice ?? item.unitPrice ?? 0)
      : Number(item.unitPrice || 0);
    const lineGross = qty * price;
    const disc = Number(item.discountAmount || 0);
    const beforeTax = Math.max(0, lineGross - disc);
    const vat = useCostPrice
      ? 0
      : Math.round((beforeTax * Number(item.vatRate || 0)) / 100);

    subtotal += lineGross;
    totalDiscount += disc;
    totalVat += vat;
  });

  const amountBeforeTax = Math.max(0, subtotal - totalDiscount);
  const totalAmount =
    docType === 'delivery_note' ? amountBeforeTax + totalVat : amountBeforeTax + totalVat;

  return {
    subtotal,
    totalDiscount,
    amountBeforeTax,
    totalVat,
    totalAmount,
    amountInWords: numberToVietnameseWords(totalAmount),
  };
}

export function generateNextCode(prefix: string, existingCodes: string[]): string {
  let maxNum = 0;
  const regex = new RegExp(`^${prefix}(\\d+)$`, 'i');
  existingCodes.forEach((code) => {
    const match = code.match(regex);
    if (match) {
      const n = parseInt(match[1], 10);
      if (n > maxNum) maxNum = n;
    }
  });
  return `${prefix}${String(maxNum + 1).padStart(4, '0')}`;
}

export function buildPrefilledDocumentFromTransaction(
  tx: Transaction,
  docType: DocumentType,
  existingDocs: AccountingDocument[],
  company: CompanySettings,
  templates: TemplateSettings
): AccountingDocument {
  const prefixMap: Record<DocumentType, string> = {
    sales_contract: templates.prefixes.salesContract,
    vat_invoice_out: templates.prefixes.vatInvoiceOut,
    vat_invoice_in: templates.prefixes.vatInvoiceIn,
    delivery_note: templates.prefixes.deliveryNote,
    discount_doc: templates.prefixes.discountDoc,
    sales_return: templates.prefixes.salesReturn,
    cash_receipt: templates.prefixes.cashReceipt,
    cash_payment: templates.prefixes.cashPayment,
    bank_credit_note: templates.prefixes.bankCreditNote,
    bank_debit_note: templates.prefixes.bankDebitNote,
    inventory_export: templates.prefixes.inventoryExport,
    inventory_import: templates.prefixes.inventoryImport,
  };

  const nextCode = generateNextCode(
    prefixMap[docType],
    existingDocs.filter((d) => d.type === docType).map((d) => d.code)
  );

  const today = dayjs().format('YYYY-MM-DD');
  const linkedInvoice = existingDocs.find(
    (d) =>
      d.transactionId === tx.id &&
      (d.type === 'vat_invoice_out' || d.type === 'vat_invoice_in')
  );

  const isCashOrBankDoc = [
    'cash_receipt',
    'cash_payment',
    'bank_credit_note',
    'bank_debit_note',
  ].includes(docType);

  const mappedItems: DocumentLineItem[] = isCashOrBankDoc
    ? []
    : tx.items.map((item) => ({
        id: generateId('ditem'),
        productId: item.productId,
        productCode: item.productCode,
        productName: item.productName,
        unit: item.unit,
        requestedQuantity: item.quantity,
        quantity: item.quantity,
        unitPrice: docType === 'inventory_export' ? item.costPrice : item.unitPrice,
        costPrice: item.costPrice,
        discountPercent: item.discountPercent,
        discountAmount: docType === 'inventory_export' ? 0 : item.discountAmount,
        vatRate: docType === 'inventory_export' || docType === 'inventory_import' ? 0 : item.vatRate,
        condition: 'Mới 100%, nguyên tem niêm phong',
        serialNumber: item.serialNumber || '',
        warrantyMonths: item.warrantyMonths || 12,
      }));

  // Số tiền gợi ý cho Phiếu thu / Giấy báo Có / Phiếu chi / Giấy báo Nợ:
  // nếu giao dịch còn nợ -> đề xuất số nợ còn lại; nếu chưa thu phiếu nào -> đề xuất số tiền thanh toán hoặc tổng tiền
  const existingPaymentDocs = existingDocs.filter(
    (d) =>
      d.transactionId === tx.id &&
      ['cash_receipt', 'bank_credit_note', 'cash_payment', 'bank_debit_note'].includes(d.type)
  );
  const alreadyRecordedOnDocs = existingPaymentDocs.reduce((sum, d) => sum + d.totalAmount, 0);
  const suggestedPaymentAmount = Math.max(
    0,
    tx.totalAmount - tx.returnDeductionAmount - alreadyRecordedOnDocs
  );

  const totals = calculateDocumentTotals(
    mappedItems,
    docType,
    isCashOrBankDoc ? suggestedPaymentAmount || tx.totalAmount : undefined
  );

  return {
    id: generateId('doc'),
    code: nextCode,
    type: docType,
    status: 'draft',
    date: tx.date || today,
    transactionId: tx.id,
    transactionCode: tx.code,
    linkedInvoiceId: linkedInvoice?.id,
    linkedInvoiceNumber: linkedInvoice?.metadata.invoiceNumber || linkedInvoice?.code,
    partnerId: tx.partnerId,
    partnerName: tx.partnerName,
    partnerTaxCode: tx.partnerTaxCode,
    partnerAddress: tx.partnerAddress,
    partnerPhone: tx.partnerPhone,
    items: mappedItems,
    ...totals,
    metadata: {
      invoiceSymbol: docType === 'vat_invoice_out' ? '1C26TTT' : docType === 'vat_invoice_in' ? '1C26NCC' : undefined,
      invoiceNumber:
        docType === 'vat_invoice_out' || docType === 'vat_invoice_in'
          ? String(existingDocs.filter((d) => d.type === docType).length + 1).padStart(7, '0')
          : undefined,
      paymentMethodText: PAYMENT_METHOD_LABELS[tx.paymentMethod],
      contractPlace: 'TP. Hồ Chí Minh',
      deliveryTerms: tx.deliveryDate
        ? `Giao hàng chậm nhất ngày ${dayjs(tx.deliveryDate).format('DD/MM/YYYY')} tại địa chỉ Bên mua.`
        : 'Giao hàng trong vòng 03 ngày làm việc kể từ ngày ký hợp đồng.',
      paymentTerms: templates.defaultPaymentTerms,
      warrantyTerms: templates.defaultWarrantyPolicy,
      rightsAndObligations: templates.defaultContractTerms,
      payerOrReceiverName: tx.partnerContact || tx.partnerName,
      reason:
        docType === 'cash_receipt'
          ? `Thu tiền bán hàng theo giao dịch ${tx.code}`
          : docType === 'cash_payment'
          ? `Chi tiền thanh toán mua hàng theo giao dịch ${tx.code}`
          : undefined,
      debitAccount:
        docType === 'cash_receipt'
          ? '1111'
          : docType === 'cash_payment'
          ? '331'
          : docType === 'bank_credit_note'
          ? '1121'
          : docType === 'bank_debit_note'
          ? '331'
          : undefined,
      creditAccount:
        docType === 'cash_receipt'
          ? '131'
          : docType === 'cash_payment'
          ? '1111'
          : docType === 'bank_credit_note'
          ? '131'
          : docType === 'bank_debit_note'
          ? '1121'
          : undefined,
      attachedDocsCount: `01 chứng từ gốc (${tx.code})`,
      bankName: company.bankName,
      bankAccountNumber: company.bankAccountNumber,
      bankRefCode:
        docType === 'bank_credit_note' || docType === 'bank_debit_note'
          ? `FT${dayjs().format('YYMMDD')}${Math.floor(1000 + Math.random() * 9000)}`
          : undefined,
      transferDescription:
        docType === 'bank_credit_note'
          ? `${tx.partnerName} thanh toan don hang ${tx.code}`
          : docType === 'bank_debit_note'
          ? `Cong ty Tuan Thanh thanh toan don mua hang ${tx.code}`
          : undefined,
      isInternalReconciliation: true,
      deliveryLocation: tx.partnerAddress,
      delivererName: company.storekeeper,
      receiverName: tx.partnerContact || tx.partnerName,
      overallCondition: 'Hàng mới 100%, đầy đủ phụ kiện, tem bảo hành chính hãng',
      adjustmentSubtype:
        docType === 'sales_return'
          ? 'sales_return'
          : docType === 'discount_doc'
          ? 'trade_discount'
          : undefined,
      adjustmentReason:
        docType === 'discount_doc'
          ? `Chiết khấu thương mại theo giao dịch ${tx.code}`
          : docType === 'sales_return'
          ? `Nhận lại hàng bán trả lại theo giao dịch ${tx.code}`
          : undefined,
      warehouseName: company.defaultWarehouse,
      exportImportReason:
        docType === 'inventory_export'
          ? `Xuất kho bán hàng theo giao dịch ${tx.code} cho ${tx.partnerName}`
          : docType === 'inventory_import'
          ? `Nhập kho mua hàng theo giao dịch ${tx.code} từ ${tx.partnerName}`
          : undefined,
    },
    attachments: [],
    ledgerPosted: false,
    notes: tx.notes || '',
    isSample: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Kiểm tra tính nhất quán xuyên suốt giữa Giao dịch <-> Hợp đồng <-> Xuất/Nhập kho <-> Hóa đơn GTGT <-> Thanh toán
 */
export function checkTransactionConsistency(
  tx: Transaction,
  linkedDocs: AccountingDocument[]
): ConsistencyIssue[] {
  const issues: ConsistencyIssue[] = [];
  const activeDocs = linkedDocs;

  const contract = activeDocs.find((d) => d.type === 'sales_contract');
  const invoice = activeDocs.find(
    (d) => d.type === 'vat_invoice_out' || d.type === 'vat_invoice_in'
  );
  const warehouseSlip = activeDocs.find(
    (d) => d.type === 'inventory_export' || d.type === 'inventory_import'
  );
  const deliveryNote = activeDocs.find((d) => d.type === 'delivery_note');
  const adjustments = activeDocs.filter(
    (d) => (d.type === 'discount_doc' || d.type === 'sales_return') && d.status !== 'draft'
  );
  const adjustmentTotal = adjustments.reduce((s, d) => s + d.totalAmount, 0);

  // 1. Đối chiếu Hợp đồng với Giao dịch gốc
  if (contract && Math.abs(contract.totalAmount - tx.totalAmount) > 100) {
    issues.push({
      level: 'warning',
      code: 'CONTRACT_MISMATCH',
      relatedDocCode: contract.code,
      message: `Giá trị Hợp đồng (${contract.code}: ${contract.totalAmount.toLocaleString('vi-VN')} VNĐ) lệch so với Giao dịch gốc (${tx.totalAmount.toLocaleString('vi-VN')} VNĐ).`,
    });
  }

  // 2. Đối chiếu Hóa đơn GTGT với Giao dịch gốc (trừ chiết khấu nếu có)
  if (invoice) {
    const expectedAfterAdj = tx.totalAmount - adjustmentTotal;
    if (
      Math.abs(invoice.totalAmount - tx.totalAmount) > 100 &&
      Math.abs(invoice.totalAmount - expectedAfterAdj) > 100
    ) {
      issues.push({
        level: 'error',
        code: 'INVOICE_AMOUNT_MISMATCH',
        relatedDocCode: invoice.code,
        message: `Tổng tiền Hóa đơn GTGT (${invoice.code}: ${invoice.totalAmount.toLocaleString('vi-VN')} VNĐ) không khớp với giá trị Giao dịch (${tx.totalAmount.toLocaleString('vi-VN')} VNĐ).`,
      });
    }
  }

  // 3. Đối chiếu tổng số lượng trên Phiếu xuất/nhập kho với Giao dịch gốc
  if (warehouseSlip) {
    const txQty = tx.items.reduce((s, i) => s + Number(i.quantity || 0), 0);
    const slipQty = warehouseSlip.items.reduce((s, i) => s + Number(i.quantity || 0), 0);
    if (txQty !== slipQty) {
      issues.push({
        level: 'warning',
        code: 'STOCK_QTY_MISMATCH',
        relatedDocCode: warehouseSlip.code,
        message: `Tổng số lượng hàng trên ${
          warehouseSlip.type === 'inventory_export' ? 'Phiếu xuất kho' : 'Phiếu nhập kho'
        } (${warehouseSlip.code}: ${slipQty}) khác với số lượng đặt trên giao dịch (${txQty}).`,
      });
    }
  }

  // 4. Đối chiếu Biên bản giao nhận với Phiếu xuất kho
  if (deliveryNote && warehouseSlip) {
    const dnQty = deliveryNote.items.reduce((s, i) => s + Number(i.quantity || 0), 0);
    const slipQty = warehouseSlip.items.reduce((s, i) => s + Number(i.quantity || 0), 0);
    if (dnQty !== slipQty) {
      issues.push({
        level: 'warning',
        code: 'DELIVERY_STOCK_MISMATCH',
        relatedDocCode: deliveryNote.code,
        message: `Số lượng thực nhận trên Biên bản giao nhận (${deliveryNote.code}: ${dnQty}) chưa khớp với Phiếu xuất kho (${warehouseSlip.code}: ${slipQty}).`,
      });
    }
  }

  // 5. Đối chiếu chứng từ Thu/Chi xác nhận so với Tổng thanh toán
  const confirmedPayments = activeDocs.filter(
    (d) =>
      ['cash_receipt', 'bank_credit_note', 'cash_payment', 'bank_debit_note'].includes(d.type) &&
      d.status !== 'draft'
  );
  const sumConfirmedPaid = confirmedPayments.reduce((s, d) => s + d.totalAmount, 0);
  const netPayable = Math.max(0, tx.totalAmount - tx.returnDeductionAmount);
  if (sumConfirmedPaid > netPayable + 100) {
    issues.push({
      level: 'error',
      code: 'OVERPAID',
      message: `Tổng chứng từ thanh toán đã xác nhận (${sumConfirmedPaid.toLocaleString('vi-VN')} VNĐ) vượt quá giá trị phải thu/trả sau giảm trừ (${netPayable.toLocaleString('vi-VN')} VNĐ).`,
    });
  }

  return issues;
}
