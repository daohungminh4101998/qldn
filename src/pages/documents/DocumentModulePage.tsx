import React, { useMemo, useRef, useState } from 'react';
import { Button, Popconfirm, Space, Tag, Tooltip, message } from 'antd';
import { useNavigate } from 'react-router-dom';
import dayjs, { Dayjs } from 'dayjs';
import {
  CheckCircle2,
  Copy,
  Download,
  Edit3,
  Eye,
  FileCode2,
  Paperclip,
  Trash2,
} from 'lucide-react';
import { AccountingDocument, DocumentType } from '@/types';
import { useApp } from '@/contexts/AppContext';
import { DataTable } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { DocumentForm } from '@/components/common/DocumentForm';
import { PrintDocument } from '@/components/common/PrintDocument';
import { DocumentPreview } from '@/components/common/DocumentPreview';
import {
  ADJUSTMENT_SUBTYPE_LABELS,
  DOCUMENT_CIRCULAR_CODES,
  DOCUMENT_TYPE_LABELS,
  generateNextCode,
} from '@/utils/accounting';
import { formatCurrency, formatDate, generateId } from '@/utils/format';
import { exportElementToPdf, exportRowsToExcel } from '@/utils/exportUtils';

interface DocumentModulePageProps {
  docType: DocumentType;
  subtitle?: string;
}

