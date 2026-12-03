import * as XLSX from 'xlsx';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import JSZip from 'jszip';
import { AccountingDocument, Transaction } from '@/types';
import { DOCUMENT_TYPE_LABELS } from './accounting';
import { formatCurrency, formatDate } from './format';

export function exportRowsToExcel(
  rows: Record<string, unknown>[],
  sheetName: string,
  fileName: string
): void {
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName.slice(0, 31));
  XLSX.writeFile(workbook, fileName.endsWith('.xlsx') ? fileName : `${fileName}.xlsx`);
}

export async function renderElementToPdfInstance(element: HTMLElement): Promise<jsPDF> {
  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: '#ffffff',
    logging: false,
  });

  const imgData = canvas.toDataURL('image/jpeg', 0.96);
  const pdf = new jsPDF('p', 'mm', 'a4');
  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = pdf.internal.pageSize.getHeight();

  const imgProps = pdf.getImageProperties(imgData);
  const renderedHeight = (imgProps.height * pdfWidth) / imgProps.width;

  let heightLeft = renderedHeight;
  let position = 0;

  pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, renderedHeight);
  heightLeft -= pdfHeight;

  while (heightLeft > 4) {
    position = heightLeft - renderedHeight;
    pdf.addPage();
    pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, renderedHeight);
    heightLeft -= pdfHeight;
  }

  return pdf;
}

export async function exportElementToPdf(element: HTMLElement, fileName: string): Promise<void> {
  const pdf = await renderElementToPdfInstance(element);
  pdf.save(fileName.endsWith('.pdf') ? fileName : `${fileName}.pdf`);
}

export async function renderElementToPdfBlob(element: HTMLElement): Promise<Blob> {
  const pdf = await renderElementToPdfInstance(element);
  return pdf.output('blob');
}

export async function exportDossierAsZip(
  tx: Transaction,
  docs: AccountingDocument[],
  renderDocPdf: (doc: AccountingDocument) => Promise<Blob | null>
): Promise<void> {
  const zip = new JSZip();
  const folderName = `HoSo_${tx.code}`;
  const root = zip.folder(folderName) || zip;

  const summaryLines = [
    `BỘ HỒ SƠ CHỨNG TỪ GIAO DỊCH: ${tx.code}`,
    `Ngày giao dịch: ${formatDate(tx.date)}`,
    `Đối tác: ${tx.partnerName} (MST: ${tx.partnerTaxCode || '—'})`,
    `Địa chỉ: ${tx.partnerAddress || '—'}`,
    `Tổng giá trị thanh toán: ${formatCurrency(tx.totalAmount)}`,
    `Đã thanh toán: ${formatCurrency(tx.paidAmount)}`,
    `Công nợ còn lại: ${formatCurrency(tx.remainingDebt)}`,
    `Số lượng chứng từ trong hồ sơ: ${docs.length}`,
    '',
    'DANH SÁCH CHỨNG TỪ LIÊN KẾT:',
    ...docs.map(
      (d, idx) =>
        `${idx + 1}. [${d.code}] ${DOCUMENT_TYPE_LABELS[d.type]} - Ngày ${formatDate(d.date)} - Giá trị: ${formatCurrency(d.totalAmount)} (${d.status})`
    ),
  ];

  root.file('00_TOM_TAT_HO_SO.txt', summaryLines.join('\n'));

  for (let i = 0; i < docs.length; i++) {
    const doc = docs[i];
    const indexPrefix = String(i + 1).padStart(2, '0');
    const pdfBlob = await renderDocPdf(doc);
    if (pdfBlob) {
      root.file(`${indexPrefix}_${doc.code}_${doc.type}.pdf`, pdfBlob);
    }

    if (doc.attachments && doc.attachments.length > 0) {
      const attachFolder = root.folder(`${indexPrefix}_${doc.code}_DinhKem`);
      for (const att of doc.attachments) {
        try {
          if (att.fileUrl.startsWith('data:')) {
            const base64Data = att.fileUrl.split(',')[1];
            if (base64Data && attachFolder) {
              attachFolder.file(att.fileName, base64Data, { base64: true });
            }
          } else {
            const resp = await fetch(att.fileUrl);
            if (resp.ok && attachFolder) {
              const blob = await resp.blob();
              attachFolder.file(att.fileName, blob);
            }
          }
        } catch {
          // Bỏ qua file đính kèm ngoại tuyến nếu không tải được
        }
      }
    }
  }

  const zipBlob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(zipBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `HoSo_GiaoDich_${tx.code}.zip`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
