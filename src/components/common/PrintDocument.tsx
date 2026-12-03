import React, { useRef, useState } from 'react';
import { Button, Drawer, Space, message } from 'antd';
import { CheckCircle2, Download, Edit3, Printer } from 'lucide-react';
import { AccountingDocument } from '@/types';
import { useApp } from '@/contexts/AppContext';
import { DOCUMENT_TYPE_LABELS } from '@/utils/accounting';
import { exportElementToPdf } from '@/utils/exportUtils';
import { DocumentPreview } from './DocumentPreview';
import { StatusBadge } from './StatusBadge';
import { DocumentUploader } from './DocumentUploader';

interface PrintDocumentProps {
  document: AccountingDocument | null;
  open: boolean;
  onClose: () => void;
  onEdit?: (doc: AccountingDocument) => void;
}

export const PrintDocument: React.FC<PrintDocumentProps> = ({
  document: doc,
  open,
  onClose,
  onEdit,
}) => {
  const { companySettings, templateSettings, upsertDocument, updateDocumentStatus } = useApp();
  const [exportingPdf, setExportingPdf] = useState(false);
  const previewContainerRef = useRef<HTMLDivElement>(null);

  if (!doc) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleExportPdf = async () => {
    const el = previewContainerRef.current?.querySelector('#printable-a4-root') as HTMLElement | null;
    if (!el) return;
    setExportingPdf(true);
    try {
      await exportElementToPdf(el, `${doc.code}_${doc.type}.pdf`);
      message.success(`Đã xuất PDF chứng từ ${doc.code}`);
    } catch {
      message.error('Không thể xuất PDF, vui lòng thử lại.');
    } finally {
      setExportingPdf(false);
    }
  };

  const handleConfirm = async () => {
    await updateDocumentStatus(
      doc.id,
      doc.attachments.length > 0 ? 'attached' : 'confirmed'
    );
    message.success(`Đã xác nhận chứng từ ${doc.code}!`);
  };

  const handleAttachmentsChange = async (nextAttachments: AccountingDocument['attachments']) => {
    const nextStatus =
      nextAttachments.length > 0
        ? 'attached'
        : doc.status === 'attached'
        ? 'confirmed'
        : doc.status;
    await upsertDocument({
      ...doc,
      attachments: nextAttachments,
      status: nextStatus,
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      width={940}
      title={
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="font-bold text-slate-900">
            {DOCUMENT_TYPE_LABELS[doc.type]} – {doc.code}
          </span>
          <StatusBadge status={doc.status} />
        </div>
      }
      extra={
        <Space wrap>
          {doc.status === 'draft' && (
            <Button
              type="primary"
              className="bg-emerald-600 hover:!bg-emerald-700"
              icon={<CheckCircle2 size={15} />}
              onClick={handleConfirm}
            >
              Xác nhận ghi nhận
            </Button>
          )}
          {onEdit && (
            <Button icon={<Edit3 size={15} />} onClick={() => onEdit(doc)}>
              {doc.status === 'draft' ? 'Sửa bản nháp' : 'Cập nhật thông tin'}
            </Button>
          )}
          <Button icon={<Printer size={15} />} onClick={handlePrint}>
            In A4
          </Button>
          <Button
            type="primary"
            icon={<Download size={15} />}
            loading={exportingPdf}
            onClick={handleExportPdf}
          >
            Xuất PDF
          </Button>
        </Space>
      }
    >
      <div className="space-y-4">
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 no-print">
          <div className="text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
            Chứng từ gốc đính kèm (Hóa đơn PDF/XML, Sao kê ngân hàng, Biên bản ký tươi)
          </div>
          <DocumentUploader
            attachments={doc.attachments || []}
            onChange={handleAttachmentsChange}
            enableXmlInvoiceParse={doc.type === 'vat_invoice_in' || doc.type === 'vat_invoice_out'}
            xmlMode={doc.type === 'vat_invoice_in' ? 'inbound' : 'outbound'}
          />
        </div>

        <div
          ref={previewContainerRef}
          className="bg-slate-200/70 p-4 sm:p-6 rounded-xl overflow-x-auto"
        >
          <DocumentPreview
            document={doc}
            company={companySettings}
            templates={templateSettings}
          />
        </div>
      </div>
    </Drawer>
  );
};
