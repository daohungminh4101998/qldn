import React, { useMemo, useRef, useState } from 'react';
import {
  Alert,
  Button,
  Card,
  Descriptions,
  Popconfirm,
  Space,
  Table,
  Tag,
  Tooltip,
  message,
} from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpRight,
  Ban,
  CheckCircle2,
  Download,
  Edit3,
  Eye,
  FolderArchive,
  Handshake,
  Landmark,
  PackageMinus,
  PackagePlus,
  Percent,
  Plus,
  Receipt,
  RotateCcw,
  Trash2,
  Truck,
} from 'lucide-react';
import {
  AccountingDocument,
  DocumentType,
  DossierItemStatus,
  TransactionItem,
} from '@/types';
import { useApp } from '@/contexts/AppContext';
import { StatusBadge } from '@/components/common/StatusBadge';
import { DocumentForm } from '@/components/common/DocumentForm';
import { PrintDocument } from '@/components/common/PrintDocument';
import { DocumentPreview } from '@/components/common/DocumentPreview';
import {
  DOCUMENT_TYPE_LABELS,
  PAYMENT_METHOD_LABELS,
  checkTransactionConsistency,
} from '@/utils/accounting';
import { formatCurrency, formatDate, formatNumber } from '@/utils/format';
import { exportDossierAsZip, renderElementToPdfBlob } from '@/utils/exportUtils';

