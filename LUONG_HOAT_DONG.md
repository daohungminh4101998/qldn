# HƯỚNG DẪN QUY TRÌNH SỬ DỤNG PHẦN MỀM DÀNH CHO KẾ TOÁN
**Hệ thống Quản lý Bán hàng & Chứng từ Kế toán – Công ty Tuấn Thành**

---

## Lời mở đầu: Phần mềm này giúp công việc kế toán nhẹ nhàng hơn như thế nào?

Trong thực tế bán máy tính và linh kiện điện tử tại Công ty Tuấn Thành, mỗi đơn hàng thường kéo theo rất nhiều giấy tờ: Hợp đồng mua bán, Phiếu xuất kho, Biên bản bàn giao kiêm bảo hành, Hóa đơn giá trị gia tăng (GTGT), Phiếu thu tiền mặt hoặc Giấy báo Có ngân hàng. Nếu làm thủ công trên Word và Excel, kế toán phải gõ đi gõ lại tên khách hàng, mã số thuế, địa chỉ và từng dòng sản phẩm rất dễ nhầm lẫn.

Phần mềm này được thiết kế theo nguyên tắc **“Chỉ nhập thông tin một lần duy nhất”**:
- Kế toán chỉ cần nhập thông tin ở **Giao dịch bán hàng** (hoặc **Giao dịch mua hàng**).
- Sau đó, cần chứng từ nào thì chỉ việc bấm nút tạo chứng từ đó. Toàn bộ thông tin khách hàng, danh sách máy tính, linh kiện, số lượng, đơn giá, tiền thuế GTGT và số tiền viết bằng chữ đều được phần mềm tự động điền sẵn.
- Tồn kho và công nợ được phần mềm tự động cộng trừ chính xác, không lo bị tính trùng khi bấm lưu nhiều lần.

---

## Phần 1. Công việc chuẩn bị ban đầu (Chỉ cần thiết lập lần đầu)

Trước khi bắt đầu lập chứng từ chính thức, kế toán kiểm tra một lượt 3 mục sau:

1. **Khai báo thông tin Công ty Tuấn Thành** (vào mục **Cài đặt → Thông tin doanh nghiệp**):
   - Điền đầy đủ tên công ty, mã số thuế, địa chỉ, số điện thoại, số tài khoản ngân hàng, họ tên Giám đốc, Kế toán trưởng, Thủ kho và Thủ quỹ.
   - Khi lưu lại, tất cả các mẫu Hợp đồng, Hóa đơn, Phiếu thu, Phiếu chi, Phiếu xuất nhập kho trong phần mềm sẽ tự động cập nhật theo thông tin mới này.

2. **Kiểm tra điều khoản mẫu** (vào mục **Cài đặt → Cấu hình biểu mẫu**):
   - Kiểm tra nội dung chính sách bảo hành mặc định và điều khoản hợp đồng mua bán để mỗi lần in hợp đồng không cần gõ lại.

3. **Quản lý danh mục Hàng hóa, Khách hàng và Nhà cung cấp** (vào mục **Quản lý**):
   - Thêm các mặt hàng máy tính, màn hình, linh kiện kèm theo đơn vị tính, giá nhập (giá vốn), giá bán, thuế suất GTGT, số lượng tồn đầu kỳ và số tháng bảo hành.
   - Lưu sẵn thông tin khách hàng và nhà cung cấp thường xuyên giao dịch. Trường hợp có khách hàng mới phát sinh ngay lúc bán hàng, kế toán có thể bấm nút dấu cộng ngay trên màn hình bán hàng để thêm nhanh mà không cần thoát ra ngoài.

---

## Phần 2. Quy trình xử lý một nghiệp vụ Bán hàng (Thực hiện hằng ngày)

Đây là công việc chính hằng ngày của kế toán bán hàng và kế toán tổng hợp, gồm 4 bước rất gọn:

### Bước 1: Lập Giao dịch bán hàng
Kế toán vào mục **Bán hàng → Giao dịch bán hàng**, bấm **Tạo giao dịch bán hàng**:
- Chọn **Khách hàng**: Phần mềm tự động điền mã số thuế, địa chỉ, người liên hệ và số điện thoại.
- Chọn từng **Sản phẩm**: Phần mềm hiển thị ngay số lượng còn tồn trong kho để kế toán biết có đủ hàng giao hay không, đồng thời tự điền đơn giá bán, thuế suất GTGT và thời hạn bảo hành. Nếu thiết bị cần theo dõi số Serial (như Laptop, Màn hình), kế toán ghi chú số Serial ngay tại dòng hàng.
- Nhập **Số lượng**, **Chiết khấu** (nếu có), chọn **Phương thức thanh toán** (Tiền mặt, Chuyển khoản hoặc Công nợ trả sau) và nhập số tiền khách đã trả ngay (nếu khách trả trước một phần hoặc trả đủ).
- Phần mềm tự động tính ngay trên màn hình: Tổng tiền hàng, tiền chiết khấu, tiền trước thuế, tiền thuế GTGT, tổng tiền thanh toán, **số tiền bằng chữ tiếng Việt**, số nợ còn lại của khách và lợi nhuận gộp dự kiến.
- Bấm **Lưu & Mở bộ chứng từ liên kết**.