export const DocumentModulePage: React.FC<DocumentModulePageProps> = ({
  docType,
  subtitle,
}) => {
  const {
    documents,
    partners,
    companySettings,
    templateSettings,
    upsertDocument,
    updateDocumentStatus,
    deleteDocument,
  } = useApp();
  const navigate = useNavigate();

  const [searchText, setSearchText] = useState('');
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null] | null>(null);
  const [partnerFilter, setPartnerFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState<AccountingDocument | null>(null);
  const [previewDoc, setPreviewDoc] = useState<AccountingDocument | null>(null);
  const [pdfDoc, setPdfDoc] = useState<AccountingDocument | null>(null);
  const hiddenPdfRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    return documents
      .filter((d) => d.type === docType)
      .filter((d) => {
        if (searchText) {
          const q = searchText.toLowerCase();
          const hit =
            d.code.toLowerCase().includes(q) ||
            d.partnerName.toLowerCase().includes(q) ||
            (d.transactionCode || '').toLowerCase().includes(q) ||
            (d.metadata.invoiceNumber || '').toLowerCase().includes(q) ||
            (d.notes || '').toLowerCase().includes(q);
          if (!hit) return false;
        }
        if (partnerFilter && d.partnerId !== partnerFilter) return false;
        if (statusFilter && d.status !== statusFilter) return false;
        if (dateRange && dateRange[0] && dateRange[1]) {
          const dt = dayjs(d.date);
          if (
            dt.isBefore(dateRange[0].startOf('day')) ||
            dt.isAfter(dateRange[1].endOf('day'))
          ) {
            return false;
          }
        }
        return true;
      });
  }, [documents, docType, searchText, partnerFilter, statusFilter, dateRange]);

  const handleDuplicate = async (doc: AccountingDocument) => {
    const prefixKeyMap: Record<DocumentType, keyof typeof templateSettings.prefixes> = {
      sales_contract: 'salesContract',
      vat_invoice_out: 'vatInvoiceOut',
      vat_invoice_in: 'vatInvoiceIn',
      delivery_note: 'deliveryNote',
      discount_doc: 'discountDoc',
      salesReturn: 'salesReturn',
      sales_return: 'salesReturn',
      cash_receipt: 'cashReceipt',
      cash_payment: 'cashPayment',
      bank_credit_note: 'bankCreditNote',
      bank_debit_note: 'bankDebitNote',
      inventory_export: 'inventoryExport',
      inventory_import: 'inventoryImport',
    } as Record<DocumentType, keyof typeof templateSettings.prefixes>;

    const nextCode = generateNextCode(
      templateSettings.prefixes[prefixKeyMap[docType]],
      documents.filter((d) => d.type === docType).map((d) => d.code)
    );

    const copyDoc: AccountingDocument = {
      ...doc,
      id: generateId('doc'),
      code: nextCode,
      date: dayjs().format('YYYY-MM-DD'),
      status: 'draft',
      ledgerPosted: false,
      attachments: [],
      isSample: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const saved = await upsertDocument(copyDoc);
    message.success(`Đã sao chép sang bản nháp ${saved.code}`);
  };

  const handleQuickExportSinglePdf = async (doc: AccountingDocument) => {
    setPdfDoc(doc);
    await new Promise((r) => setTimeout(r, 120));
    const el = hiddenPdfRef.current?.querySelector('#single-offscreen-a4') as HTMLElement | null;
    if (el) {
      await exportElementToPdf(el, `${doc.code}_${doc.type}.pdf`);
      message.success(`Đã xuất PDF chứng từ ${doc.code}`);
    }
    setPdfDoc(null);
  };

  const circularInfo = DOCUMENT_CIRCULAR_CODES[docType];

  return (
    <>
      <DataTable<AccountingDocument>
        title={DOCUMENT_TYPE_LABELS[docType]}
        subtitle={
          subtitle ||
          `${circularInfo.formCode} – ${circularInfo.legalNote}. Hỗ trợ xem trước A4, in trực tiếp, xuất PDF và đính kèm chứng từ gốc.`
        }
        dataSource={filtered}
        rowKey="id"
        searchText={searchText}
        onSearchChange={setSearchText}
        searchPlaceholder="Tìm số chứng từ, mã giao dịch, khách hàng..."
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        partnerFilter={partnerFilter}
        onPartnerFilterChange={setPartnerFilter}
        partnerOptions={partners.map((p) => ({ value: p.id, label: `${p.code} - ${p.name}` }))}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        statusOptions={[
          { value: 'draft', label: 'Bản nháp' },
          { value: 'confirmed', label: 'Đã xác nhận' },
          { value: 'attached', label: 'Đã đính kèm chứng từ gốc' },
        ]}
        onResetFilters={() => {
          setSearchText('');
          setDateRange(null);
          setPartnerFilter('');
          setStatusFilter('');
        }}
        createLabel={`Lập ${DOCUMENT_TYPE_LABELS[docType]}`}
        onCreate={() => {
          setEditingDoc(null);
          setFormOpen(true);
        }}
        extraHeaderActions={
          (docType === 'vat_invoice_in' || docType === 'vat_invoice_out') && (
            <Button
              icon={<FileCode2 size={16} className="text-blue-600" />}
              onClick={() => {
                setEditingDoc(null);
                setFormOpen(true);
              }}
            >
              Nhập Hóa đơn XML / PDF
            </Button>
          )
        }
        onExportExcel={() =>
          exportRowsToExcel(
            filtered.map((d) => ({
              'Số chứng từ': d.code,
              'Loại chứng từ': DOCUMENT_TYPE_LABELS[d.type],
              'Ngày lập': formatDate(d.date),
              'Giao dịch gốc': d.transactionCode || '',
              'Đối tác': d.partnerName,
              MST: d.partnerTaxCode || '',
              'Tiền trước thuế': d.amountBeforeTax,
              'Thuế GTGT': d.totalVat,
              'Tổng giá trị': d.totalAmount,
              'Trạng thái': d.status,
            })),
            docType.slice(0, 25),
            `${docType}_TuanThanh.xlsx`
          )
        }
        columns={[
          {
            title: 'Số chứng từ',
            dataIndex: 'code',
            width: 120,
            render: (code: string, row) => (
              <Button
                type="link"
                className="p-0 font-bold"
                onClick={() => setPreviewDoc(row)}
              >
                {code}
              </Button>
            ),
          },
          ...(docType === 'vat_invoice_out' || docType === 'vat_invoice_in'
            ? [
                {
                  title: 'Số HĐĐT',
                  width: 120,
                  render: (_: unknown, r: AccountingDocument) => (
                    <span className="font-semibold text-rose-600">
                      {r.metadata.invoiceNumber || '—'}
                    </span>
                  ),
                },
              ]
            : []),
          ...(docType === 'discount_doc'
            ? [
                {
                  title: 'Phân loại CK',
                  width: 155,
                  render: (_: unknown, r: AccountingDocument) => (
                    <Tag color="purple">
                      {ADJUSTMENT_SUBTYPE_LABELS[r.metadata.adjustmentSubtype || 'trade_discount']}
                    </Tag>
                  ),
                },
              ]
            : []),
          {
            title: 'Ngày lập',
            dataIndex: 'date',
            width: 105,
            render: (dt: string) => formatDate(dt),
          },
          {
            title: 'Giao dịch gốc',
            dataIndex: 'transactionCode',
            width: 115,
            render: (txCode: string | undefined, r) =>
              txCode && r.transactionId ? (
                <Tag
                  color="blue"
                  className="cursor-pointer"
                  onClick={() =>
                    navigate(
                      txCode.startsWith('MH')
                        ? `/purchases/orders/${r.transactionId}`
                        : `/sales/orders/${r.transactionId}`
                    )
                  }
                >
                  {txCode}
                </Tag>
              ) : (
                <span className="text-slate-400">—</span>
              ),
          },
          {
            title: 'Khách hàng / Đối tác',
            render: (_, r) => (
              <div>
                <div className="font-medium text-slate-800">{r.partnerName}</div>
                {r.metadata.reason || r.metadata.transferDescription || r.metadata.exportImportReason ? (
                  <div className="text-xs text-slate-400 truncate max-w-xs">
                    {r.metadata.reason ||
                      r.metadata.transferDescription ||
                      r.metadata.exportImportReason}
                  </div>
                ) : null}
              </div>
            ),
          },
          {
            title: 'Tổng giá trị',
            dataIndex: 'totalAmount',
            width: 150,
            align: 'right',
            render: (v: number) => <span className="font-semibold">{formatCurrency(v)}</span>,
          },
          {
            title: 'Đính kèm',
            width: 88,
            align: 'center',
            render: (_, r) =>
              r.attachments?.length ? (
                <Tag color="cyan" icon={<Paperclip size={11} />}>
                  {r.attachments.length} tệp
                </Tag>
              ) : (
                <span className="text-xs text-slate-300">—</span>
              ),
          },
          {
            title: 'Trạng thái',
            dataIndex: 'status',
            width: 150,
            render: (st: AccountingDocument['status']) => <StatusBadge status={st} />,
          },
          {
            title: 'Thao tác',
            width: 175,
            fixed: 'right',
            render: (_, row) => (
              <Space size={2}>
                <Tooltip title="Xem trước A4 & In">
                  <Button
                    size="small"
                    type="text"
                    icon={<Eye size={15} className="text-blue-600" />}
                    onClick={() => setPreviewDoc(row)}
                  />
                </Tooltip>
                <Tooltip title="Xuất PDF nhanh">
                  <Button
                    size="small"
                    type="text"
                    icon={<Download size={15} />}
                    onClick={() => handleQuickExportSinglePdf(row)}
                  />
                </Tooltip>
                <Tooltip title={row.status === 'draft' ? 'Sửa bản nháp' : 'Cập nhật / Đính kèm'}>
                  <Button
                    size="small"
                    type="text"
                    icon={<Edit3 size={15} />}
                    onClick={() => {
                      setEditingDoc(row);
                      setFormOpen(true);
                    }}
                  />
                </Tooltip>
                <Tooltip title="Sao chép sang bản nháp mới">
                  <Button
                    size="small"
                    type="text"
                    icon={<Copy size={15} />}
                    onClick={() => handleDuplicate(row)}
                  />
                </Tooltip>
                {row.status === 'draft' ? (
                  <>
                    <Tooltip title="Xác nhận chính thức">
                      <Button
                        size="small"
                        type="text"
                        icon={<CheckCircle2 size={15} className="text-emerald-600" />}
                        onClick={async () => {
                          await updateDocumentStatus(row.id, 'confirmed');
                          message.success(`Đã xác nhận chứng từ ${row.code}`);
                        }}
                      />
                    </Tooltip>
                    <Popconfirm
                      title="Xóa bản nháp chứng từ này?"
                      onConfirm={async () => {
                        try {
                          await deleteDocument(row.id);
                          message.success('Đã xóa bản nháp');
                        } catch (err) {
                          message.error(err instanceof Error ? err.message : 'Không thể xóa');
                        }
                      }}
                    >
                      <Button size="small" type="text" danger icon={<Trash2 size={15} />} />
                    </Popconfirm>
                  </>
                ) : (
                  <Tooltip title="Chứng từ chính thức được khóa xóa tùy tiện">
                    <Button size="small" type="text" disabled icon={<Trash2 size={15} />} />
                  </Tooltip>
                )}
              </Space>
            ),
          },
        ]}
      />

      <DocumentForm
        open={formOpen}
        docType={docType}
        editingDoc={editingDoc}
        onClose={() => setFormOpen(false)}
        onSaved={(saved) => setPreviewDoc(saved)}
      />

      <PrintDocument
        document={previewDoc ? documents.find((d) => d.id === previewDoc.id) || previewDoc : null}
        open={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        onEdit={(doc) => {
          setPreviewDoc(null);
          setEditingDoc(doc);
          setFormOpen(true);
        }}
      />

      {pdfDoc && (
        <div
          ref={hiddenPdfRef}
          style={{ position: 'fixed', left: '-10000px', top: 0, zIndex: -1 }}
        >
          <DocumentPreview
            printableId="single-offscreen-a4"
            document={pdfDoc}
            company={companySettings}
            templates={templateSettings}
          />
        </div>
      )}
    </>
  );
};