export const SalesOrderDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    transactions,
    documents,
    companySettings,
    templateSettings,
    toggleNotApplicableDocType,
    updateDocumentStatus,
    deleteDocument,
  } = useApp();

  const tx = transactions.find((t) => t.id === id);
  const [formState, setFormState] = useState<{
    open: boolean;
    docType: DocumentType;
    editingDoc?: AccountingDocument | null;
  } | null>(null);
  const [previewDoc, setPreviewDoc] = useState<AccountingDocument | null>(null);
  const [zipExporting, setZipExporting] = useState(false);
  const [zipRenderDoc, setZipRenderDoc] = useState<AccountingDocument | null>(null);
  const hiddenRenderRef = useRef<HTMLDivElement>(null);

  const linkedDocs = useMemo(
    () => documents.filter((d) => d.transactionId === tx?.id),
    [documents, tx?.id]
  );

  const consistencyIssues = useMemo(
    () => (tx ? checkTransactionConsistency(tx, linkedDocs) : []),
    [tx, linkedDocs]
  );

  if (!tx) {
    return (
      <Card className="rounded-xl">
        <Alert type="warning" message="Không tìm thấy giao dịch yêu cầu." showIcon />
        <Button className="mt-3" onClick={() => navigate('/sales/orders')}>
          Quay lại danh sách
        </Button>
      </Card>
    );
  }

  const isSale = tx.type === 'sale';

  // Các nút tạo nhanh chứng từ từ giao dịch gốc (không nhập lại dữ liệu!)
  const quickDocButtons: { docType: DocumentType; label: string; icon: React.ReactNode }[] = isSale
    ? [
        {
          docType: 'sales_contract',
          label: 'Tạo hợp đồng mua bán',
          icon: <Handshake size={15} className="text-indigo-600" />,
        },
        {
          docType: 'inventory_export',
          label: 'Tạo phiếu xuất kho',
          icon: <PackageMinus size={15} className="text-amber-600" />,
        },
        {
          docType: 'delivery_note',
          label: 'Tạo biên bản giao hàng',
          icon: <Truck size={15} className="text-teal-600" />,
        },
        {
          docType: 'vat_invoice_out',
          label: 'Tạo bản nháp hóa đơn GTGT',
          icon: <Receipt size={15} className="text-blue-600" />,
        },
        {
          docType: 'cash_receipt',
          label: 'Tạo phiếu thu',
          icon: <ArrowDownLeft size={15} className="text-emerald-600" />,
        },
        {
          docType: 'bank_credit_note',
          label: 'Đính kèm giấy báo Có',
          icon: <Landmark size={15} className="text-sky-600" />,
        },
        {
          docType: 'discount_doc',
          label: 'Tạo chứng từ chiết khấu',
          icon: <Percent size={15} className="text-purple-600" />,
        },
        {
          docType: 'sales_return',
          label: 'Hàng bán bị trả lại',
          icon: <RotateCcw size={15} className="text-rose-600" />,
        },
      ]
    : [
        {
          docType: 'inventory_import',
          label: 'Tạo phiếu nhập kho',
          icon: <PackagePlus size={15} className="text-emerald-600" />,
        },
        {
          docType: 'vat_invoice_in',
          label: 'Nhập hóa đơn GTGT đầu vào',
          icon: <Receipt size={15} className="text-blue-600" />,
        },
        {
          docType: 'cash_payment',
          label: 'Tạo phiếu chi',
          icon: <ArrowUpRight size={15} className="text-rose-600" />,
        },
        {
          docType: 'bank_debit_note',
          label: 'Tạo giấy báo Nợ / UNC',
          icon: <Landmark size={15} className="text-indigo-600" />,
        },
      ];

  const dossierSlots: DocumentType[] = isSale
    ? [
        'sales_contract',
        'inventory_export',
        'delivery_note',
        'vat_invoice_out',
        'cash_receipt',
        'bank_credit_note',
        'discount_doc',
        'sales_return',
      ]
    : ['inventory_import', 'vat_invoice_in', 'cash_payment', 'bank_debit_note'];

  const handleDownloadZip = async () => {
    if (linkedDocs.length === 0) {
      message.warning('Giao dịch chưa có chứng từ nào để nén ZIP.');
      return;
    }
    setZipExporting(true);
    try {
      await exportDossierAsZip(tx, linkedDocs, async (doc) => {
        setZipRenderDoc(doc);
        await new Promise((r) => setTimeout(r, 120));
        const el = hiddenRenderRef.current?.querySelector(
          '#zip-offscreen-a4'
        ) as HTMLElement | null;
        if (!el) return null;
        return renderElementToPdfBlob(el);
      });
      message.success(`Đã tải trọn bộ hồ sơ HoSo_GiaoDich_${tx.code}.zip!`);
    } catch {
      message.error('Lỗi khi xuất tệp ZIP hồ sơ.');
    } finally {
      setZipRenderDoc(null);
      setZipExporting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button
            icon={<ArrowLeft size={16} />}
            onClick={() => navigate(isSale ? '/sales/orders' : '/purchases/orders')}
          />
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl font-bold text-slate-900 m-0">
                {isSale ? 'Giao dịch bán hàng' : 'Giao dịch mua hàng'} {tx.code}
              </h1>
              <StatusBadge status={tx.status} />
            </div>
            <p className="text-xs text-slate-500 mt-0.5 mb-0">
              Ngày giao dịch: {formatDate(tx.date)} • Đối tác: {tx.partnerName}
            </p>
          </div>
        </div>

        <Space wrap>
          <Button
            icon={<Edit3 size={15} />}
            onClick={() =>
              navigate(
                isSale ? `/sales/orders/${tx.id}/edit` : `/purchases/orders/${tx.id}/edit`
              )
            }
          >
            Sửa giao dịch
          </Button>
          <Button
            type="primary"
            icon={<FolderArchive size={15} />}
            loading={zipExporting}
            onClick={handleDownloadZip}
          >
            Tải trọn bộ hồ sơ (.ZIP)
          </Button>
        </Space>
      </div>

      {/* Cảnh báo kiểm tra tính nhất quán chứng từ */}
      {consistencyIssues.length > 0 ? (
        <div className="space-y-2">
          {consistencyIssues.map((iss, idx) => (
            <Alert
              key={idx}
              type={iss.level}
              showIcon
              message={`Kiểm tra nhất quán hồ sơ: ${iss.message}`}
            />
          ))}
        </div>
      ) : (
        linkedDocs.length > 0 && (
          <Alert
            type="success"
            showIcon
            message="Dữ liệu nhất quán: Giá trị và số lượng hàng hóa giữa Giao dịch gốc, Kho, Hóa đơn và Thanh toán hoàn toàn khớp nhau."
          />
        )
      )}

      {/* Thanh nút tạo nhanh chứng từ liên kết từ dữ liệu giao dịch */}
      <Card
        size="small"
        className="rounded-xl border-blue-200 bg-gradient-to-r from-blue-50/80 to-white shadow-sm"
      >
        <div className="text-xs font-semibold text-blue-900 uppercase tracking-wider mb-2.5">
          Tái sử dụng dữ liệu giao dịch {tx.code} – Bấm để tạo nhanh chứng từ liên kết (không cần nhập lại):
        </div>
        <div className="flex flex-wrap gap-2">
          {quickDocButtons.map((btn) => (
            <Button
              key={btn.docType}
              icon={btn.icon}
              className="font-medium bg-white"
              onClick={() => setFormState({ open: true, docType: btn.docType, editingDoc: null })}
            >
              {btn.label}
            </Button>
          ))}
        </div>
      </Card>

      {/* Bộ hồ sơ chứng từ của giao dịch */}
      <Card
        title={
          <span className="font-semibold text-slate-800">
            Bộ hồ sơ chứng từ của giao dịch {tx.code} ({linkedDocs.length} chứng từ đã lập)
          </span>
        }
        className="rounded-xl border-slate-200 shadow-sm"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
          {dossierSlots.map((slotType) => {
            const docsOfType = linkedDocs.filter((d) => d.type === slotType);
            const isNotApplicable = (tx.notApplicableDocTypes || []).includes(slotType);

            let slotStatus: DossierItemStatus = 'not_created';
            if (docsOfType.length > 0) {
              const latest = docsOfType[0];
              slotStatus = latest.status;
            } else if (isNotApplicable) {
              slotStatus = 'not_applicable';
            }

            return (
              <div
                key={slotType}
                className="border border-slate-200 rounded-xl p-3.5 bg-slate-50/50 flex flex-col justify-between gap-2.5"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-semibold text-sm text-slate-800">
                      {DOCUMENT_TYPE_LABELS[slotType]}
                    </span>
                    <StatusBadge status={slotStatus} />
                  </div>

                  {docsOfType.length > 0 ? (
                    <div className="mt-2 space-y-1.5">
                      {docsOfType.map((d) => (
                        <div
                          key={d.id}
                          className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs flex items-center justify-between gap-1"
                        >
                          <div className="min-w-0">
                            <div className="font-bold text-blue-600 truncate">{d.code}</div>
                            <div className="text-slate-500">
                              {formatDate(d.date)} • {formatNumber(d.totalAmount)} ₫
                            </div>
                          </div>
                          <Space size={2}>
                            <Tooltip title="Xem trước A4 / In / Xuất PDF">
                              <Button
                                size="small"
                                type="text"
                                icon={<Eye size={14} className="text-blue-600" />}
                                onClick={() => setPreviewDoc(d)}
                              />
                            </Tooltip>
                            <Tooltip title="Chỉnh sửa">
                              <Button
                                size="small"
                                type="text"
                                icon={<Edit3 size={14} />}
                                onClick={() =>
                                  setFormState({ open: true, docType: d.type, editingDoc: d })
                                }
                              />
                            </Tooltip>
                            {d.status === 'draft' && (
                              <>
                                <Tooltip title="Xác nhận chính thức">
                                  <Button
                                    size="small"
                                    type="text"
                                    icon={<CheckCircle2 size={14} className="text-emerald-600" />}
                                    onClick={async () => {
                                      await updateDocumentStatus(d.id, 'confirmed');
                                      message.success(`Đã xác nhận ${d.code}`);
                                    }}
                                  />
                                </Tooltip>
                                <Popconfirm
                                  title="Xóa bản nháp này?"
                                  onConfirm={async () => {
                                    await deleteDocument(d.id);
                                    message.success('Đã xóa bản nháp');
                                  }}
                                >
                                  <Button
                                    size="small"
                                    type="text"
                                    danger
                                    icon={<Trash2 size={14} />}
                                  />
                                </Popconfirm>
                              </>
                            )}
                          </Space>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-xs text-slate-400 mt-2">
                      {isNotApplicable
                        ? 'Đã đánh dấu không áp dụng cho giao dịch này.'
                        : 'Chưa khởi tạo chứng từ.'}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-200/70">
                  <Button
                    size="small"
                    type="link"
                    className="p-0"
                    icon={<Plus size={13} />}
                    onClick={() =>
                      setFormState({ open: true, docType: slotType, editingDoc: null })
                    }
                  >
                    {docsOfType.length > 0 ? 'Tạo thêm' : 'Tạo bản nháp'}
                  </Button>

                  {docsOfType.length === 0 && (
                    <Button
                      size="small"
                      type="text"
                      className="text-xs text-slate-500"
                      icon={<Ban size={12} />}
                      onClick={() => toggleNotApplicableDocType(tx.id, slotType)}
                    >
                      {isNotApplicable ? 'Bỏ K/AD' : 'Không áp dụng'}
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Chi tiết thông tin đối tác & hàng hóa của giao dịch */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card
          title={<span className="font-semibold">Thông tin Giao dịch &amp; Đối tác</span>}
          className="lg:col-span-2 rounded-xl border-slate-200 shadow-sm"
        >
          <Descriptions column={{ xs: 1, sm: 2 }} size="small" bordered>
            <Descriptions.Item label="Mã giao dịch">
              <strong>{tx.code}</strong>
            </Descriptions.Item>
            <Descriptions.Item label="Ngày giao dịch">{formatDate(tx.date)}</Descriptions.Item>
            <Descriptions.Item label={isSale ? 'Khách hàng' : 'Nhà cung cấp'} span={2}>
              <strong>{tx.partnerName}</strong>
            </Descriptions.Item>
            <Descriptions.Item label="Mã số thuế">{tx.partnerTaxCode || '—'}</Descriptions.Item>
            <Descriptions.Item label="Liên hệ">
              {tx.partnerContact || '—'} {tx.partnerPhone ? `(${tx.partnerPhone})` : ''}
            </Descriptions.Item>
            <Descriptions.Item label="Địa chỉ" span={2}>
              {tx.partnerAddress || '—'}
            </Descriptions.Item>
            <Descriptions.Item label="Phương thức TT">
              {PAYMENT_METHOD_LABELS[tx.paymentMethod]}
            </Descriptions.Item>
            <Descriptions.Item label="Ngày giao hàng">
              {formatDate(tx.deliveryDate)}
            </Descriptions.Item>
            <Descriptions.Item label="Ghi chú" span={2}>
              {tx.notes || '—'}
            </Descriptions.Item>
          </Descriptions>
        </Card>

        <Card
          title={<span className="font-semibold">Tổng hợp Tài chính</span>}
          className="rounded-xl border-slate-200 shadow-sm"
        >
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Tổng tiền hàng:</span>
              <span>{formatCurrency(tx.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Chiết khấu trực tiếp:</span>
              <span className="text-rose-600">- {formatCurrency(tx.totalDiscount)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Tiền trước thuế:</span>
              <span className="font-medium">{formatCurrency(tx.amountBeforeTax)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Thuế GTGT:</span>
              <span className="font-medium">{formatCurrency(tx.totalVat)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2 text-base">
              <span className="font-bold">Tổng thanh toán:</span>
              <span className="font-bold text-blue-600">{formatCurrency(tx.totalAmount)}</span>
            </div>
            {tx.returnDeductionAmount > 0 && (
              <div className="flex justify-between text-rose-600">
                <span>Giảm trừ trả hàng / CK sau bán:</span>
                <span>- {formatCurrency(tx.returnDeductionAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-emerald-600">
              <span>Đã thanh toán:</span>
              <span className="font-semibold">{formatCurrency(tx.paidAmount)}</span>
            </div>
            <div className="flex justify-between text-amber-600 font-bold border-t border-slate-100 pt-1.5">
              <span>Công nợ còn lại:</span>
              <span>{formatCurrency(tx.remainingDebt)}</span>
            </div>
            {isSale && (
              <div className="flex justify-between text-xs text-slate-500 pt-1">
                <span>Giá vốn: {formatCurrency(tx.totalCost)}</span>
                <Tag color="green">Lãi gộp: {formatCurrency(tx.grossProfit)}</Tag>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Bảng sản phẩm của giao dịch */}
      <Card
        title={<span className="font-semibold">Danh sách mặt hàng trong giao dịch</span>}
        className="rounded-xl border-slate-200 shadow-sm"
        styles={{ body: { padding: 0 } }}
      >
        <Table<TransactionItem>
          rowKey="id"
          dataSource={tx.items}
          pagination={false}
          size="small"
          scroll={{ x: 860 }}
          columns={[
            { title: 'Mã SP', dataIndex: 'productCode', width: 95 },
            {
              title: 'Tên sản phẩm',
              render: (_, it) => (
                <div>
                  <div className="font-medium">{it.productName}</div>
                  {it.serialNumber && (
                    <div className="text-xs text-slate-400">Serial: {it.serialNumber}</div>
                  )}
                </div>
              ),
            },
            { title: 'ĐVT', dataIndex: 'unit', width: 70, align: 'center' },
            { title: 'SL', dataIndex: 'quantity', width: 70, align: 'right' },
            {
              title: 'Đơn giá',
              dataIndex: 'unitPrice',
              width: 130,
              align: 'right',
              render: (v: number) => formatNumber(v),
            },
            {
              title: 'Chiết khấu',
              dataIndex: 'discountAmount',
              width: 115,
              align: 'right',
              render: (v: number) => formatNumber(v),
            },
            {
              title: 'VAT',
              dataIndex: 'vatRate',
              width: 70,
              align: 'center',
              render: (v: number) => `${v}%`,
            },
            {
              title: 'Thành tiền chưa thuế',
              width: 150,
              align: 'right',
              render: (_, it) => (
                <span className="font-semibold">
                  {formatCurrency(it.quantity * it.unitPrice - it.discountAmount)}
                </span>
              ),
            },
          ]}
        />
      </Card>

      {/* Drawer Lập / Sửa chứng từ */}
      {formState && (
        <DocumentForm
          open={formState.open}
          docType={formState.docType}
          editingDoc={formState.editingDoc}
          initialTransactionId={tx.id}
          onClose={() => setFormState(null)}
          onSaved={(saved) => setPreviewDoc(saved)}
        />
      )}

      {/* Drawer Xem trước A4 / In / Xuất PDF */}
      <PrintDocument
        document={previewDoc ? documents.find((d) => d.id === previewDoc.id) || previewDoc : null}
        open={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        onEdit={(docToEdit) => {
          setPreviewDoc(null);
          setFormState({ open: true, docType: docToEdit.type, editingDoc: docToEdit });
        }}
      />

      {/* Khung ẩn phục vụ kết xuất hàng loạt PDF vào file ZIP */}
      {zipRenderDoc && (
        <div
          ref={hiddenRenderRef}
          style={{ position: 'fixed', left: '-10000px', top: 0, zIndex: -1 }}
        >
          <DocumentPreview
            printableId="zip-offscreen-a4"
            document={zipRenderDoc}
            company={companySettings}
            templates={templateSettings}
          />
        </div>
      )}
    </div>
  );
};
