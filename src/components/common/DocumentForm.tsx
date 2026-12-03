import React, { useEffect, useState } from 'react';
import {
  Alert,
  Button,
  Checkbox,
  DatePicker,
  Drawer,
  Form,
  Input,
  InputNumber,
  Select,
  Space,
  Table,
  message,
} from 'antd';
import dayjs from 'dayjs';
import { Plus, Save, CheckCircle2, Trash2 } from 'lucide-react';
import {
  AccountingDocument,
  AdjustmentSubtype,
  DocumentAttachment,
  DocumentLineItem,
  DocumentStatus,
  DocumentType,
} from '@/types';
import { useApp } from '@/contexts/AppContext';
import {
  ADJUSTMENT_SUBTYPE_LABELS,
  DOCUMENT_TYPE_LABELS,
  buildPrefilledDocumentFromTransaction,
  calculateDocumentTotals,
  generateNextCode,
} from '@/utils/accounting';
import { formatCurrency, formatNumber, generateId } from '@/utils/format';
import { ParsedXmlInvoice } from '@/utils/xmlInvoiceParser';
import { CustomerSelector } from './CustomerSelector';
import { ProductSelector } from './ProductSelector';
import { CurrencyInput } from './CurrencyInput';
import { DocumentUploader } from './DocumentUploader';

interface DocumentFormProps {
  open: boolean;
  docType: DocumentType;
  editingDoc?: AccountingDocument | null;
  initialTransactionId?: string;
  onClose: () => void;
  onSaved?: (saved: AccountingDocument) => void;
}