### Bước 2: Bấm nút sinh nhanh các chứng từ kế toán đi kèm
Ngay sau khi lưu đơn hàng, màn hình chi tiết giao dịch sẽ hiện sẵn dãy nút tạo chứng từ. Giao dịch cần giấy tờ nào, kế toán chỉ cần bấm vào nút tương ứng:

- **Tạo hợp đồng mua bán**: Dành cho đơn hàng doanh nghiệp cần ký hợp đồng. Phần mềm tự điền thông tin hai bên, bảng hàng hóa, giá trị hợp đồng, điều khoản giao hàng và bảo hành.
- **Tạo phiếu xuất kho**: Phần mềm tự lấy danh sách mặt hàng, số lượng xuất và **đơn giá vốn** để lập Phiếu xuất kho đúng mẫu kế toán.
- **Tạo biên bản giao hàng**: Dùng để nhân viên đi giao máy cho khách ký nhận, có sẵn cột tình trạng hàng hóa, số Serial và thời hạn bảo hành.
- **Tạo bản nháp hóa đơn GTGT**: Giúp kế toán kiểm tra kỹ tên công ty, mã số thuế, địa chỉ, thành tiền và tiền thuế trên mặt giấy A4 trước khi xuất hóa đơn điện tử chính thức. Khi đã có file hóa đơn điện tử chính thức (file XML hoặc PDF), kế toán có thể tải lên để lưu kèm vào đây.
- **Tạo phiếu thu** (nếu thu tiền mặt) hoặc **Đính kèm giấy báo Có** (nếu khách chuyển khoản qua ngân hàng): Phần mềm tự điền sẵn số tiền khách còn phải thanh toán để kế toán không phải tính nhẩm. Nếu khách trả làm nhiều đợt, mỗi đợt thu tiền chỉ cần bấm lập thêm một Phiếu thu hoặc Giấy báo Có mới.

### Bước 3: Xử lý khi có Chiết khấu sau bán hoặc Khách trả lại hàng (Nếu phát sinh)
- Nếu đơn hàng có khoản chiết khấu thương mại, giảm giá hàng bán hoặc chiết khấu thanh toán phát sinh thêm, kế toán bấm nút **Tạo chứng từ chiết khấu** ngay trong giao dịch đó để ghi nhận giảm trừ.
- Nếu khách trả lại một hoặc vài sản phẩm (ví dụ đổi ý hoặc lỗi kỹ thuật), kế toán bấm nút **Hàng bán bị trả lại**, giữ lại đúng mặt hàng khách trả và xác nhận. Phần mềm sẽ tự động **nhập lại mặt hàng đó vào kho** và **trừ giảm tương ứng số tiền công nợ phải thu** của khách hàng.

### Bước 4: Rà soát bản nháp, Xác nhận chính thức và In / Xuất file
- Mọi chứng từ mới tạo đều có thể lưu ở dạng **Bản nháp** trước. Khi còn là bản nháp, kế toán được phép sửa đổi thoải mái hoặc xóa bỏ nếu lập nhầm mà chưa làm ảnh hưởng đến kho hàng hay sổ công nợ.
- Sau khi bấm xem trước trên trang giấy A4 và kiểm tra đúng số liệu, kế toán bấm **Xác nhận ghi nhận**. Ngay lúc này, phần mềm mới chính thức trừ kho (đối với Phiếu xuất kho), cộng tiền thu và giảm công nợ (đối với Phiếu thu / Giấy báo Có).
- Chứng từ đã xác nhận chính thức sẽ được phần mềm khóa chức năng xóa tùy tiện để tránh mất mát hồ sơ kế toán.

---

## Phần 3. Quy trình Mua hàng & Nhập Hóa đơn đầu vào từ Nhà cung cấp

Khi Công ty Tuấn Thành nhập máy tính, linh kiện từ nhà phân phối:

1. Kế toán vào **Mua hàng → Giao dịch mua hàng** để ghi nhận đơn đặt mua hàng từ nhà cung cấp.
2. Trong chi tiết đơn mua hàng, bấm **Tạo phiếu nhập kho**: Khi xác nhận Phiếu nhập kho, số lượng hàng hóa sẽ tự động được cộng thêm vào kho.
3. Về **Hóa đơn GTGT đầu vào**:
   - Kế toán có thể bấm tạo từ đơn mua hàng, **hoặc** vào mục **Mua hàng → Hóa đơn GTGT đầu vào**, bấm tải lên **file XML hóa đơn điện tử** do nhà cung cấp gửi.
   - Phần mềm sẽ tự động đọc file XML để lấy tên nhà cung cấp, mã số thuế, số hóa đơn, ngày lập, danh sách mặt hàng, đơn giá và tiền thuế mà kế toán không cần nhập tay.
