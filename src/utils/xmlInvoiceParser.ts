import { DocumentLineItem } from '@/types';
import { generateId } from './format';

export interface ParsedXmlInvoice {
  invoiceSymbol: string;
  invoiceNumber: string;
  issueDate: string;
  sellerName: string;
  sellerTaxCode: string;
  sellerAddress: string;
  buyerName: string;
  buyerTaxCode: string;
  buyerAddress: string;
  paymentMethodText: string;
  items: DocumentLineItem[];
  subtotal: number;
  totalVat: number;
  totalAmount: number;
}

function getTagText(parent: Element | Document, tagNames: string[]): string {
  for (const tag of tagNames) {
    const el = parent.getElementsByTagName(tag)[0];
    if (el && el.textContent) {
      return el.textContent.trim();
    }
  }
  return '';
}

/**
 * Đọc chuẩn XML Hóa đơn điện tử Việt Nam (Quyết định 1450/QĐ-TCT: HDon -> DLHDon -> TTChung & NDHDon)
 */
export function parseVietnameseInvoiceXml(xmlContent: string): ParsedXmlInvoice {
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(xmlContent, 'text/xml');

  const parserError = xmlDoc.getElementsByTagName('parsererror')[0];
  if (parserError) {
    throw new Error('File XML không đúng định dạng chuẩn Hóa đơn điện tử.');
  }

  const ttChung = xmlDoc.getElementsByTagName('TTChung')[0] || xmlDoc;
  const nBan = xmlDoc.getElementsByTagName('NBan')[0] || xmlDoc;
  const nMua = xmlDoc.getElementsByTagName('NMua')[0] || xmlDoc;
  const tToan = xmlDoc.getElementsByTagName('TToan')[0] || xmlDoc;

  const khmshDon = getTagText(ttChung, ['KHMSHDon']);
  const khhDon = getTagText(ttChung, ['KHHDon', 'InvoiceSymbol']);
  const invoiceSymbol = [khmshDon, khhDon].filter(Boolean).join('') || '1C26TAA';
  const invoiceNumber = getTagText(ttChung, ['SHDon', 'InvoiceNumber']) || '0000001';
  const rawDate = getTagText(ttChung, ['NLap', 'IssueDate']) || new Date().toISOString().slice(0, 10);
  const issueDate = rawDate.slice(0, 10);
  const paymentMethodText = getTagText(ttChung, ['HTTToan', 'PaymentMethod']) || 'TM/CK';

  const sellerName = getTagText(nBan, ['Ten', 'SellerLegalName']);
  const sellerTaxCode = getTagText(nBan, ['MST', 'SellerTaxCode']);
  const sellerAddress = getTagText(nBan, ['DChi', 'SellerAddressLine']);

  const buyerName = getTagText(nMua, ['Ten', 'HVTNMHang', 'BuyerLegalName']);
  const buyerTaxCode = getTagText(nMua, ['MST', 'BuyerTaxCode']);
  const buyerAddress = getTagText(nMua, ['DChi', 'BuyerAddressLine']);

  const itemNodes = Array.from(xmlDoc.getElementsByTagName('HHDVu'));
  const items: DocumentLineItem[] = itemNodes.map((node, index) => {
    const code = getTagText(node, ['MHHDVu', 'ProductCode']) || `XML-${index + 1}`;
    const name = getTagText(node, ['THHDVu', 'ItemName']) || `Hàng hóa dòng ${index + 1}`;
    const unit = getTagText(node, ['DVTinh', 'UnitName']) || 'Chiếc';
    const quantity = Number(getTagText(node, ['SLuong', 'Quantity']) || 1);
    const unitPrice = Number(getTagText(node, ['DGia', 'UnitPrice']) || 0);
    const discountAmount = Number(getTagText(node, ['STCKhau', 'DiscountAmount']) || 0);
    const rawVat = getTagText(node, ['TSuat', 'VATRate']).replace('%', '');
    const vatRate = Number.isNaN(Number(rawVat)) ? 10 : Number(rawVat || 10);

    return {
      id: generateId('xmlitem'),
      productCode: code,
      productName: name,
      unit,
      requestedQuantity: quantity,
      quantity,
      unitPrice,
      costPrice: unitPrice,
      discountAmount,
      vatRate,
    };
  });

  const subtotal =
    Number(getTagText(tToan, ['TgTCThue', 'TotalAmountWithoutVAT'])) ||
    items.reduce((s, i) => s + i.quantity * i.unitPrice - (i.discountAmount || 0), 0);
  const totalVat =
    Number(getTagText(tToan, ['TgTThue', 'TotalVATAmount'])) ||
    items.reduce(
      (s, i) =>
        s + Math.round(((i.quantity * i.unitPrice - (i.discountAmount || 0)) * i.vatRate) / 100),
      0
    );
  const totalAmount =
    Number(getTagText(tToan, ['TgTTTBSo', 'TotalAmount'])) || subtotal + totalVat;

  return {
    invoiceSymbol,
    invoiceNumber,
    issueDate,
    sellerName,
    sellerTaxCode,
    sellerAddress,
    buyerName,
    buyerTaxCode,
    buyerAddress,
    paymentMethodText,
    items,
    subtotal,
    totalVat,
    totalAmount,
  };
}