export const DocumentForm: React.FC<DocumentFormProps> = ({
  open,
  docType,
  editingDoc,
  initialTransactionId,
  onClose,
  onSaved,
}) => {
  const {
    products,
    partners,
    transactions,
    documents,
    companySettings,
    templateSettings,
    upsertDocument,
  } = useApp();

  const [form] = Form.useForm();
  const [items, setItems] = useState<DocumentLineItem[]>([]);
  const [attachments, setAttachments] = useState<DocumentAttachment[]>([]);
  const [manualAmount, setManualAmount] = useState<number>(0);
  const [postDiscountToDebt, setPostDiscountToDebt] = useState<boolean>(false);
  const [saving, setSaving] = useState(false);

  const isCashOrBank = [
    'cash_receipt',
    'cash_payment',
    'bank_credit_note',
    'bank_debit_note',
  ].includes(docType);

  const partnerType =
    docType === 'vat_invoice_in' ||
    docType === 'cash_payment' ||
    docType === 'bank_debit_note' ||
    docType === 'inventory_import'
      ? 'supplier'
      : 'customer';

  useEffect(() => {
    if (!open) return;

    if (editingDoc) {
      setItems(editingDoc.items || []);
      setAttachments(editingDoc.attachments || []);
      setManualAmount(editingDoc.totalAmount || 0);
      setPostDiscountToDebt(Boolean(editingDoc.ledgerPosted));
      form.setFieldsValue({
        code: editingDoc.code,
        date: dayjs(editingDoc.date),
        transactionId: editingDoc.transactionId,
        linkedInvoiceNumber: editingDoc.linkedInvoiceNumber,
        partnerId: editingDoc.partnerId,
        partnerName: editingDoc.partnerName,
        partnerTaxCode: editingDoc.partnerTaxCode,
        partnerAddress: editingDoc.partnerAddress,
        partnerPhone: editingDoc.partnerPhone,
        notes: editingDoc.notes,
        ...editingDoc.metadata,
      });
      return;
    }

    if (initialTransactionId) {
      const tx = transactions.find((t) => t.id === initialTransactionId);
      if (tx) {
        const prefilled = buildPrefilledDocumentFromTransaction(
          tx,
          docType,
          documents,
          companySettings,
          templateSettings
        );
        setItems(prefilled.items);
        setAttachments([]);
        setManualAmount(prefilled.totalAmount);
        setPostDiscountToDebt(docType === 'sales_return');
        form.setFieldsValue({
          code: prefilled.code,
          date: dayjs(prefilled.date),
          transactionId: prefilled.transactionId,
          linkedInvoiceNumber: prefilled.linkedInvoiceNumber,
          partnerId: prefilled.partnerId,
          partnerName: prefilled.partnerName,
          partnerTaxCode: prefilled.partnerTaxCode,
          partnerAddress: prefilled.partnerAddress,
          partnerPhone: prefilled.partnerPhone,
          notes: prefilled.notes,
          ...prefilled.metadata,
        });
        return;
      }
    }

    // Tạo mới độc lập
    const prefixKeyMap: Record<DocumentType, keyof typeof templateSettings.prefixes> = {
      sales_contract: 'salesContract',
      vat_invoice_out: 'vatInvoiceOut',
      vat_invoice_in: 'vatInvoiceIn',
      delivery_note: 'deliveryNote',
      discount_doc: 'discountDoc',
      sales_return: 'salesReturn',
      cash_receipt: 'cashReceipt',
      cash_payment: 'cashPayment',
      bank_credit_note: 'bankCreditNote',
      bank_debit_note: 'bankDebitNote',
      inventory_export: 'inventoryExport',
      inventory_import: 'inventoryImport',
    };
    const nextCode = generateNextCode(
      templateSettings.prefixes[prefixKeyMap[docType]],
      documents.filter((d) => d.type === docType).map((d) => d.code)
    );

    setItems([]);
    setAttachments([]);
    setManualAmount(0);
    setPostDiscountToDebt(docType === 'sales_return');
    form.resetFields();
    form.setFieldsValue({
      code: nextCode,
      date: dayjs(),
      invoiceSymbol: docType === 'vat_invoice_out' ? '1C26TTT' : '1C26NCC',
      paymentMethodText: 'Chuyển khoản',
      warehouseName: companySettings.defaultWarehouse,
      bankName: companySettings.bankName,
      bankAccountNumber: companySettings.bankAccountNumber,
      debitAccount:
        docType === 'cash_receipt'
          ? '1111'
          : docType === 'bank_credit_note'
          ? '1121'
          : '331',
      creditAccount:
        docType === 'cash_receipt' || docType === 'bank_credit_note'
          ? '131'
          : docType === 'cash_payment'
          ? '1111'
          : '1121',
      adjustmentSubtype: docType === 'sales_return' ? 'sales_return' : 'trade_discount',
      contractPlace: 'TP. Hồ Chí Minh',
      paymentTerms: templateSettings.defaultPaymentTerms,
      warrantyTerms: templateSettings.defaultWarrantyPolicy,
      rightsAndObligations: templateSettings.defaultContractTerms,
    });
  }, [
    open,
    editingDoc,
    initialTransactionId,
    docType,
    transactions,
    documents,
    companySettings,
    templateSettings,
    form,
  ]);

  const handleSelectTransaction = (txId: string) => {
    const tx = transactions.find((t) => t.id === txId);
    if (!tx) return;
    const prefilled = buildPrefilledDocumentFromTransaction(
      tx,
      docType,
      documents,
      companySettings,
      templateSettings
    );
    const currentCode = form.getFieldValue('code') || prefilled.code;
    setItems(prefilled.items);
    setManualAmount(prefilled.totalAmount);
    form.setFieldsValue({
      ...prefilled.metadata,
      code: currentCode,
      transactionId: tx.id,
      linkedInvoiceNumber: prefilled.linkedInvoiceNumber,
      partnerId: tx.partnerId,
      partnerName: tx.partnerName,
      partnerTaxCode: tx.partnerTaxCode,
      partnerAddress: tx.partnerAddress,
      partnerPhone: tx.partnerPhone,
    });
    message.info(`Đã tự động điền thông tin từ giao dịch ${tx.code}`);
  };

  const handleXmlParsed = (parsed: ParsedXmlInvoice) => {
    const targetName = docType === 'vat_invoice_in' ? parsed.sellerName : parsed.buyerName;
    const targetTax = docType === 'vat_invoice_in' ? parsed.sellerTaxCode : parsed.buyerTaxCode;
    const targetAddr = docType === 'vat_invoice_in' ? parsed.sellerAddress : parsed.buyerAddress;

    const matchedPartner = partners.find(
      (p) => (targetTax && p.taxCode.includes(targetTax)) || p.name === targetName
    );

    // Khớp mã sản phẩm có sẵn trong danh mục
    const mappedItems = parsed.items.map((it) => {
      const matchedProd = products.find(
        (p) =>
          p.code.toLowerCase() === it.productCode.toLowerCase() ||
          p.name.toLowerCase() === it.productName.toLowerCase()
      );
      return {
        ...it,
        productId: matchedProd?.id,
        productCode: matchedProd?.code || it.productCode,
      };
    });

    setItems(mappedItems);
    form.setFieldsValue({
      date: dayjs(parsed.issueDate),
      invoiceSymbol: parsed.invoiceSymbol,
      invoiceNumber: parsed.invoiceNumber,
      paymentMethodText: parsed.paymentMethodText,
      partnerId: matchedPartner?.id,
      partnerName: targetName || matchedPartner?.name || '',
      partnerTaxCode: targetTax || matchedPartner?.taxCode || '',
      partnerAddress: targetAddr || matchedPartner?.address || '',
    });
  };

  const handleAddLine = () => {
    setItems((prev) => [
      ...prev,
      {
        id: generateId('line'),
        productCode: '',
        productName: '',
        unit: 'Chiếc',
        requestedQuantity: 1,
        quantity: 1,
        unitPrice: 0,
        costPrice: 0,
        discountAmount: 0,
        vatRate: docType === 'inventory_export' || docType === 'inventory_import' ? 0 : 10,
        condition: 'Mới 100%',
        warrantyMonths: 12,
      },
    ]);
  };

  const updateLine = (id: string, patch: Partial<DocumentLineItem>) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  };

  const totals = calculateDocumentTotals(
    items,
    docType,
    isCashOrBank ? manualAmount : undefined
  );

  const handleSubmit = async (targetStatus: DocumentStatus) => {
    try {
      const vals = await form.validateFields();
      if (!isCashOrBank && items.length === 0) {
        message.warning('Vui lòng chọn ít nhất 01 dòng hàng hóa/nội dung!');
        return;
      }
      if (isCashOrBank && Number(manualAmount) <= 0) {
        message.warning('Vui lòng nhập số tiền lớn hơn 0!');
        return;
      }

      setSaving(true);
      const linkedTx = transactions.find((t) => t.id === vals.transactionId);
      const finalStatus: DocumentStatus =
        targetStatus === 'confirmed' && attachments.length > 0 ? 'attached' : targetStatus;

      const docToSave: AccountingDocument = {
        id: editingDoc?.id || generateId('doc'),
        code: vals.code.trim(),
        type: docType,
        status: finalStatus,
        date: dayjs(vals.date).format('YYYY-MM-DD'),
        transactionId: vals.transactionId || undefined,
        transactionCode: linkedTx?.code || editingDoc?.transactionCode,
        linkedInvoiceId: editingDoc?.linkedInvoiceId,
        linkedInvoiceNumber: vals.linkedInvoiceNumber || undefined,
        partnerId: vals.partnerId || undefined,
        partnerName: vals.partnerName || 'Khách lẻ',
        partnerTaxCode: vals.partnerTaxCode || '',
        partnerAddress: vals.partnerAddress || '',
        partnerPhone: vals.partnerPhone || '',
        items,
        ...totals,
        metadata: {
          invoiceSymbol: vals.invoiceSymbol,
          invoiceNumber: vals.invoiceNumber,
          paymentMethodText: vals.paymentMethodText,
          contractPlace: vals.contractPlace,
          deliveryTerms: vals.deliveryTerms,
          paymentTerms: vals.paymentTerms,
          warrantyTerms: vals.warrantyTerms,
          rightsAndObligations: vals.rightsAndObligations,
          payerOrReceiverName: vals.payerOrReceiverName,
          reason: vals.reason,
          debitAccount: vals.debitAccount,
          creditAccount: vals.creditAccount,
          attachedDocsCount: vals.attachedDocsCount,
          bankName: vals.bankName,
          bankAccountNumber: vals.bankAccountNumber,
          counterpartyBankAccount: vals.counterpartyBankAccount,
          counterpartyBankName: vals.counterpartyBankName,
          bankRefCode: vals.bankRefCode,
          transferDescription: vals.transferDescription,
          deliveryLocation: vals.deliveryLocation,
          delivererName: vals.delivererName,
          receiverName: vals.receiverName,
          overallCondition: vals.overallCondition,
          adjustmentSubtype: vals.adjustmentSubtype as AdjustmentSubtype,
          adjustmentReason: vals.adjustmentReason,
          warehouseName: vals.warehouseName,
          exportImportReason: vals.exportImportReason,
        },
        attachments,
        ledgerPosted:
          finalStatus === 'draft'
            ? false
            : docType === 'discount_doc'
            ? postDiscountToDebt
            : true,
        notes: vals.notes || '',
        isSample: editingDoc?.isSample ?? false,
        createdAt: editingDoc?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const saved = await upsertDocument(docToSave);
      message.success(
        finalStatus === 'draft'
          ? `Đã lưu bản nháp ${saved.code}`
          : `Đã ghi nhận chính thức chứng từ ${saved.code}`
      );
      onSaved?.(saved);
      onClose();
    } catch {
      // AntD validation error
    } finally {
      setSaving(false);
    }
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      width={1020}
      title={
        <span className="font-bold text-slate-900">
          {editingDoc
            ? `Cập nhật ${DOCUMENT_TYPE_LABELS[docType]} (${editingDoc.code})`
            : `Lập ${DOCUMENT_TYPE_LABELS[docType]}`}
        </span>
      }
      footer={
        <div className="flex items-center justify-between">
          <div className="text-sm">
            Tổng tiền chứng từ:{' '}
            <strong className="text-blue-600 text-base">
              {formatCurrency(totals.totalAmount)}
            </strong>
          </div>
          <Space>
            <Button onClick={onClose}>Hủy</Button>
            {(!editingDoc || editingDoc.status === 'draft') && (
              <Button
                icon={<Save size={15} />}
                loading={saving}
                onClick={() => handleSubmit('draft')}
              >
                Lưu bản nháp
              </Button>
            )}
            <Button
              type="primary"
              icon={<CheckCircle2 size={15} />}
              loading={saving}
              onClick={() => handleSubmit('confirmed')}
            >
              Lưu &amp; Xác nhận chính thức
            </Button>
          </Space>
        </div>
      }
    >
      <Form form={form} layout="vertical" className="space-y-4">
        {(docType === 'vat_invoice_in' || docType === 'vat_invoice_out') && (
          <Alert
            type="info"
            showIcon
            message="Hỗ trợ nhập tự động Hóa đơn điện tử XML & đính kèm PDF gốc"
            description={
              <div className="mt-2">
                <DocumentUploader
                  attachments={attachments}
                  onChange={setAttachments}
                  enableXmlInvoiceParse
                  xmlMode={docType === 'vat_invoice_in' ? 'inbound' : 'outbound'}
                  onXmlParsed={handleXmlParsed}
                />
              </div>
            }
          />
        )}

        {/* Khối 1: Liên kết giao dịch & Thông tin chung */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Form.Item
              name="code"
              label="Số chứng từ"
              rules={[{ required: true, message: 'Nhập số chứng từ' }]}
            >
              <Input className="font-semibold" />
            </Form.Item>

            <Form.Item
              name="date"
              label="Ngày lập chứng từ"
              rules={[{ required: true, message: 'Chọn ngày lập' }]}
            >
              <DatePicker format="DD/MM/YYYY" className="w-full" />
            </Form.Item>

            <Form.Item name="transactionId" label="Liên kết Giao dịch gốc (Tự động điền)">
              <Select
                allowClear
                showSearch
                placeholder="Chọn giao dịch BH / MH..."
                optionFilterProp="label"
                onChange={(val) => val && handleSelectTransaction(val)}
                options={transactions.map((t) => ({
                  value: t.id,
                  label: `${t.code} - ${t.partnerName} (${formatNumber(t.totalAmount)} ₫)`,
                }))}
              />
            </Form.Item>
          </div>

          {/* Đối tác */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Form.Item label="Chọn từ danh bạ đối tác" name="partnerId">
              <CustomerSelector
                partnerType={partnerType}
                onChange={(_id, partner) => {
                  if (partner) {
                    form.setFieldsValue({
                      partnerName: partner.name,
                      partnerTaxCode: partner.taxCode,
                      partnerAddress: partner.address,
                      partnerPhone: partner.phone,
                      payerOrReceiverName: partner.contactPerson || partner.name,
                    });
                  }
                }}
              />
            </Form.Item>

            <Form.Item
              name="partnerName"
              label="Tên đơn vị / Khách hàng trên chứng từ"
              rules={[{ required: true, message: 'Nhập tên đối tác' }]}
            >
              <Input placeholder="Tên khách hàng / nhà cung cấp" />
            </Form.Item>

            <Form.Item name="partnerTaxCode" label="Mã số thuế">
              <Input placeholder="Mã số thuế" />
            </Form.Item>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Form.Item name="partnerAddress" label="Địa chỉ" className="sm:col-span-2 mb-0">
              <Input placeholder="Địa chỉ đối tác" />
            </Form.Item>
            <Form.Item name="partnerPhone" label="Điện thoại" className="mb-0">
              <Input placeholder="Số điện thoại" />
            </Form.Item>
          </div>
        </div>

        {/* Khối 2: Trường nghiệp vụ chuyên biệt theo từng loại chứng từ */}
        {(docType === 'vat_invoice_out' || docType === 'vat_invoice_in') && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white border border-slate-200 rounded-xl p-4">
            <Form.Item name="invoiceSymbol" label="Ký hiệu hóa đơn">
              <Input placeholder="VD: 1C26TTT" />
            </Form.Item>
            <Form.Item name="invoiceNumber" label="Số hóa đơn">
              <Input placeholder="VD: 0000005" />
            </Form.Item>
            <Form.Item name="paymentMethodText" label="Hình thức thanh toán">
              <Select
                options={[
                  { value: 'Chuyển khoản', label: 'Chuyển khoản' },
                  { value: 'Tiền mặt', label: 'Tiền mặt' },
                  { value: 'TM/CK', label: 'TM/CK' },
                ]}
              />
            </Form.Item>
          </div>
        )}

        {(docType === 'cash_receipt' || docType === 'cash_payment') && (
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Form.Item
                name="payerOrReceiverName"
                label={docType === 'cash_receipt' ? 'Người nộp tiền' : 'Người nhận tiền'}
              >
                <Input />
              </Form.Item>
              <Form.Item label="Số tiền thu / chi (VNĐ)" required>
                <CurrencyInput value={manualAmount} onChange={setManualAmount} />
              </Form.Item>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Form.Item name="debitAccount" label="Tài khoản Nợ">
                <Input placeholder="1111" />
              </Form.Item>
              <Form.Item name="creditAccount" label="Tài khoản Có">
                <Input placeholder="131" />
              </Form.Item>
              <Form.Item name="attachedDocsCount" label="Chứng từ kèm theo">
                <Input placeholder="01 chứng từ gốc" />
              </Form.Item>
            </div>
            <Form.Item name="reason" label="Lý do thu / chi" className="mb-0">
              <Input placeholder="Nội dung lý do..." />
            </Form.Item>
          </div>
        )}

        {(docType === 'bank_credit_note' || docType === 'bank_debit_note') && (
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Form.Item name="bankName" label="Ngân hàng của doanh nghiệp">
                <Input />
              </Form.Item>
              <Form.Item name="bankAccountNumber" label="Số tài khoản DN">
                <Input />
              </Form.Item>
              <Form.Item name="bankRefCode" label="Mã giao dịch ngân hàng">
                <Input placeholder="VD: FT261202..." />
              </Form.Item>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Form.Item
                name="payerOrReceiverName"
                label={docType === 'bank_credit_note' ? 'Người chuyển tiền' : 'Đơn vị thụ hưởng'}
              >
                <Input />
              </Form.Item>
              <Form.Item name="counterpartyBankAccount" label="STK đối ứng (nếu có)">
                <Input />
              </Form.Item>
              <Form.Item label="Số tiền giao dịch (VNĐ)" required>
                <CurrencyInput value={manualAmount} onChange={setManualAmount} />
              </Form.Item>
            </div>
            <Form.Item name="transferDescription" label="Nội dung chuyển tiền" className="mb-0">
              <Input placeholder="Nội dung hiển thị trên sao kê..." />
            </Form.Item>
          </div>
        )}

        {(docType === 'inventory_export' || docType === 'inventory_import') && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white border border-slate-200 rounded-xl p-4">
            <Form.Item name="warehouseName" label="Kho xuất / nhập">
              <Input />
            </Form.Item>
            <Form.Item
              name="payerOrReceiverName"
              label={docType === 'inventory_export' ? 'Người nhận hàng' : 'Người giao hàng'}
            >
              <Input />
            </Form.Item>
            <Form.Item name="exportImportReason" label="Lý do xuất / nhập kho">
              <Input />
            </Form.Item>
          </div>
        )}

        {docType === 'delivery_note' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white border border-slate-200 rounded-xl p-4">
            <Form.Item name="delivererName" label="Người giao hàng (Bên bán)">
              <Input />
            </Form.Item>
            <Form.Item name="receiverName" label="Người nhận hàng (Bên mua)">
              <Input />
            </Form.Item>
            <Form.Item name="deliveryLocation" label="Địa điểm giao hàng">
              <Input />
            </Form.Item>
          </div>
        )}

        {(docType === 'discount_doc' || docType === 'sales_return') && (
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Form.Item name="adjustmentSubtype" label="Loại nghiệp vụ phát sinh">
                <Select
                  disabled={docType === 'sales_return'}
                  options={Object.entries(ADJUSTMENT_SUBTYPE_LABELS).map(([value, label]) => ({
                    value,
                    label,
                  }))}
                />
              </Form.Item>
              <Form.Item name="linkedInvoiceNumber" label="Liên kết số Hóa đơn gốc">
                <Input placeholder="VD: 0000004" />
              </Form.Item>
              <Form.Item name="adjustmentReason" label="Lý do chiết khấu / trả hàng">
                <Input />
              </Form.Item>
            </div>
            {docType === 'discount_doc' && (
              <Checkbox
                checked={postDiscountToDebt}
                onChange={(e) => setPostDiscountToDebt(e.target.checked)}
              >
                Khoản chiết khấu phát sinh sau khi bán hàng (tự động giảm trừ trực tiếp vào công nợ phải thu của giao dịch)
              </Checkbox>
            )}
          </div>
        )}

        {docType === 'sales_contract' && (
          <div className="bg-white border border-slate-200 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Form.Item name="deliveryTerms" label="Thời gian & địa điểm giao hàng">
              <Input.TextArea rows={2} />
            </Form.Item>
            <Form.Item name="paymentTerms" label="Phương thức thanh toán">
              <Input.TextArea rows={2} />
            </Form.Item>
            <Form.Item name="warrantyTerms" label="Chính sách bảo hành" className="mb-0">
              <Input.TextArea rows={2} />
            </Form.Item>
            <Form.Item name="rightsAndObligations" label="Quyền & nghĩa vụ các bên" className="mb-0">
              <Input.TextArea rows={2} />
            </Form.Item>
          </div>
        )}

        {/* Khối 3: Bảng chi tiết hàng hóa (nếu chứng từ có bảng hàng hóa) */}
        {!isCashOrBank && (
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-800">Danh sách hàng hóa / Nội dung</span>
              <Button type="dashed" size="small" icon={<Plus size={14} />} onClick={handleAddLine}>
                Thêm dòng
              </Button>
            </div>

            <Table<DocumentLineItem>
              rowKey="id"
              dataSource={items}
              pagination={false}
              size="small"
              scroll={{ x: 820 }}
              columns={[
                {
                  title: 'Sản phẩm / Hàng hóa',
                  width: 280,
                  render: (_, row) => (
                    <div className="space-y-1">
                      <ProductSelector
                        size="small"
                        products={products}
                        value={row.productId}
                        priceMode={
                          docType === 'inventory_export' ||
                          docType === 'inventory_import' ||
                          docType === 'vat_invoice_in'
                            ? 'import'
                            : 'sell'
                        }
                        onChange={(pid, prod) => {
                          if (prod) {
                            const useCost =
                              docType === 'inventory_export' ||
                              docType === 'inventory_import' ||
                              docType === 'vat_invoice_in';
                            updateLine(row.id, {
                              productId: pid,
                              productCode: prod.code,
                              productName: prod.name,
                              unit: prod.unit,
                              unitPrice: useCost ? prod.importPrice : prod.sellPrice,
                              costPrice: prod.importPrice,
                              vatRate:
                                docType === 'inventory_export' || docType === 'inventory_import'
                                  ? 0
                                  : prod.vatRate,
                              warrantyMonths: prod.warrantyMonths,
                            });
                          }
                        }}
                      />
                      <Input
                        size="small"
                        value={row.productName}
                        onChange={(e) => updateLine(row.id, { productName: e.target.value })}
                        placeholder="Hoặc nhập tên mặt hàng / nội dung..."
                      />
                    </div>
                  ),
                },
                {
                  title: 'ĐVT',
                  width: 72,
                  render: (_, row) => (
                    <Input
                      size="small"
                      value={row.unit}
                      onChange={(e) => updateLine(row.id, { unit: e.target.value })}
                    />
                  ),
                },
                ...(docType === 'inventory_export' || docType === 'inventory_import'
                  ? [
                      {
                        title: docType === 'inventory_export' ? 'SL yêu cầu' : 'SL theo CT',
                        width: 90,
                        render: (_: unknown, row: DocumentLineItem) => (
                          <InputNumber
                            size="small"
                            min={1}
                            value={row.requestedQuantity ?? row.quantity}
                            onChange={(v) =>
                              updateLine(row.id, { requestedQuantity: Number(v || 1) })
                            }
                            className="w-full"
                          />
                        ),
                      },
                    ]
                  : []),
                {
                  title:
                    docType === 'inventory_export'
                      ? 'Thực xuất'
                      : docType === 'delivery_note'
                      ? 'Thực nhận'
                      : 'Số lượng',
                  width: 85,
                  render: (_, row) => (
                    <InputNumber
                      size="small"
                      min={1}
                      value={row.quantity}
                      onChange={(v) => updateLine(row.id, { quantity: Number(v || 1) })}
                      className="w-full"
                    />
                  ),
                },
                {
                  title: docType === 'inventory_export' ? 'Đơn giá vốn' : 'Đơn giá',
                  width: 145,
                  render: (_, row) => (
                    <CurrencyInput
                      size="small"
                      showSuffix={false}
                      value={
                        docType === 'inventory_export'
                          ? row.costPrice ?? row.unitPrice
                          : row.unitPrice
                      }
                      onChange={(val) =>
                        docType === 'inventory_export'
                          ? updateLine(row.id, { costPrice: val, unitPrice: val })
                          : updateLine(row.id, { unitPrice: val })
                      }
                    />
                  ),
                },
                ...(docType === 'delivery_note'
                  ? [
                      {
                        title: 'Serial / Tình trạng',
                        width: 160,
                        render: (_: unknown, row: DocumentLineItem) => (
                          <Input
                            size="small"
                            value={row.serialNumber || ''}
                            placeholder="Serial / Tình trạng"
                            onChange={(e) => updateLine(row.id, { serialNumber: e.target.value })}
                          />
                        ),
                      },
                    ]
                  : [
                      {
                        title: 'VAT %',
                        width: 75,
                        render: (_: unknown, row: DocumentLineItem) => (
                          <Select
                            size="small"
                            value={row.vatRate}
                            onChange={(v) => updateLine(row.id, { vatRate: v })}
                            options={[
                              { value: 0, label: '0%' },
                              { value: 5, label: '5%' },
                              { value: 8, label: '8%' },
                              { value: 10, label: '10%' },
                            ]}
                            className="w-full"
                          />
                        ),
                      },
                    ]),
                {
                  title: 'Thành tiền',
                  width: 120,
                  align: 'right',
                  render: (_, row) => {
                    const price =
                      docType === 'inventory_export'
                        ? Number(row.costPrice ?? row.unitPrice ?? 0)
                        : Number(row.unitPrice || 0);
                    return (
                      <span className="font-semibold text-slate-800">
                        {formatNumber(row.quantity * price - (row.discountAmount || 0))}
                      </span>
                    );
                  },
                },
                {
                  title: '',
                  width: 40,
                  render: (_, row) => (
                    <Button
                      type="text"
                      danger
                      size="small"
                      icon={<Trash2 size={14} />}
                      onClick={() => setItems((prev) => prev.filter((x) => x.id !== row.id))}
                    />
                  ),
                },
              ]}
            />

            <div className="bg-slate-50 rounded-lg p-3 text-sm space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-600">Tiền trước thuế:</span>
                <strong>{formatCurrency(totals.amountBeforeTax)}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Tiền thuế GTGT:</span>
                <strong>{formatCurrency(totals.totalVat)}</strong>
              </div>
              <div className="flex justify-between text-base border-t border-slate-200 pt-1.5">
                <span className="font-bold text-slate-900">Tổng thanh toán:</span>
                <strong className="text-blue-600">{formatCurrency(totals.totalAmount)}</strong>
              </div>
              <div className="text-xs text-slate-500 italic">
                Bằng chữ: {totals.amountInWords}
              </div>
            </div>
          </div>
        )}

        {/* Khối 4: Đính kèm chứng từ gốc cho các loại khác */}
        {docType !== 'vat_invoice_in' && docType !== 'vat_invoice_out' && (
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2">
            <div className="text-sm font-semibold text-slate-800">
              Tải lên chứng từ gốc (Sao kê ngân hàng, Phiếu ký nhận, PDF/Ảnh)
            </div>
            <DocumentUploader attachments={attachments} onChange={setAttachments} />
          </div>
        )}

        <Form.Item name="notes" label="Ghi chú nội bộ">
          <Input.TextArea rows={2} placeholder="Ghi chú thêm (nếu có)..." />
        </Form.Item>
      </Form>
    </Drawer>
  );
};
