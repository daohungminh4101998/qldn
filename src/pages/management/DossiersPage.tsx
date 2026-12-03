import React, { useMemo, useRef, useState } from 'react';
import { Alert, Button, Card, Empty, Input, Space, Tabs, Tag, message } from 'antd';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Download,
  Edit3,
  ExternalLink,
  FolderArchive,
  Plus,
  Printer,
  Search,
} from 'lucide-react';
import { AccountingDocument, DocumentType, DossierItemStatus } from '@/types';
import { useApp } from '@/contexts/AppContext';
import { StatusBadge } from '@/components/common/StatusBadge';
import { DocumentPreview } from '@/components/common/DocumentPreview';
import { DocumentForm } from '@/components/common/DocumentForm';
import { DOCUMENT_TYPE_LABELS, checkTransactionConsistency } from '@/utils/accounting';
import { formatCurrency, formatDate } from '@/utils/format';
import {
  exportDossierAsZip,
  exportElementToPdf,
  renderElementToPdfBlob,
} from '@/utils/exportUtils';

export const DossiersPage: React.FC = () => {
  const { transactions, documents, companySettings, templateSettings } = useApp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [search, setSearch] = useState('');
  const [selectedTxId, setSelectedTxId] = useState<string>(
    () => searchParams.get('tx') || transactions[0]?.id || ''
  );
  const [activeDocId, setActiveDocId] = useState<string>('');
  const [createDocType, setCreateDocType] = useState<DocumentType | null>(null);
  const [editingDoc, setEditingDoc] = useState<AccountingDocument | null>(null);
  const [zipLoading, setZipLoading] = useState(false);
  const [zipRenderDoc, setZipRenderDoc] = useState<AccountingDocument | null>(null);

  const previewRef = useRef<HTMLDivElement>(null);
  const zipRef = useRef<HTMLDivElement>(null);

  const filteredTxs = useMemo(() => {
    return transactions.filter((t) => {
      if (!search) return true;
      const q = search.toLowerCase();
      return (
        t.code.toLowerCase().includes(q) ||
        t.partnerName.toLowerCase().includes(q)
      );
    });
  }, [transactions, search]);

  const selectedTx =
    transactions.find((t) => t.id === selectedTxId) || filteredTxs[0] || null;

  const txDocs = useMemo(
    () => (selectedTx ? documents.filter((d) => d.transactionId === selectedTx.id) : []),
    [documents, selectedTx]
  );

  const activeDoc =
    txDocs.find((d) => d.id === activeDocId) || txDocs[0] || null;

  const issues = useMemo(
    () => (selectedTx ? checkTransactionConsistency(selectedTx, txDocs) : []),
    [selectedTx, txDocs]
  );

  const checklistTypes: DocumentType[] =
    selectedTx?.type === 'purchase'
      ? ['inventory_import', 'vat_invoice_in', 'cash_payment', 'bank_debit_note']
      : [
          'sales_contract',
          'inventory_export',
          'delivery_note',
          'vat_invoice_out',
          'cash_receipt',
          'bank_credit_note',
          'discount_doc',
          'sales_return',
        ];

  const handleExportActivePdf = async () => {
    if (!activeDoc) return;
    const el = previewRef.current?.querySelector('#printable-a4-root') as HTMLElement | null;
    if (!el) return;
    await exportElementToPdf(el, `${activeDoc.code}_${activeDoc.type}.pdf`);
    message.success(`Đã xuất PDF chứng từ ${activeDoc.code}`);
  };

  const handleDownloadFullZip = async () => {
    if (!selectedTx || txDocs.length === 0) {
      message.warning('Hồ sơ chưa có chứng từ nào để tải ZIP.');
      return;
    }
    setZipLoading(true);
    try {
      await exportDossierAsZip(selectedTx, txDocs, async (doc) => {
        setZipRenderDoc(doc);
        await new Promise((r) => setTimeout(r, 120));
        const el = zipRef.current?.querySelector('#dossier-zip-a4') as HTMLElement | null;
        if (!el) return null;
        return renderElementToPdfBlob(el);
      });
      message.success(`Đã tải trọn bộ hồ sơ HoSo_GiaoDich_${selectedTx.code}.zip!`);
    } finally {
      setZipRenderDoc(null);
      setZipLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 m-0">
            Lưu trữ &amp; Xem trước Bộ Hồ sơ Chứng từ theo Giao dịch
          </h1>
          <p className="text-sm text-slate-500 mt-0.5 mb-0">
            Mỗi giao dịch mua/bán được gom thành một bộ hồ sơ khép kín — Xem toàn bộ trên khổ A4, xuất từng PDF hoặc tải trọn bộ ZIP
          </p>
        </div>
        {selectedTx && (
          <Space wrap>
            <Button
              icon={<ExternalLink size={15} />}
              onClick={() =>
                navigate(
                  selectedTx.type === 'sale'
                    ? `/sales/orders/${selectedTx.id}`
                    : `/purchases/orders/${selectedTx.id}`
                )
              }
            >
              Mở chi tiết {selectedTx.code}
            </Button>
            <Button
              type="primary"
              icon={<FolderArchive size={15} />}
              loading={zipLoading}
              onClick={handleDownloadFullZip}
            >
              Tải toàn bộ hồ sơ ZIP ({txDocs.length} CT)
            </Button>
          </Space>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Cột trái: Danh sách Bộ hồ sơ giao dịch */}
        <Card
          size="small"
          title={<span className="font-semibold">Danh sách Hồ sơ Giao dịch</span>}
          className="lg:col-span-3 rounded-xl border-slate-200 shadow-sm"
        >
          <Input
            allowClear
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            prefix={<Search size={14} className="text-slate-400" />}
            placeholder="Tìm mã BH0001, tên KH..."
            className="mb-3"
          />
          <div className="space-y-2 max-h-[680px] overflow-y-auto pr-1">
            {filteredTxs.map((t) => {
              const count = documents.filter((d) => d.transactionId === t.id).length;
              const selected = selectedTx?.id === t.id;
              return (
                <div
                  key={t.id}
                  onClick={() => {
                    setSelectedTxId(t.id);
                    setActiveDocId('');
                  }}
                  className={`p-3 rounded-xl border cursor-pointer transition-colors ${
                    selected
                      ? 'bg-blue-50 border-blue-500'
                      : 'bg-white border-slate-200 hover:border-blue-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-blue-700">{t.code}</span>
                    <Tag color={t.type === 'sale' ? 'blue' : 'purple'} className="m-0 text-[10px]">
                      {count} chứng từ
                    </Tag>
                  </div>
                  <div className="text-xs font-medium text-slate-800 mt-1 truncate">
                    {t.partnerName}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1 flex justify-between">
                    <span>{formatDate(t.date)}</span>
                    <span className="font-semibold text-slate-700">
                      {formatCurrency(t.totalAmount)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Khu vực chính: Checklist trạng thái + Xem trước A4 trực tiếp */}
        <div className="lg:col-span-9 space-y-4">
          {selectedTx ? (
            <>
              <Card size="small" className="rounded-xl border-slate-200 shadow-sm">
                <div className="text-xs font-semibold text-slate-500 uppercase mb-2">
                  Trạng thái các chứng từ trong bộ hồ sơ {selectedTx.code} – {selectedTx.partnerName}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2">
                  {checklistTypes.map((dtype) => {
                    const matched = txDocs.find((d) => d.type === dtype);
                    const isNA = (selectedTx.notApplicableDocTypes || []).includes(dtype);
                    const st: DossierItemStatus = matched
                      ? matched.status
                      : isNA
                      ? 'not_applicable'
                      : 'not_created';

                    return (
                      <div
                        key={dtype}
                        onClick={() => {
                          if (matched) setActiveDocId(matched.id);
                        }}
                        className={`p-2.5 rounded-lg border text-xs flex flex-col justify-between gap-1.5 ${
                          matched
                            ? 'bg-white border-slate-200 cursor-pointer hover:border-blue-400'
                            : 'bg-slate-50/70 border-dashed border-slate-200'
                        }`}
                      >
                        <div className="font-semibold text-slate-800">
                          {DOCUMENT_TYPE_LABELS[dtype]}
                        </div>
                        <div className="flex items-center justify-between">
                          <StatusBadge status={st} />
                          {matched ? (
                            <span className="font-bold text-blue-600">{matched.code}</span>
                          ) : (
                            !isNA && (
                              <Button
                                size="small"
                                type="link"
                                className="p-0 text-xs"
                                icon={<Plus size={12} />}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setEditingDoc(null);
                                  setCreateDocType(dtype);
                                }}
                              >
                                Tạo
                              </Button>
                            )
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {issues.length > 0 && (
                  <div className="mt-3 space-y-1.5">
                    {issues.map((iss, idx) => (
                      <Alert key={idx} type={iss.level} showIcon message={iss.message} />
                    ))}
                  </div>
                )}
              </Card>

              {txDocs.length > 0 && activeDoc ? (
                <Card
                  size="small"
                  className="rounded-xl border-slate-200 shadow-sm"
                  title={
                    <Tabs
                      activeKey={activeDoc.id}
                      onChange={setActiveDocId}
                      size="small"
                      className="-mb-3"
                      items={txDocs.map((d) => ({
                        key: d.id,
                        label: `${d.code} - ${DOCUMENT_TYPE_LABELS[d.type]}`,
                      }))}
                    />
                  }
                  extra={
                    <Space size={6}>
                      <Button
                        size="small"
                        icon={<Edit3 size={14} />}
                        onClick={() => {
                          setEditingDoc(activeDoc);
                          setCreateDocType(activeDoc.type);
                        }}
                      >
                        Sửa
                      </Button>
                      <Button
                        size="small"
                        icon={<Printer size={14} />}
                        onClick={() => window.print()}
                      >
                        In A4
                      </Button>
                      <Button
                        size="small"
                        type="primary"
                        icon={<Download size={14} />}
                        onClick={handleExportActivePdf}
                      >
                        Xuất PDF
                      </Button>
                    </Space>
                  }
                >
                  <div
                    ref={previewRef}
                    className="bg-slate-200/70 p-4 rounded-xl overflow-x-auto"
                  >
                    <DocumentPreview
                      document={activeDoc}
                      company={companySettings}
                      templates={templateSettings}
                    />
                  </div>
                </Card>
              ) : (
                <Card className="rounded-xl">
                  <Empty description="Giao dịch này chưa có chứng từ nào. Bấm nút Tạo ở phía trên để lập bản nháp tự động." />
                </Card>
              )}
            </>
          ) : (
            <Card className="rounded-xl">
              <Empty description="Chọn một giao dịch bên trái để xem bộ hồ sơ" />
            </Card>
          )}
        </div>
      </div>

      {createDocType && selectedTx && (
        <DocumentForm
          open={Boolean(createDocType)}
          docType={createDocType}
          editingDoc={editingDoc}
          initialTransactionId={selectedTx.id}
          onClose={() => {
            setCreateDocType(null);
            setEditingDoc(null);
          }}
          onSaved={(saved) => setActiveDocId(saved.id)}
        />
      )}

      {zipRenderDoc && (
        <div
          ref={zipRef}
          style={{ position: 'fixed', left: '-10000px', top: 0, zIndex: -1 }}
        >
          <DocumentPreview
            printableId="dossier-zip-a4"
            document={zipRenderDoc}
            company={companySettings}
            templates={templateSettings}
          />
        </div>
      )}
    </div>
  );
};
