import React from 'react';
import { AccountingDocument, CompanySettings, TemplateSettings } from '@/types';
import {
  ADJUSTMENT_SUBTYPE_LABELS,
  DOCUMENT_CIRCULAR_CODES,
  DOCUMENT_TYPE_LABELS,
} from '@/utils/accounting';
import {
  formatDate,
  formatNumber,
  formatVietnameseDateLong,
  numberToVietnameseWords,
} from '@/utils/format';

interface DocumentPreviewProps {
  document: AccountingDocument;
  company: CompanySettings;
  templates: TemplateSettings;
  printableId?: string;
}

export const DocumentPreview: React.FC<DocumentPreviewProps> = ({
  document: doc,
  company,
  templates,
  printableId = 'printable-a4-root',
}) => {
  const circularInfo = DOCUMENT_CIRCULAR_CODES[doc.type];
  const showIllustrativeBanner =
    templates.showSampleWatermark && (doc.isSample || doc.status === 'draft');

  const isInboundInvoice = doc.type === 'vat_invoice_in';
  const sellerName = isInboundInvoice ? doc.partnerName : company.companyName;
  const sellerTax = isInboundInvoice ? doc.partnerTaxCode || '—' : company.taxCode;
  const sellerAddr = isInboundInvoice ? doc.partnerAddress || '—' : company.address;
  const buyerName = isInboundInvoice ? company.companyName : doc.partnerName;
  const buyerTax = isInboundInvoice ? company.taxCode : doc.partnerTaxCode || '—';
  const buyerAddr = isInboundInvoice ? company.address : doc.partnerAddress || '—';

  return (
    <div id={printableId} className="a4-paper select-text">
      {/* Nhãn minh bạch dữ liệu minh họa / bản nháp */}
      {showIllustrativeBanner && (
        <div
          style={{
            border: '1px dashed #94a3b8',
            backgroundColor: '#f8fafc',
            padding: '4px 10px',
            marginBottom: '10px',
            textAlign: 'center',
            fontSize: '11.5px',
            fontStyle: 'italic',
            color: '#475569',
            display: 'none'
          }}
        >
          {doc.isSample
            ? 'BẢN THỂ HIỆN DỮ LIỆU MINH HỌA NGHIỆP VỤ – KHÔNG PHẢI CHỨNG TỪ PHÁP LÝ / KHÔNG TỰ TẠO CHỮ KÝ SỐ & MÃ CQT'
            : 'BẢN NHÁP CHỨNG TỪ NỘI BỘ – VUI LÒNG KIỂM TRA TRƯỚC KHI XÁC NHẬN CHÍNH THỨC'}
        </div>
      )}

      {/* ==================================================================
          1. MẪU HỢP ĐỒNG MUA BÁN HÀNG HÓA (A4)
      ================================================================== */}
      {doc.type === 'sales_contract' && (
        <div>
          <div style={{ textAlign: 'center', marginBottom: '12px' }}>
            <div style={{ fontWeight: 700, fontSize: '13.5px', textTransform: 'uppercase' }}>
              CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
            </div>
            <div style={{ fontWeight: 700, fontSize: '13px', textDecoration: 'underline' }}>
              Độc lập - Tự do - Hạnh phúc
            </div>
            <div style={{ marginTop: '12px', fontSize: '18px', fontWeight: 700 }}>
              HỢP ĐỒNG MUA BÁN HÀNG HÓA
            </div>
            <div style={{ fontStyle: 'italic', fontSize: '13px' }}>
              Số: <strong>{doc.code}</strong>
              {doc.transactionCode ? ` (Theo giao dịch: ${doc.transactionCode})` : ''}
            </div>
          </div>

          <p style={{ margin: '6px 0', fontStyle: 'italic' }}>
            - Căn cứ Bộ luật Dân sự và Luật Thương mại hiện hành của nước CHXHCN Việt Nam;
            <br />- Căn cứ nhu cầu và khả năng cung ứng thiết bị tin học của hai bên.
          </p>
          <p style={{ margin: '6px 0' }}>
            Hôm nay, {formatVietnameseDateLong(doc.date).toLowerCase()}, tại{' '}
            {doc.metadata.contractPlace || 'TP. Hồ Chí Minh'}, chúng tôi gồm có:
          </p>

          <div style={{ marginBottom: '8px' }}>
            <div style={{ fontWeight: 700 }}>BÊN BÁN (BÊN A): {company.companyName}</div>
            <div>Địa chỉ: {company.address}</div>
            <div>
              Mã số thuế: <strong>{company.taxCode}</strong> &nbsp;|&nbsp; Điện thoại: {company.phone}
            </div>
            <div>
              Tài khoản ngân hàng: {company.bankAccountNumber} – {company.bankName}
            </div>
            <div>
              Đại diện bởi: <strong>{company.representative}</strong> &nbsp;|&nbsp; Chức vụ:{' '}
              {company.representativeTitle}
            </div>
          </div>

          <div style={{ marginBottom: '10px' }}>
            <div style={{ fontWeight: 700 }}>BÊN MUA (BÊN B): {doc.partnerName}</div>
            <div>Địa chỉ: {doc.partnerAddress || '—'}</div>
            <div>
              Mã số thuế: <strong>{doc.partnerTaxCode || '—'}</strong> &nbsp;|&nbsp; Điện thoại:{' '}
              {doc.partnerPhone || '—'}
            </div>
            <div>
              Đại diện liên hệ: <strong>{doc.metadata.payerOrReceiverName || doc.partnerName}</strong>
            </div>
          </div>

          <div style={{ fontWeight: 700, marginTop: '8px' }}>
            ĐIỀU 1: DANH MỤC HÀNG HÓA VÀ GIÁ TRỊ HỢP ĐỒNG
          </div>
          <table className="a4-table">
            <thead>
              <tr>
                <th style={{ width: '36px' }}>STT</th>
                <th style={{ width: '74px' }}>Mã SP</th>
                <th>Tên hàng hóa, quy cách</th>
                <th style={{ width: '52px' }}>ĐVT</th>
                <th style={{ width: '48px' }}>SL</th>
                <th style={{ width: '92px' }}>Đơn giá</th>
                <th style={{ width: '52px' }}>VAT</th>
                <th style={{ width: '104px' }}>Thành tiền</th>
              </tr>
            </thead>
            <tbody>
              {doc.items.map((item, idx) => {
                const lineNet = item.quantity * item.unitPrice - (item.discountAmount || 0);
                return (
                  <tr key={item.id}>
                    <td style={{ textAlign: 'center' }}>{idx + 1}</td>
                    <td style={{ textAlign: 'center' }}>{item.productCode}</td>
                    <td>
                      <div>{item.productName}</div>
                      {item.warrantyMonths ? (
                        <div style={{ fontSize: '11px', fontStyle: 'italic' }}>
                          Bảo hành: {item.warrantyMonths} tháng
                        </div>
                      ) : null}
                    </td>
                    <td style={{ textAlign: 'center' }}>{item.unit}</td>
                    <td style={{ textAlign: 'right' }}>{item.quantity}</td>
                    <td style={{ textAlign: 'right' }}>{formatNumber(item.unitPrice)}</td>
                    <td style={{ textAlign: 'center' }}>{item.vatRate}%</td>
                    <td style={{ textAlign: 'right', fontWeight: 600 }}>{formatNumber(lineNet)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <div style={{ width: '58%', marginLeft: 'auto', fontSize: '12.5px', marginBottom: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0' }}>
              <span>Cộng tiền hàng:</span>
              <strong>{formatNumber(doc.subtotal)} VNĐ</strong>
            </div>
            {doc.totalDiscount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0' }}>
                <span>Chiết khấu thương mại:</span>
                <strong>- {formatNumber(doc.totalDiscount)} VNĐ</strong>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0' }}>
              <span>Tiền thuế GTGT:</span>
              <strong>{formatNumber(doc.totalVat)} VNĐ</strong>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '4px 0',
                borderTop: '1px solid #1e293b',
                fontSize: '13.5px',
              }}
            >
              <strong>TỔNG GIÁ TRỊ HỢP ĐỒNG:</strong>
              <strong>{formatNumber(doc.totalAmount)} VNĐ</strong>
            </div>
          </div>
          <div style={{ marginBottom: '8px' }}>
            <em>Số tiền bằng chữ: </em>
            <strong>{doc.amountInWords || numberToVietnameseWords(doc.totalAmount)}</strong>
          </div>

          <div style={{ fontWeight: 700, marginTop: '6px' }}>
            ĐIỀU 2: PHƯƠNG THỨC THANH TOÁN &amp; GIAO HÀNG
          </div>
          <div style={{ whiteSpace: 'pre-line', marginBottom: '6px' }}>
            - Thanh toán: {doc.metadata.paymentTerms || templates.defaultPaymentTerms}
            {'\n'}- Giao hàng: {doc.metadata.deliveryTerms || 'Giao tại địa chỉ Bên mua.'}
          </div>

          <div style={{ fontWeight: 700 }}>ĐIỀU 3: CHÍNH SÁCH BẢO HÀNH &amp; CAM KẾT CHUNG</div>
          <div style={{ whiteSpace: 'pre-line', marginBottom: '14px' }}>
            - Bảo hành: {doc.metadata.warrantyTerms || templates.defaultWarrantyPolicy}
            {'\n'}
            {doc.metadata.rightsAndObligations || templates.defaultContractTerms}
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              textAlign: 'center',
              marginTop: '18px',
            }}
          >
            <div>
              <div style={{ fontWeight: 700 }}>ĐẠI DIỆN BÊN B (BÊN MUA)</div>
              <div style={{ fontStyle: 'italic', fontSize: '12px' }}>(Ký, ghi rõ họ tên, đóng dấu)</div>
              <div style={{ height: '78px' }} />
              <div style={{ fontWeight: 600 }}>{doc.metadata.payerOrReceiverName || ''}</div>
            </div>
            <div>
              <div style={{ fontWeight: 700 }}>ĐẠI DIỆN BÊN A (BÊN BÁN)</div>
              <div style={{ fontStyle: 'italic', fontSize: '12px' }}>(Ký, ghi rõ họ tên, đóng dấu)</div>
              <div style={{ height: '78px' }} />
              <div style={{ fontWeight: 600 }}>{company.representative}</div>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================
          2. MẪU HÓA ĐƠN GIÁ TRỊ GIA TĂNG (ĐẦU RA & ĐẦU VÀO)
      ================================================================== */}
      {(doc.type === 'vat_invoice_out' || doc.type === 'vat_invoice_in') && (
        <div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              borderBottom: '2px solid #1e293b',
              paddingBottom: '10px',
              marginBottom: '10px',
            }}
          >
            <div style={{ width: '68%' }}>
              <div style={{ fontWeight: 700, fontSize: '14px', textTransform: 'uppercase' }}>
                {sellerName}
              </div>
              <div>
                Mã số thuế: <strong>{sellerTax}</strong>
              </div>
              <div>Địa chỉ: {sellerAddr}</div>
              {!isInboundInvoice && (
                <>
                  <div>Điện thoại: {company.phone}</div>
                  <div>
                    Số tài khoản: {company.bankAccountNumber} – {company.bankName}
                  </div>
                </>
              )}
            </div>
            <div style={{ width: '30%', textAlign: 'right', fontSize: '12px' }}>
              <div>Mẫu số: {circularInfo.formCode}</div>
              <div>
                Ký hiệu: <strong>{doc.metadata.invoiceSymbol || '1C26TTT'}</strong>
              </div>
              <div>
                Số: <strong style={{ color: '#dc2626', fontSize: '15px' }}>{doc.metadata.invoiceNumber || doc.code}</strong>
              </div>
            </div>
          </div>

          <div style={{ textAlign: 'center', margin: '10px 0 12px' }}>
            <div style={{ fontSize: '19px', fontWeight: 700 }}>
              HÓA ĐƠN GIÁ TRỊ GIA TĂNG
            </div>
            <div style={{ fontSize: '12px', fontStyle: 'italic' }}>
              ({doc.status === 'draft' ? 'Bản nháp đối chiếu trước phát hành' : 'Bản thể hiện của hóa đơn điện tử'})
            </div>
            <div style={{ marginTop: '4px', fontStyle: 'italic' }}>
              {formatVietnameseDateLong(doc.date)}
            </div>
            <div style={{ fontSize: '11.5px', color: '#475569' }}>
              Mã của Cơ quan thuế: [Để trống – chỉ cấp khi ký số phát hành qua tổ chức TVAN]
            </div>
          </div>

          <div style={{ marginBottom: '10px', lineHeight: '1.6' }}>
            <div>
              Đơn vị mua hàng: <strong>{buyerName}</strong>
            </div>
            <div>
              Mã số thuế: <strong>{buyerTax}</strong>
            </div>
            <div>Địa chỉ: {buyerAddr}</div>
            <div>
              Hình thức thanh toán: <strong>{doc.metadata.paymentMethodText || 'TM/CK'}</strong>
              &nbsp;&nbsp;|&nbsp;&nbsp; Đồng tiền thanh toán: <strong>VNĐ</strong>
              {doc.transactionCode ? (
                <>
                  &nbsp;&nbsp;|&nbsp;&nbsp; Giao dịch gốc: <strong>{doc.transactionCode}</strong>
                </>
              ) : null}
            </div>
          </div>

          <table className="a4-table">
            <thead>
              <tr>
                <th style={{ width: '36px' }}>STT</th>
                <th>Tên hàng hóa, dịch vụ</th>
                <th style={{ width: '54px' }}>ĐVT</th>
                <th style={{ width: '54px' }}>Số lượng</th>
                <th style={{ width: '94px' }}>Đơn giá</th>
                <th style={{ width: '80px' }}>Chiết khấu</th>
                <th style={{ width: '102px' }}>Thành tiền chưa thuế</th>
                <th style={{ width: '54px' }}>Thuế suất</th>
              </tr>
            </thead>
            <tbody>
              {doc.items.map((item, idx) => {
                const beforeTax = item.quantity * item.unitPrice - (item.discountAmount || 0);
                return (
                  <tr key={item.id}>
                    <td style={{ textAlign: 'center' }}>{idx + 1}</td>
                    <td>
                      {item.productName}
                      {item.serialNumber ? (
                        <div style={{ fontSize: '11px', fontStyle: 'italic' }}>
                          S/N: {item.serialNumber}
                        </div>
                      ) : null}
                    </td>
                    <td style={{ textAlign: 'center' }}>{item.unit}</td>
                    <td style={{ textAlign: 'right' }}>{item.quantity}</td>
                    <td style={{ textAlign: 'right' }}>{formatNumber(item.unitPrice)}</td>
                    <td style={{ textAlign: 'right' }}>{formatNumber(item.discountAmount || 0)}</td>
                    <td style={{ textAlign: 'right', fontWeight: 600 }}>{formatNumber(beforeTax)}</td>
                    <td style={{ textAlign: 'center' }}>{item.vatRate}%</td>
                  </tr>
                );
              })}
              <tr>
                <td colSpan={6} style={{ textAlign: 'right' }}>
                  Cộng tiền hàng (đã trừ chiết khấu):
                </td>
                <td colSpan={2} style={{ textAlign: 'right', fontWeight: 700 }}>
                  {formatNumber(doc.amountBeforeTax)}
                </td>
              </tr>
              <tr>
                <td colSpan={6} style={{ textAlign: 'right' }}>
                  Tiền thuế GTGT:
                </td>
                <td colSpan={2} style={{ textAlign: 'right', fontWeight: 700 }}>
                  {formatNumber(doc.totalVat)}
                </td>
              </tr>
              <tr>
                <td colSpan={6} style={{ textAlign: 'right', fontWeight: 700 }}>
                  Tổng cộng tiền thanh toán:
                </td>
                <td colSpan={2} style={{ textAlign: 'right', fontWeight: 700, fontSize: '14px' }}>
                  {formatNumber(doc.totalAmount)} VNĐ
                </td>
              </tr>
            </tbody>
          </table>

          <div style={{ margin: '8px 0 18px' }}>
            Số tiền viết bằng chữ:{' '}
            <strong>{doc.amountInWords || numberToVietnameseWords(doc.totalAmount)}</strong>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              textAlign: 'center',
              marginTop: '20px',
            }}
          >
            <div>
              <div style={{ fontWeight: 700 }}>NGƯỜI MUA HÀNG</div>
              <div style={{ fontStyle: 'italic', fontSize: '12px' }}>(Ký, ghi rõ họ tên)</div>
              <div style={{ height: '80px' }} />
            </div>
            <div>
              <div style={{ fontWeight: 700 }}>NGƯỜI BÁN HÀNG</div>
              <div style={{ fontStyle: 'italic', fontSize: '12px' }}>
                (Ký, đóng dấu, ghi rõ họ tên)
              </div>
              <div style={{ height: '80px' }} />
              {!isInboundInvoice && <div style={{ fontWeight: 600 }}>{company.representative}</div>}
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================
          3. MẪU PHIẾU THU (01-TT) & PHIẾU CHI (02-TT) - THÔNG TƯ 99/2025/TT-BTC
      ================================================================== */}
      {(doc.type === 'cash_receipt' || doc.type === 'cash_payment') && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
            <div style={{ width: '58%' }}>
              <div style={{ fontWeight: 700, textTransform: 'uppercase' }}>{company.companyName}</div>
              <div style={{ fontSize: '12px' }}>Địa chỉ: {company.address}</div>
              <div style={{ fontSize: '12px' }}>MST: {company.taxCode}</div>
            </div>
            <div style={{ width: '40%', textAlign: 'center', fontSize: '12px' }}>
              <div style={{ fontWeight: 700 }}>{circularInfo.formCode}</div>
              <div style={{ fontStyle: 'italic' }}>({templates.circularReference})</div>
              <div style={{ marginTop: '4px', textAlign: 'right' }}>
                <div>Số phiếu: <strong>{doc.code}</strong></div>
                <div>Nợ TK: <strong>{doc.metadata.debitAccount || (doc.type === 'cash_receipt' ? '1111' : '331')}</strong></div>
                <div>Có TK: <strong>{doc.metadata.creditAccount || (doc.type === 'cash_receipt' ? '131' : '1111')}</strong></div>
              </div>
            </div>
          </div>

          <div style={{ textAlign: 'center', margin: '12px 0 16px' }}>
            <div style={{ fontSize: '20px', fontWeight: 700 }}>
              {doc.type === 'cash_receipt' ? 'PHIẾU THU' : 'PHIẾU CHI'}
            </div>
            <div style={{ fontStyle: 'italic' }}>{formatVietnameseDateLong(doc.date)}</div>
          </div>

          <div style={{ lineHeight: '1.85', fontSize: '13.5px', marginBottom: '16px' }}>
            <div>
              {doc.type === 'cash_receipt' ? 'Họ và tên người nộp tiền: ' : 'Họ và tên người nhận tiền: '}
              <strong>{doc.metadata.payerOrReceiverName || doc.partnerName}</strong>
            </div>
            <div>Đơn vị / Đối tác: {doc.partnerName}</div>
            <div>Địa chỉ: {doc.partnerAddress || '—'}</div>
            <div>
              {doc.type === 'cash_receipt' ? 'Lý do nộp: ' : 'Lý do chi: '}
              <strong>
                {doc.metadata.reason ||
                  `${doc.type === 'cash_receipt' ? 'Thu tiền' : 'Chi tiền'} theo giao dịch ${doc.transactionCode || ''}`}
              </strong>
            </div>
            <div>
              Số tiền: <strong style={{ fontSize: '15px' }}>{formatNumber(doc.totalAmount)} VNĐ</strong>
            </div>
            <div>
              Viết bằng chữ:{' '}
              <strong>{doc.amountInWords || numberToVietnameseWords(doc.totalAmount)}</strong>
            </div>
            <div>
              Kèm theo: {doc.metadata.attachedDocsCount || '01 chứng từ gốc'}
              {doc.transactionCode ? ` (Tham chiếu giao dịch: ${doc.transactionCode})` : ''}
            </div>
          </div>

          <div style={{ textAlign: 'right', fontStyle: 'italic', marginBottom: '8px' }}>
            {formatVietnameseDateLong(doc.date)}
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(5, 1fr)',
              textAlign: 'center',
              gap: '6px',
              fontSize: '12px',
            }}
          >
            <div>
              <div style={{ fontWeight: 700 }}>Giám đốc</div>
              <div style={{ fontStyle: 'italic' }}>(Ký, họ tên, đóng dấu)</div>
              <div style={{ height: '72px' }} />
              <div>{company.representative}</div>
            </div>
            <div>
              <div style={{ fontWeight: 700 }}>Kế toán trưởng</div>
              <div style={{ fontStyle: 'italic' }}>(Ký, họ tên)</div>
              <div style={{ height: '72px' }} />
              <div>{company.chiefAccountant}</div>
            </div>
            <div>
              <div style={{ fontWeight: 700 }}>
                {doc.type === 'cash_receipt' ? 'Người nộp tiền' : 'Người nhận tiền'}
              </div>
              <div style={{ fontStyle: 'italic' }}>(Ký, họ tên)</div>
              <div style={{ height: '72px' }} />
              <div>{doc.metadata.payerOrReceiverName || ''}</div>
            </div>
            <div>
              <div style={{ fontWeight: 700 }}>Người lập phiếu</div>
              <div style={{ fontStyle: 'italic' }}>(Ký, họ tên)</div>
              <div style={{ height: '72px' }} />
            </div>
            <div>
              <div style={{ fontWeight: 700 }}>Thủ quỹ</div>
              <div style={{ fontStyle: 'italic' }}>(Ký, họ tên)</div>
              <div style={{ height: '72px' }} />
              <div>{company.cashier}</div>
            </div>
          </div>

          <div style={{ marginTop: '18px', borderTop: '1px dotted #64748b', paddingTop: '8px' }}>
            Đã {doc.type === 'cash_receipt' ? 'nhận' : 'chi'} đủ số tiền (viết bằng chữ):{' '}
            <em>{doc.amountInWords || numberToVietnameseWords(doc.totalAmount)}</em>
          </div>
        </div>
      )}

      {/* ==================================================================
          4. MẪU GIẤY BÁO CÓ & GIẤY BÁO NỢ (ĐỐI CHIẾU NGÂN HÀNG)
      ================================================================== */}
      {(doc.type === 'bank_credit_note' || doc.type === 'bank_debit_note') && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
            <div>
              <div style={{ fontWeight: 700, textTransform: 'uppercase' }}>{company.companyName}</div>
              <div>MST: {company.taxCode}</div>
              <div>Địa chỉ: {company.address}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontWeight: 700 }}>Số chứng từ: {doc.code}</div>
              <div>Ngày hạch toán: {formatDate(doc.date)}</div>
              <div>
                Hình thức:{' '}
                <em>
                  {doc.attachments.length > 0
                    ? 'Đã đính kèm chứng từ ngân hàng'
                    : 'Bản ghi đối chiếu nội bộ'}
                </em>
              </div>
            </div>
          </div>

          <div style={{ textAlign: 'center', margin: '14px 0' }}>
            <div style={{ fontSize: '19px', fontWeight: 700 }}>
              {doc.type === 'bank_credit_note'
                ? 'PHIẾU HẠCH TOÁN GIẤY BÁO CÓ NGÂN HÀNG'
                : 'PHIẾU HẠCH TOÁN GIẤY BÁO NỢ / ỦY NHIỆM CHI'}
            </div>
            <div style={{ fontStyle: 'italic' }}>
              (Bản lưu đối chiếu tiền gửi ngân hàng – Không thay thế sao kê có dấu của Ngân hàng)
            </div>
          </div>

          <table className="a4-table">
            <tbody>
              <tr>
                <td style={{ width: '34%', fontWeight: 700 }}>Ngân hàng giao dịch của DN</td>
                <td>{doc.metadata.bankName || company.bankName}</td>
              </tr>
              <tr>
                <td style={{ fontWeight: 700 }}>Số tài khoản doanh nghiệp</td>
                <td>{doc.metadata.bankAccountNumber || company.bankAccountNumber}</td>
              </tr>
              <tr>
                <td style={{ fontWeight: 700 }}>Mã giao dịch tham chiếu NH</td>
                <td>{doc.metadata.bankRefCode || '—'}</td>
              </tr>
              <tr>
                <td style={{ fontWeight: 700 }}>
                  {doc.type === 'bank_credit_note' ? 'Đơn vị / Người chuyển tiền' : 'Đơn vị thụ hưởng'}
                </td>
                <td>
                  <strong>{doc.metadata.payerOrReceiverName || doc.partnerName}</strong>
                  {doc.metadata.counterpartyBankAccount
                    ? ` (STK: ${doc.metadata.counterpartyBankAccount} - ${doc.metadata.counterpartyBankName || ''})`
                    : ''}
                </td>
              </tr>
              <tr>
                <td style={{ fontWeight: 700 }}>Nội dung chuyển tiền</td>
                <td>{doc.metadata.transferDescription || doc.notes || '—'}</td>
              </tr>
              <tr>
                <td style={{ fontWeight: 700 }}>Định khoản đối ứng</td>
                <td>
                  Nợ TK {doc.metadata.debitAccount || (doc.type === 'bank_credit_note' ? '1121' : '331')}{' '}
                  / Có TK {doc.metadata.creditAccount || (doc.type === 'bank_credit_note' ? '131' : '1121')}
                </td>
              </tr>
              <tr>
                <td style={{ fontWeight: 700 }}>Số tiền giao dịch</td>
                <td style={{ fontSize: '15px', fontWeight: 700 }}>
                  {formatNumber(doc.totalAmount)} VNĐ
                </td>
              </tr>
              <tr>
                <td style={{ fontWeight: 700 }}>Số tiền bằng chữ</td>
                <td>
                  <em>{doc.amountInWords || numberToVietnameseWords(doc.totalAmount)}</em>
                </td>
              </tr>
            </tbody>
          </table>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr 1fr',
              textAlign: 'center',
              marginTop: '24px',
            }}
          >
            <div>
              <div style={{ fontWeight: 700 }}>Người lập biểu</div>
              <div style={{ fontStyle: 'italic', fontSize: '12px' }}>(Ký, họ tên)</div>
              <div style={{ height: '72px' }} />
            </div>
            <div>
              <div style={{ fontWeight: 700 }}>Kế toán trưởng</div>
              <div style={{ fontStyle: 'italic', fontSize: '12px' }}>(Ký, họ tên)</div>
              <div style={{ height: '72px' }} />
              <div>{company.chiefAccountant}</div>
            </div>
            <div>
              <div style={{ fontWeight: 700 }}>Giám đốc</div>
              <div style={{ fontStyle: 'italic', fontSize: '12px' }}>(Ký, họ tên)</div>
              <div style={{ height: '72px' }} />
              <div>{company.representative}</div>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================
          5. MẪU PHIẾU XUẤT KHO (02-VT) & PHIẾU NHẬP KHO (01-VT) - TT 99/2025
      ================================================================== */}
      {(doc.type === 'inventory_export' || doc.type === 'inventory_import') && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
            <div style={{ width: '58%' }}>
              <div style={{ fontWeight: 700, textTransform: 'uppercase' }}>{company.companyName}</div>
              <div style={{ fontSize: '12px' }}>Địa chỉ: {company.address}</div>
              <div style={{ fontSize: '12px' }}>MST: {company.taxCode}</div>
            </div>
            <div style={{ width: '40%', textAlign: 'center', fontSize: '12px' }}>
              <div style={{ fontWeight: 700 }}>{circularInfo.formCode}</div>
              <div style={{ fontStyle: 'italic' }}>({templates.circularReference})</div>
              <div style={{ marginTop: '4px', textAlign: 'right' }}>
                Số phiếu: <strong>{doc.code}</strong>
              </div>
            </div>
          </div>

          <div style={{ textAlign: 'center', margin: '10px 0 14px' }}>
            <div style={{ fontSize: '19px', fontWeight: 700 }}>
              {doc.type === 'inventory_export' ? 'PHIẾU XUẤT KHO' : 'PHIẾU NHẬP KHO'}
            </div>
            <div style={{ fontStyle: 'italic' }}>{formatVietnameseDateLong(doc.date)}</div>
          </div>

          <div style={{ lineHeight: '1.65', marginBottom: '10px' }}>
            <div>
              {doc.type === 'inventory_export'
                ? 'Họ và tên người nhận hàng: '
                : 'Họ và tên người giao hàng: '}
              <strong>{doc.metadata.payerOrReceiverName || doc.partnerName}</strong> ({doc.partnerName})
            </div>
            <div>
              {doc.type === 'inventory_export' ? 'Lý do xuất kho: ' : 'Nội dung nhập kho: '}
              {doc.metadata.exportImportReason ||
                `Theo giao dịch ${doc.transactionCode || doc.code}`}
            </div>
            <div>
              {doc.type === 'inventory_export' ? 'Xuất tại kho: ' : 'Nhập tại kho: '}
              <strong>{doc.metadata.warehouseName || company.defaultWarehouse}</strong>
            </div>
          </div>

          <table className="a4-table">
            <thead>
              <tr>
                <th rowSpan={2} style={{ width: '36px' }}>STT</th>
                <th rowSpan={2}>Tên, nhãn hiệu, quy cách, phẩm chất vật tư, hàng hóa</th>
                <th rowSpan={2} style={{ width: '68px' }}>Mã số</th>
                <th rowSpan={2} style={{ width: '50px' }}>ĐVT</th>
                <th colSpan={2}>Số lượng</th>
                <th rowSpan={2} style={{ width: '92px' }}>
                  {doc.type === 'inventory_export' ? 'Đơn giá vốn' : 'Đơn giá nhập'}
                </th>
                <th rowSpan={2} style={{ width: '104px' }}>Thành tiền</th>
              </tr>
              <tr>
                <th style={{ width: '58px' }}>
                  {doc.type === 'inventory_export' ? 'Yêu cầu' : 'Theo CT'}
                </th>
                <th style={{ width: '58px' }}>
                  {doc.type === 'inventory_export' ? 'Thực xuất' : 'Thực nhập'}
                </th>
              </tr>
            </thead>
            <tbody>
              {doc.items.map((item, idx) => {
                const unitCost = Number(item.costPrice ?? item.unitPrice ?? 0);
                const lineAmt = item.quantity * unitCost;
                return (
                  <tr key={item.id}>
                    <td style={{ textAlign: 'center' }}>{idx + 1}</td>
                    <td>{item.productName}</td>
                    <td style={{ textAlign: 'center' }}>{item.productCode}</td>
                    <td style={{ textAlign: 'center' }}>{item.unit}</td>
                    <td style={{ textAlign: 'right' }}>
                      {item.requestedQuantity ?? item.quantity}
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: 600 }}>{item.quantity}</td>
                    <td style={{ textAlign: 'right' }}>{formatNumber(unitCost)}</td>
                    <td style={{ textAlign: 'right', fontWeight: 600 }}>{formatNumber(lineAmt)}</td>
                  </tr>
                );
              })}
              <tr>
                <td colSpan={7} style={{ textAlign: 'right', fontWeight: 700 }}>
                  Cộng thành tiền:
                </td>
                <td style={{ textAlign: 'right', fontWeight: 700 }}>
                  {formatNumber(doc.totalAmount)}
                </td>
              </tr>
            </tbody>
          </table>

          <div style={{ margin: '8px 0 16px' }}>
            Tổng số tiền (viết bằng chữ):{' '}
            <strong>{doc.amountInWords || numberToVietnameseWords(doc.totalAmount)}</strong>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns:
                doc.type === 'inventory_export' ? 'repeat(5, 1fr)' : 'repeat(4, 1fr)',
              textAlign: 'center',
              gap: '6px',
              fontSize: '12px',
            }}
          >
            <div>
              <div style={{ fontWeight: 700 }}>Người lập phiếu</div>
              <div style={{ fontStyle: 'italic' }}>(Ký, họ tên)</div>
              <div style={{ height: '72px' }} />
            </div>
            <div>
              <div style={{ fontWeight: 700 }}>
                {doc.type === 'inventory_export' ? 'Người nhận hàng' : 'Người giao hàng'}
              </div>
              <div style={{ fontStyle: 'italic' }}>(Ký, họ tên)</div>
              <div style={{ height: '72px' }} />
            </div>
            <div>
              <div style={{ fontWeight: 700 }}>Thủ kho</div>
              <div style={{ fontStyle: 'italic' }}>(Ký, họ tên)</div>
              <div style={{ height: '72px' }} />
              <div>{company.storekeeper}</div>
            </div>
            <div>
              <div style={{ fontWeight: 700 }}>Kế toán trưởng</div>
              <div style={{ fontStyle: 'italic' }}>(Ký, họ tên)</div>
              <div style={{ height: '72px' }} />
              <div>{company.chiefAccountant}</div>
            </div>
            {doc.type === 'inventory_export' && (
              <div>
                <div style={{ fontWeight: 700 }}>Giám đốc</div>
                <div style={{ fontStyle: 'italic' }}>(Ký, họ tên)</div>
                <div style={{ height: '72px' }} />
                <div>{company.representative}</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================================================================
          6. MẪU BIÊN BẢN GIAO NHẬN HÀNG HÓA
      ================================================================== */}
      {doc.type === 'delivery_note' && (
        <div>
          <div style={{ textAlign: 'center', marginBottom: '12px' }}>
            <div style={{ fontWeight: 700 }}>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
            <div style={{ fontWeight: 700, textDecoration: 'underline' }}>
              Độc lập - Tự do - Hạnh phúc
            </div>
            <div style={{ marginTop: '10px', fontSize: '18px', fontWeight: 700 }}>
              BIÊN BẢN GIAO NHẬN HÀNG HÓA KIÊM BẢO HÀNH
            </div>
            <div style={{ fontStyle: 'italic' }}>
              Số: <strong>{doc.code}</strong> — {formatVietnameseDateLong(doc.date)}
            </div>
          </div>

          <div style={{ marginBottom: '8px' }}>
            <strong>BÊN GIAO (BÊN BÁN): {company.companyName}</strong>
            <div>Địa chỉ: {company.address} &nbsp;|&nbsp; ĐT: {company.phone}</div>
            <div>Người trực tiếp giao hàng: {doc.metadata.delivererName || company.storekeeper}</div>
          </div>

          <div style={{ marginBottom: '10px' }}>
            <strong>BÊN NHẬN (BÊN MUA): {doc.partnerName}</strong>
            <div>Địa điểm giao hàng: {doc.metadata.deliveryLocation || doc.partnerAddress || '—'}</div>
            <div>Người nhận hàng: {doc.metadata.receiverName || doc.partnerName}</div>
          </div>

          <table className="a4-table">
            <thead>
              <tr>
                <th style={{ width: '34px' }}>STT</th>
                <th style={{ width: '68px' }}>Mã SP</th>
                <th>Tên hàng hóa &amp; Serial Number</th>
                <th style={{ width: '48px' }}>ĐVT</th>
                <th style={{ width: '58px' }}>SL thực nhận</th>
                <th style={{ width: '68px' }}>Bảo hành</th>
                <th style={{ width: '130px' }}>Tình trạng hàng hóa</th>
              </tr>
            </thead>
            <tbody>
              {doc.items.map((item, idx) => (
                <tr key={item.id}>
                  <td style={{ textAlign: 'center' }}>{idx + 1}</td>
                  <td style={{ textAlign: 'center' }}>{item.productCode}</td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{item.productName}</div>
                    {item.serialNumber && (
                      <div style={{ fontSize: '11.5px' }}>Serial: {item.serialNumber}</div>
                    )}
                  </td>
                  <td style={{ textAlign: 'center' }}>{item.unit}</td>
                  <td style={{ textAlign: 'center', fontWeight: 700 }}>{item.quantity}</td>
                  <td style={{ textAlign: 'center' }}>
                    {item.warrantyMonths ? `${item.warrantyMonths} tháng` : '12 tháng'}
                  </td>
                  <td>{item.condition || 'Mới 100%, nguyên tem'}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <p style={{ margin: '8px 0 16px' }}>
            Ghi chú kiểm nhận: {doc.metadata.overallCondition || 'Hai bên đã kiểm tra đúng chủng loại, đủ số lượng, thiết bị hoạt động bình thường.'}
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              textAlign: 'center',
              marginTop: '20px',
            }}
          >
            <div>
              <div style={{ fontWeight: 700 }}>ĐẠI DIỆN BÊN GIAO HÀNG</div>
              <div style={{ fontStyle: 'italic', fontSize: '12px' }}>(Ký, ghi rõ họ tên)</div>
              <div style={{ height: '76px' }} />
              <div>{doc.metadata.delivererName || company.storekeeper}</div>
            </div>
            <div>
              <div style={{ fontWeight: 700 }}>ĐẠI DIỆN BÊN NHẬN HÀNG</div>
              <div style={{ fontStyle: 'italic', fontSize: '12px' }}>(Ký, ghi rõ họ tên)</div>
              <div style={{ height: '76px' }} />
              <div>{doc.metadata.receiverName || ''}</div>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================
          7. MẪU CHỨNG TỪ CHIẾT KHẤU, GIẢM GIÁ & HÀNG BÁN BỊ TRẢ LẠI
      ================================================================== */}
      {(doc.type === 'discount_doc' || doc.type === 'sales_return') && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
            <div>
              <div style={{ fontWeight: 700, textTransform: 'uppercase' }}>{company.companyName}</div>
              <div>MST: {company.taxCode}</div>
              <div>Địa chỉ: {company.address}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontWeight: 700 }}>Số chứng từ: {doc.code}</div>
              <div>Ngày lập: {formatDate(doc.date)}</div>
              {doc.transactionCode && <div>Giao dịch gốc: {doc.transactionCode}</div>}
              {doc.linkedInvoiceNumber && <div>Hóa đơn liên kết: {doc.linkedInvoiceNumber}</div>}
            </div>
          </div>

          <div style={{ textAlign: 'center', margin: '12px 0' }}>
            <div style={{ fontSize: '18px', fontWeight: 700, textTransform: 'uppercase' }}>
              {doc.type === 'sales_return'
                ? 'BIÊN BẢN & CHỨNG TỪ NHẬN LẠI HÀNG BÁN BỊ TRẢ LẠI'
                : `BIÊN BẢN XÁC NHẬN ${ADJUSTMENT_SUBTYPE_LABELS[doc.metadata.adjustmentSubtype || 'trade_discount'] ||
                DOCUMENT_TYPE_LABELS[doc.type]
                }`}
            </div>
            <div style={{ fontStyle: 'italic' }}>{formatVietnameseDateLong(doc.date)}</div>
          </div>

          <div style={{ marginBottom: '10px', lineHeight: '1.65' }}>
            <div>
              Khách hàng / Đối tác: <strong>{doc.partnerName}</strong> (MST:{' '}
              {doc.partnerTaxCode || '—'})
            </div>
            <div>Địa chỉ: {doc.partnerAddress || '—'}</div>
            <div>
              Lý do phát sinh:{' '}
              <strong>{doc.metadata.adjustmentReason || doc.notes || 'Theo thỏa thuận hai bên'}</strong>
            </div>
          </div>

          <table className="a4-table">
            <thead>
              <tr>
                <th style={{ width: '36px' }}>STT</th>
                <th style={{ width: '72px' }}>Mã SP</th>
                <th>Nội dung mặt hàng điều chỉnh / trả lại</th>
                <th style={{ width: '52px' }}>ĐVT</th>
                <th style={{ width: '54px' }}>SL</th>
                <th style={{ width: '96px' }}>Đơn giá</th>
                <th style={{ width: '52px' }}>VAT</th>
                <th style={{ width: '104px' }}>Thành tiền</th>
              </tr>
            </thead>
            <tbody>
              {doc.items.map((item, idx) => (
                <tr key={item.id}>
                  <td style={{ textAlign: 'center' }}>{idx + 1}</td>
                  <td style={{ textAlign: 'center' }}>{item.productCode}</td>
                  <td>{item.productName}</td>
                  <td style={{ textAlign: 'center' }}>{item.unit}</td>
                  <td style={{ textAlign: 'right' }}>{item.quantity}</td>
                  <td style={{ textAlign: 'right' }}>{formatNumber(item.unitPrice)}</td>
                  <td style={{ textAlign: 'center' }}>{item.vatRate}%</td>
                  <td style={{ textAlign: 'right', fontWeight: 600 }}>
                    {formatNumber(item.quantity * item.unitPrice)}
                  </td>
                </tr>
              ))}
              <tr>
                <td colSpan={7} style={{ textAlign: 'right' }}>
                  Giá trị trước thuế:
                </td>
                <td style={{ textAlign: 'right', fontWeight: 600 }}>
                  {formatNumber(doc.amountBeforeTax)}
                </td>
              </tr>
              <tr>
                <td colSpan={7} style={{ textAlign: 'right' }}>
                  Thuế GTGT tương ứng:
                </td>
                <td style={{ textAlign: 'right', fontWeight: 600 }}>
                  {formatNumber(doc.totalVat)}
                </td>
              </tr>
              <tr>
                <td colSpan={7} style={{ textAlign: 'right', fontWeight: 700 }}>
                  Tổng giá trị điều chỉnh / hoàn trả:
                </td>
                <td style={{ textAlign: 'right', fontWeight: 700 }}>
                  {formatNumber(doc.totalAmount)} VNĐ
                </td>
              </tr>
            </tbody>
          </table>

          <div style={{ margin: '8px 0 18px' }}>
            Bằng chữ: <strong>{doc.amountInWords || numberToVietnameseWords(doc.totalAmount)}</strong>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              textAlign: 'center',
              marginTop: '20px',
            }}
          >
            <div>
              <div style={{ fontWeight: 700 }}>ĐẠI DIỆN KHÁCH HÀNG</div>
              <div style={{ fontStyle: 'italic', fontSize: '12px' }}>(Ký, ghi rõ họ tên, đóng dấu)</div>
              <div style={{ height: '76px' }} />
            </div>
            <div>
              <div style={{ fontWeight: 700 }}>ĐẠI DIỆN {company.shortName.toUpperCase()}</div>
              <div style={{ fontStyle: 'italic', fontSize: '12px' }}>(Ký, ghi rõ họ tên, đóng dấu)</div>
              <div style={{ height: '76px' }} />
              <div>{company.representative}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