/**
 * Tạo file XML mẫu chuẩn Hóa đơn điện tử (Dữ liệu minh họa) để kiểm thử tính năng Nhập XML
 */
export function generateSampleInvoiceXml(mode: 'inbound' | 'outbound' = 'inbound'): string {
  const isInbound = mode === 'inbound';
  return `<?xml version="1.0" encoding="UTF-8"?>
<!-- DỮ LIỆU MINH HỌA KIỂM THỬ HÓA ĐƠN ĐIỆN TỬ XML - KHÔNG CÓ GIÁ TRỊ PHÁP LÝ -->
<HDon>
  <DLHDon>
    <TTChung>
      <KHMSHDon>1</KHMSHDon>
      <KHHDon>${isInbound ? 'C26TDG' : 'C26TTT'}</KHHDon>
      <SHDon>${isInbound ? '0024589' : '0000125'}</SHDon>
      <NLap>${new Date().toISOString().slice(0, 10)}</NLap>
      <DVTTe>VND</DVTTe>
      <HTTToan>Chuyển khoản</HTTToan>
    </TTChung>
    <NDHDon>
      <NBan>
        <Ten>${
          isInbound
            ? 'CÔNG TY CỔ PHẦN THẾ GIỚI SỐ DIGIWORLD (DỮ LIỆU MINH HỌA)'
            : 'CÔNG TY TNHH TIN HỌC & THIẾT BỊ TUẤN THÀNH'
        }</Ten>
        <MST>${isInbound ? '0302861742' : '0316892451'}</MST>
        <DChi>${
          isInbound
            ? '195-197 Nguyễn Thái Bình, Quận 1, TP. Hồ Chí Minh'
            : '248 Lý Thường Kiệt, Phường 14, Quận 10, TP. Hồ Chí Minh'
        }</DChi>
      </NBan>
      <NMua>
        <Ten>${
          isInbound
            ? 'CÔNG TY TNHH TIN HỌC & THIẾT BỊ TUẤN THÀNH'
            : 'CÔNG TY CỔ PHẦN GIẢI PHÁP SỐ MINH KHANG'
        }</Ten>
        <MST>${isInbound ? '0316892451' : '0315478920'}</MST>
        <DChi>${
          isInbound
            ? '248 Lý Thường Kiệt, Phường 14, Quận 10, TP. Hồ Chí Minh'
            : '86 Nguyễn Đình Chiểu, Quận 3, TP. Hồ Chí Minh'
        }</DChi>
      </NMua>
      <DSHHDVu>
        <HHDVu>
          <STT>1</STT>
          <MHHDVu>SP001</MHHDVu>
          <THHDVu>Laptop Dell Inspiron 15 3520 (Core i5-1235U/16GB/512GB)</THHDVu>
          <DVTinh>Chiếc</DVTinh>
          <SLuong>2</SLuong>
          <DGia>${isInbound ? '12800000' : '15000000'}</DGia>
          <STCKhau>0</STCKhau>
          <ThTien>${isInbound ? '25600000' : '30000000'}</ThTien>
          <TSuat>10%</TSuat>
        </HHDVu>
        <HHDVu>
          <STT>2</STT>
          <MHHDVu>SP006</MHHDVu>
          <THHDVu>Ổ cứng SSD Samsung 980 NVMe M.2 1TB</THHDVu>
          <DVTinh>Chiếc</DVTinh>
          <SLuong>5</SLuong>
          <DGia>${isInbound ? '1420000' : '1800000'}</DGia>
          <STCKhau>0</STCKhau>
          <ThTien>${isInbound ? '7100000' : '9000000'}</ThTien>
          <TSuat>10%</TSuat>
        </HHDVu>
      </DSHHDVu>
      <TToan>
        <TgTCThue>${isInbound ? '32700000' : '39000000'}</TgTCThue>
        <TgTThue>${isInbound ? '3270000' : '3900000'}</TgTThue>
        <TgTTTBSo>${isInbound ? '35970000' : '42900000'}</TgTTTBSo>
      </TToan>
    </NDHDon>
  </DLHDon>
</HDon>`;
}
