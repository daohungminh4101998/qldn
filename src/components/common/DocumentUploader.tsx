import React, { useState } from 'react';
import { Button, Space, Tag, Upload, message } from 'antd';
import { Download, Eye, FileCode2, FileText, Trash2, UploadCloud } from 'lucide-react';
import { DocumentAttachment } from '@/types';
import { uploadAccountingFile } from '@/services/database';
import { generateId } from '@/utils/format';
import {
  ParsedXmlInvoice,
  generateSampleInvoiceXml,
  parseVietnameseInvoiceXml,
} from '@/utils/xmlInvoiceParser';

interface DocumentUploaderProps {
  attachments: DocumentAttachment[];
  onChange: (next: DocumentAttachment[]) => void;
  enableXmlInvoiceParse?: boolean;
  xmlMode?: 'inbound' | 'outbound';
  onXmlParsed?: (parsed: ParsedXmlInvoice) => void;
  disabled?: boolean;
}

export const DocumentUploader: React.FC<DocumentUploaderProps> = ({
  attachments,
  onChange,
  enableXmlInvoiceParse = false,
  xmlMode = 'inbound',
  onXmlParsed,
  disabled = false,
}) => {
  const [uploading, setUploading] = useState(false);

  const handleBeforeUpload = async (file: File) => {
    setUploading(true);
    try {
      const ext = file.name.split('.').pop()?.toLowerCase() || '';
      const isXml = ext === 'xml' || file.type.includes('xml');

      if (isXml && enableXmlInvoiceParse && onXmlParsed) {
        const text = await file.text();
        const parsed = parseVietnameseInvoiceXml(text);
        onXmlParsed(parsed);
        message.success(
          `Đã đọc tự động hóa đơn XML số ${parsed.invoiceNumber} (${parsed.items.length} mặt hàng)!`
        );
      }

      const uploaded = await uploadAccountingFile(file, 'vouchers');
      const category: DocumentAttachment['category'] = isXml
        ? 'xml_invoice'
        : ext === 'pdf'
        ? 'pdf_invoice'
        : 'original_voucher';

      const newAtt: DocumentAttachment = {
        id: generateId('att'),
        fileName: file.name,
        fileType: file.type || ext,
        fileSize: file.size,
        fileUrl: uploaded.fileUrl,
        storagePath: uploaded.storagePath,
        category,
        uploadedAt: new Date().toISOString(),
      };

      onChange([...attachments, newAtt]);
      if (!isXml) {
        message.success(`Đã đính kèm chứng từ "${file.name}"`);
      }
    } catch (err) {
      message.error(err instanceof Error ? err.message : 'Lỗi tải tệp lên');
    } finally {
      setUploading(false);
    }
    return false;
  };

  const handleDownloadSampleXml = () => {
    const xml = generateSampleInvoiceXml(xmlMode);
    const blob = new Blob([xml], { type: 'application/xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `HoaDonMau_MinhHoa_${xmlMode === 'inbound' ? 'DauVao' : 'DauRa'}.xml`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-2">
        <Upload
          beforeUpload={handleBeforeUpload}
          showUploadList={false}
          accept=".pdf,.xml,.png,.jpg,.jpeg"
          disabled={disabled || uploading}
        >
          <Button
            icon={<UploadCloud size={16} />}
            loading={uploading}
            disabled={disabled}
            type="dashed"
          >
            {enableXmlInvoiceParse
              ? 'Tải lên Hóa đơn gốc (XML / PDF / Ảnh)'
              : 'Tải lên chứng từ gốc (PDF / Ảnh / Sao kê)'}
          </Button>
        </Upload>

        {enableXmlInvoiceParse && (
          <Button
            size="small"
            type="link"
            icon={<Download size={14} />}
            onClick={handleDownloadSampleXml}
          >
            Tải file XML hóa đơn mẫu để thử nhập tự động
          </Button>
        )}
      </div>

      {attachments.length > 0 && (
        <div className="space-y-1.5 bg-slate-50 border border-slate-200 rounded-lg p-2.5">
          {attachments.map((att) => (
            <div
              key={att.id}
              className="flex items-center justify-between gap-2 bg-white px-3 py-1.5 rounded border border-slate-100 text-xs"
            >
              <div className="flex items-center gap-2 min-w-0">
                {att.category === 'xml_invoice' ? (
                  <FileCode2 size={15} className="text-emerald-600 shrink-0" />
                ) : (
                  <FileText size={15} className="text-blue-600 shrink-0" />
                )}
                <span className="font-medium text-slate-700 truncate">{att.fileName}</span>
                <Tag className="m-0 text-[10px]">
                  {Math.max(1, Math.round(att.fileSize / 1024))} KB
                </Tag>
              </div>
              <Space size={4}>
                <a
                  href={att.fileUrl}
                  download={att.fileName}
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
                >
                  <Eye size={14} /> Xem/Tải
                </a>
                {!disabled && (
                  <Button
                    type="text"
                    danger
                    size="small"
                    icon={<Trash2 size={14} />}
                    onClick={() => onChange(attachments.filter((x) => x.id !== att.id))}
                  />
                )}
              </Space>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