4. Khi thanh toán tiền cho nhà cung cấp, kế toán bấm **Tạo phiếu chi** (tiền mặt) hoặc **Tạo giấy báo Nợ / Ủy nhiệm chi** (chuyển khoản) để phần mềm tự động trừ giảm công nợ phải trả nhà cung cấp.

---

## Phần 4. Cách phần mềm kiểm soát Tồn kho, Công nợ và Chống sai sót

Để kế toán yên tâm tuyệt đối về số liệu, phần mềm hoạt động theo 3 cơ chế tự động sau:

1. **Tự động cảnh báo nếu lệch số liệu giữa các chứng từ**:
   - Ngay đầu mỗi giao dịch, phần mềm tự động so sánh số lượng và thành tiền giữa Đơn hàng gốc, Hợp đồng, Phiếu xuất kho, Biên bản giao nhận, Hóa đơn GTGT và các phiếu thanh toán. Nếu có chứng từ nào bị sửa lệch số tiền hoặc lệch số lượng, phần mềm sẽ hiện thông báo nhắc ngay trên màn hình để kế toán kiểm tra lại.

2. **Không bao giờ cộng trừ trùng Tồn kho và Công nợ**:
   - Tồn kho cuối kỳ luôn được tính chuẩn xác bằng: *Tồn đầu kỳ + Tổng hàng đã xác nhận Nhập kho + Hàng bán trả lại − Tổng hàng đã xác nhận Xuất kho*. Kế toán có thể mở **Thẻ kho** tại mục **Kho hàng → Tồn kho** để tra cứu lịch sử từng phiếu nhập, xuất của bất kỳ mặt hàng nào.
   - Công nợ tại mục **Quản lý → Công nợ** được tổng hợp theo từng đơn hàng cụ thể: Đơn nào đã thu đủ, đơn nào thu một phần, đơn nào còn nợ bao nhiêu đều hiển thị rõ ràng. Từ danh sách công nợ, kế toán có thể bấm lập ngay Phiếu thu hoặc Giấy báo Có cho đơn đang nợ chỉ với 1 thao tác.

3. **Lưu trữ trọn bộ hồ sơ theo từng giao dịch**:
   - Thay vì phải tìm chứng từ rời rạc ở nhiều nơi, kế toán vào mục **Quản lý → Hồ sơ chứng từ**, chọn mã giao dịch (ví dụ `BH0001`).
   - Toàn bộ giấy tờ của giao dịch đó (Hợp đồng, Xuất kho, Giao nhận, Hóa đơn, Phiếu thu/Báo Có, file hóa đơn gốc đính kèm) đều nằm chung trong một bộ hồ sơ duy nhất.
   - Những giấy tờ không cần dùng cho đơn hàng lẻ (như Hợp đồng mua bán đối với khách lẻ mua chuột, bàn phím), kế toán chỉ cần bấm đánh dấu **Không áp dụng** để bộ hồ sơ luôn gọn gàng, rõ ràng.

---

## Phần 5. In ấn chứng từ A4, Xuất Excel và Đóng gói bàn giao hồ sơ

- **In trực tiếp khổ A4**: Khi mở xem bất kỳ chứng từ nào, kế toán bấm nút **In A4** để in ngay ra máy in văn phòng theo phông chữ Times New Roman chuẩn biểu mẫu kế toán, có đầy đủ ô chữ ký cho Giám đốc, Kế toán trưởng, Thủ kho, Thủ quỹ và Khách hàng.
- **Xuất file PDF lẻ**: Bấm **Xuất PDF** để tải file chứng từ gửi nhanh cho khách hàng hoặc sếp duyệt qua Zalo, Email.
- **Tải trọn bộ hồ sơ giao dịch (.ZIP)**: Khi cần lưu trữ cuối tháng, bàn giao hồ sơ hoặc phục vụ kiểm tra quyết toán, kế toán bấm nút **Tải trọn bộ hồ sơ (.ZIP)**. Phần mềm sẽ tự động gom tất cả chứng từ PDF của đơn hàng đó kèm theo các file hóa đơn gốc đính kèm vào một tệp nén duy nhất, đánh số thứ tự ngăn nắp.
- **Xuất bảng kê ra Excel**: Ở tất cả các màn hình danh sách (Bán hàng, Mua hàng, Hóa đơn, Thu chi, Tồn kho, Công nợ, Hàng hóa), kế toán có thể lọc theo khoảng ngày hoặc theo khách hàng rồi bấm **Xuất Excel** để lấy bảng tổng hợp phục vụ báo cáo định kỳ.
