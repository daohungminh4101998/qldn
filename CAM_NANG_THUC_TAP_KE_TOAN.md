# CẨM NANG CẦM TAY CHỈ VIỆC CHO THỰC TẬP SINH KẾ TOÁN
**Hệ thống Quản lý Bán hàng & Chứng từ Kế toán – Công ty Tuấn Thành**

Chào bạn! Khi mới bắt đầu thực tập kế toán tại một công ty kinh doanh máy tính và thiết bị điện tử như **Công ty Tuấn Thành**, bạn không cần lo lắng về các bút toán phức tạp. Bạn chỉ cần nắm vững **1 quy tắc vàng** và **quy trình 2 chiều (Đầu vào Nhập kho → Đầu ra Giao hàng & Thu tiền)** dưới đây là có thể làm chủ hoàn toàn phần mềm.

---

## I. 3 NGUYÊN TẮC CỐT LÕI BẠN CẦN NHỚ TRƯỚC KHI BẤM NÚT

1. **Nguyên tắc 1 – Nhập 1 lần ở "Giao dịch", không gõ lại ở "Chứng từ"**:
   - Mọi nghiệp vụ mua hay bán đều bắt đầu từ **Giao dịch mua hàng** hoặc **Giao dịch bán hàng**. Bạn nhập kỹ ở bước này, sau đó các phiếu kho, biên bản, hóa đơn, phiếu thu/chi đều bấm nút cho phần mềm tự sinh ra.
2. **Nguyên tắc 2 – Phân biệt rõ "Bản nháp" và "Đã xác nhận"**:
   - **Bản nháp**: Giống như bạn viết nháp ra giấy. Kho hàng **chưa** tăng/giảm, công nợ **chưa** thay đổi. Bạn sửa hoặc xóa thoải mái nếu làm sai. Thực tập sinh nên luôn chọn **Lưu bản nháp** trước để nhờ anh/chị kế toán chính kiểm tra.
   - **Đã xác nhận**: Là ghi sổ chính thức. Lúc này tồn kho mới cộng/trừ thật, tiền và công nợ mới nhảy số, và phần mềm sẽ **khóa nút Xóa** để tránh mất chứng từ.
3. **Nguyên tắc 3 – Giá nhập khác Giá bán**:
   - **Phiếu nhập kho & Phiếu xuất kho** luôn tính theo **Đơn giá vốn (giá nhập)**.
   - **Hợp đồng, Biên bản giao hàng & Hóa đơn GTGT đầu ra** tính theo **Đơn giá bán cho khách**. Phần mềm đã tự động tách sẵn 2 loại giá này cho bạn.

---

## II. GIAI ĐOẠN 1: TỪ LÚC ĐẶT HÀNG NHÀ CUNG CẤP ĐẾN KHI NHẬP KHO

Giả sử Công ty Tuấn Thành nhập một lô **10 chiếc Laptop Dell Inspiron** và **20 thanh RAM Kingston 16GB** từ nhà phân phối Digiworld về kho. Bạn làm lần lượt 4 bước sau:

### Bước 1: Kiểm tra mã hàng và Nhà cung cấp (Nếu là hàng mới tinh)
- Vào menu **Quản lý → Danh sách hàng hóa**: Kiểm tra xem mã Laptop Dell hay RAM Kingston đã có chưa. Nếu là mẫu máy mới lần đầu công ty kinh doanh, bấm **Thêm sản phẩm**, điền tên máy, đơn vị tính (`Chiếc`, `Thanh`), giá nhập dự kiến, giá bán niêm yết, thuế GTGT (`10%`) và thời hạn bảo hành (`12` hoặc `36` tháng).
- Vào **Quản lý → Nhà cung cấp**: Kiểm tra thông tin nhà cung cấp (tên công ty, mã số thuế, địa chỉ, số tài khoản ngân hàng).

### Bước 2: Tạo Giao dịch Mua hàng
- Vào menu **Mua hàng → Giao dịch mua hàng** → Bấm nút **Tạo giao dịch mua hàng**.
- Chọn **Nhà cung cấp** → Phần mềm tự điền Mã số thuế và Địa chỉ.
- Chọn từng mặt hàng cần nhập, điền **Số lượng** và **Đơn giá nhập chưa thuế** theo báo giá của nhà cung cấp.
- Chọn phương thức thanh toán:
  - Nếu công ty chưa trả tiền ngay (mua nợ): bấm **Chưa thanh toán (Công nợ)**.
  - Nếu công ty chuyển khoản đặt cọc trước một phần: điền số tiền đã trả vào ô *Số tiền đã thanh toán ngay*.
- Bấm **Lưu & Mở bộ chứng từ liên kết**. Hệ thống sinh ra mã đơn mua (ví dụ `MH0003`).

### Bước 3: Hàng về tới công ty → Lập Phiếu Nhập Kho (`PNK`)
Khi xe giao hàng của nhà phân phối chở máy tới kho Tuấn Thành, bạn cùng Thủ kho kiểm đếm thực tế (vỏ hộp nguyên vẹn, đúng cấu hình, đủ số lượng):
- Mở lại đơn mua `MH0003` vừa tạo → Bấm nút **Tạo phiếu nhập kho**.
- Kiểm tra 2 cột số lượng trên màn hình:
  - **SL theo CT (chứng từ)**: Số lượng đặt trên hóa đơn/đơn mua.
  - **Thực nhập**: Số lượng thực tế đếm được khi nhận hàng.
- Nếu mới thực tập, bạn bấm **Lưu bản nháp**, sau đó bấm biểu tượng con mắt để **Xem trước A4**, in phiếu ra trình Thủ kho và Kế toán trưởng ký.
- Khi hàng đã vào kệ kho xong xuôi, bạn bấm **Xác nhận ghi nhận** trên Phiếu nhập kho.
  - **Kết quả ngay lập tức**: Vào mục **Kho hàng → Tồn kho**, bạn sẽ thấy tồn kho của Laptop Dell tự động cộng thêm `+10`, RAM Kingston cộng thêm `+20`.

### Bước 4: Nhận Hóa đơn đầu vào & Thanh toán cho Nhà cung cấp
1. **Lưu Hóa đơn GTGT đầu vào**:
   - Nhà cung cấp sẽ gửi qua Email cho công ty 2 file hóa đơn điện tử: 1 file `.XML` (file dữ liệu gốc) và 1 file `.PDF` (bản thể hiện).
   - Trong màn hình đơn `MH0003`, bạn bấm **Nhập hóa đơn GTGT đầu vào** → Bấm nút **Tải lên Hóa đơn gốc (XML / PDF)** và chọn file `.XML` trước. Phần mềm sẽ tự động đọc toàn bộ số hóa đơn, ký hiệu, ngày lập và bảng hàng hóa. Tiếp tục tải đính kèm thêm file `.PDF` vào rồi lưu lại.
2. **Chi tiền trả Nhà cung cấp**:
   - Nếu trả tiền mặt tại quầy: bấm **Tạo phiếu chi** (`PC`), in ra cho người nhận ký và Thủ quỹ chi tiền.
   - Nếu sếp chuyển khoản qua ngân hàng: bấm **Tạo giấy báo Nợ / UNC** (`GBN`), điền mã giao dịch ngân hàng và tải ảnh chụp Ủy nhiệm chi / Sao kê ngân hàng đính kèm vào. Khi bấm **Xác nhận**, công nợ phải trả nhà cung cấp tự động giảm xuống.

---

## III. GIAI ĐOẠN 2: TỪ LÚC KHÁCH ĐẶT MUA ĐẾN KHI XUẤT KHO & GIAO HÀNG TẬN TAY KHÁCH

Giả sử khách hàng là **Công ty Minh Khang** đặt mua **02 Laptop Dell Inspiron** và **02 Màn hình Samsung 27 inch**, yêu cầu giao tận văn phòng khách, xuất hóa đơn đỏ (GTGT) và chuyển khoản sau khi nhận hàng. Bạn thực hiện đúng thứ tự 6 bước thực tế sau:

### Bước 1: Kiểm tra tồn kho và Lập Giao dịch Bán hàng (`BH`)
- Nhấn ngay nút xanh **+ Tạo giao dịch bán hàng** ở góc trên bên phải màn hình.
- Tại ô **Chọn Khách hàng**: Tìm *Công ty Minh Khang* (nếu khách mới hoàn toàn, bấm dấu **`+`** ngay bên cạnh để thêm nhanh tên công ty, mã số thuế, địa chỉ giao hàng, tên và SĐT người nhận).
- Tại bảng sản phẩm:
  - Chọn *Laptop Dell Inspiron* → Nhìn ngay thẻ màu bên phải ô chọn xem **Tồn kho** còn đủ 2 chiếc không. Nhập số lượng `2`.
  - Chọn *Màn hình Samsung* → Nhập số lượng `2`.
  - Nếu công ty có giảm giá cho khách, nhập `% Chiết khấu` hoặc `Tiền CK`.
  - Ở ô **Serial Number** ngay dưới tên sản phẩm: Nếu bộ phận kỹ thuật đã báo số Serial của 2 chiếc máy sắp giao (ví dụ `DL3520-A105, DL3520-A106`), bạn điền luôn vào đây để lát nữa Biên bản giao hàng tự động có số Serial bảo hành!
- Chọn **Ngày giao hàng**, chọn phương thức thanh toán **Chuyển khoản ngân hàng**, nếu khách nhận hàng xong mới chuyển tiền thì để số tiền thanh toán ngay bằng `0`.
- Kiểm tra một lượt ô **Tổng hợp giá trị tự động** (tiền trước thuế, thuế GTGT 10%, tổng tiền thanh toán, số tiền bằng chữ) → Bấm **Lưu & Mở bộ chứng từ liên kết** (sinh ra đơn `BH0006`).

### Bước 2: Làm Hợp đồng mua bán (Nếu khách doanh nghiệp yêu cầu)
- Ngay trong đơn `BH0006`, bấm nút **Tạo hợp đồng mua bán** (`HDMB`).
- Toàn bộ thông tin Bên A (Công ty Tuấn Thành), Bên B (Công ty Minh Khang), bảng giá máy tính và điều khoản bảo hành đã có sẵn. Bạn chỉ cần đọc soát lại câu chữ điều khoản thanh toán (ví dụ: *"Thanh toán 100% trong vòng 03 ngày kể từ ngày bàn giao"*), bấm **Lưu** và **In A4 / Xuất PDF** gửi khách ký duyệt.
- *(Mẹo nhỏ: Nếu khách mua lẻ cá nhân không cần làm hợp đồng, tại ô Hợp đồng mua bán bên dưới, bạn bấm chữ **Không áp dụng** để hồ sơ báo xanh gọn gàng).*

### Bước 3: Xuất hàng khỏi kho để chuẩn bị đi giao (`PXK`)
Trước khi nhân viên giao nhận mang máy ra khỏi kho của công ty, bắt buộc phải có **Phiếu xuất kho**:
- Trong đơn `BH0006`, bấm nút **Tạo phiếu xuất kho**.
- Lưu ý quan trọng cho thực tập sinh: Trên Phiếu xuất kho, phần mềm tự động lấy **Đơn giá vốn** (ví dụ 12.800.000đ) chứ không phải giá bán (15.000.000đ) — đây là quy định chuẩn của kế toán kho, bạn **không sửa thành giá bán** nhé!
- In **Phiếu xuất kho (Mẫu 02-VT)** ra giấy A4:
  - Bạn ký vào mục *Người lập phiếu*.
  - Thủ kho kiểm máy giao cho nhân viên giao hàng và ký vào mục *Thủ kho*.
  - Nhân viên đi giao hàng ký vào mục *Người nhận hàng*.
- Khi máy đã rời khỏi kho, bạn bấm **Xác nhận ghi nhận** trên Phiếu xuất kho → Tồn kho của Laptop Dell và Màn hình Samsung lập tức trừ đi đúng 2 chiếc.

### Bước 4: Lập Biên bản giao nhận hàng hóa kiêm Bảo hành để mang theo giao khách (`BBGN`)
Nhân viên giao hàng đi tới văn phòng khách cần cầm theo tờ biên bản để khách kiểm tra máy và ký nhận:
- Trong đơn `BH0006`, bấm nút **Tạo biên bản giao hàng**.
- Kiểm tra kỹ 4 thông tin cực kỳ quan trọng đối với ngành máy tính:
  1. **Địa điểm giao hàng** & **Người nhận hàng + SĐT**.
  2. **Số lượng thực nhận**.
  3. **Số Serial Number** trên từng thiết bị (để sau này đối chiếu bảo hành).
  4. **Thời gian bảo hành** (ví dụ Laptop 12 tháng, Màn hình 24 tháng) và tình trạng (*"Mới 100%, nguyên tem niêm phong, đầy đủ sạc cáp"*).
- Bấm **In A4** thành **02 bản** đưa cho nhân viên giao hàng mang đi:
  - Tới nơi, khách hàng bật máy kiểm tra xong sẽ ký tên (và đóng dấu nếu có) vào mục *Đại diện Bên nhận hàng*.
  - Khách giữ 01 bản để làm căn cứ bảo hành, nhân viên giao hàng mang **01 bản có chữ ký tươi của khách** về nộp lại cho bạn!
- Khi nhận lại tờ biên bản có chữ ký của khách, bạn chụp ảnh hoặc scan PDF, mở lại Biên bản giao nhận đó trên phần mềm → Bấm **Tải lên chứng từ gốc** để đính kèm bản scan vào. Trạng thái sẽ chuyển sang màu xanh lá **Đã đính kèm chứng từ gốc**.

### Bước 5: Lập bản nháp & Phát hành Hóa đơn GTGT đầu ra (`HDX`)
Sau khi giao hàng thành công (hoặc xuất kèm lúc giao hàng):
- Trong đơn `BH0006`, bấm nút **Tạo bản nháp hóa đơn GTGT**.
- Vì Hóa đơn đỏ sai 1 chữ ở tên công ty hay địa chỉ cũng phải làm biên bản điều chỉnh rất mất thời gian, nên ở bước **Bản nháp**, bạn bấm **Xuất PDF** gửi qua Zalo cho kế toán bên mua xác nhận trước: *"Anh/chị kiểm tra giúp em thông tin xuất hóa đơn bản nháp này đã chính xác chưa ạ?"*.
- Khi khách xác nhận đúng 100%, kế toán chính sẽ phát hành hóa đơn trên phần mềm hóa đơn điện tử của cơ quan thuế, sau đó bạn điền **Số hóa đơn chính thức**, tải file `.PDF` / `.XML` hóa đơn đã ký số đính kèm vào chứng từ `HDX` trên CMS và bấm **Xác nhận**.

### Bước 6: Thu tiền khách hàng & Đóng hồ sơ lưu trữ
- **Trường hợp 1 – Nhân viên giao hàng thu tiền mặt mang về nộp quỹ**:
  - Bạn bấm **Tạo phiếu thu** (`PT`), in Phiếu thu cho người nộp tiền và Thủ quỹ ký, sau đó bấm **Xác nhận** trên phần mềm.
- **Trường hợp 2 – Khách chuyển khoản vào tài khoản ngân hàng công ty**:
  - Khi bộ phận ngân hàng / sếp báo tiền đã nổi trong tài khoản, bạn bấm **Đính kèm giấy báo Có** (`GBC`), kiểm tra đúng số tiền khách chuyển, điền mã tham chiếu giao dịch và tải ảnh chụp báo Có / sao kê đính kèm vào, rồi bấm **Xác nhận**.
- **Kết quả tự động**:
  - Ngay khi Phiếu thu hoặc Giấy báo Có được xác nhận đủ tiền, **Công nợ còn lại** của đơn `BH0006` tự động về `0 VNĐ`, và trạng thái giao dịch tự động chuyển sang **Hoàn tất**!

---

## IV. BƯỚC CUỐI CÙNG TRONG NGÀY / CUỐI THÁNG CỦA THỰC TẬP SINH: KIỂM TRA & LƯU HỒ SƠ

Mỗi cuối ngày hoặc cuối tuần, để đảm bảo bạn không bỏ sót giấy tờ nào của các đơn hàng đã giao:

1. Vào menu **Quản lý → Hồ sơ chứng từ**:
   - Chọn từng mã giao dịch bên cột trái (ví dụ `BH0001`, `BH0003`...).
   - Nhìn thanh trạng thái phía trên: Nếu có dòng cảnh báo màu vàng/đỏ (ví dụ số lượng xuất kho chưa khớp số lượng đặt, hoặc hóa đơn đang để bản nháp chưa xác nhận), phần mềm sẽ nhắc rõ để bạn xử lý nốt.
   - Khi đơn hàng đã hoàn tất đầy đủ chứng từ, bạn có thể bấm nút **Tải toàn bộ hồ sơ ZIP** để lưu dự phòng trọn bộ PDF + file gốc vào thư mục lưu trữ của phòng kế toán.
2. Vào menu **Quản lý → Công nợ**:
   - Xem tab *Công nợ phải thu khách hàng* để lập danh sách nhắc các khách hàng đến hạn thanh toán, hoặc bấm **Xuất Excel Công nợ** gửi báo cáo cho Kế toán trưởng.

---

## V. GỢI Ý THỰC HÀNH NGAY TRÊN DỮ LIỆU MẪU CÓ SẴN

Trên phần mềm hiện tại đã có sẵn 5 đơn bán hàng mẫu (`BH0001` đến `BH0005`) và 2 đơn mua hàng mẫu (`MH0001`, `MH0002`). Bạn có thể mở từng đơn ra xem để hiểu ngay cách xử lý các tình huống thực tế:
- **`BH0001`**: Đơn bán máy tính chuẩn chỉnh đủ bộ hồ sơ, thanh toán chuyển khoản 100%.
- **`BH0002`**: Đơn khách nhận tại quầy, thu tiền mặt bằng Phiếu thu, đánh dấu *Không áp dụng* Hợp đồng.
- **`BH0003`**: Đơn khách mới tạm ứng 1 phần (còn nợ `26.540.000 VNĐ`) và Hóa đơn GTGT đang ở trạng thái **Bản nháp** chờ duyệt.
- **`BH0004`**: Đơn bán sỉ linh kiện có áp dụng **Chiết khấu thương mại 5%**.
- **`BH0005`**: Đơn khách mua xong trả lại 01 bàn phím cơ (**Hàng bán bị trả lại**), kho tự cộng lại 1 chiếc và công nợ tự giảm đi `1.320.000 VNĐ`.

---

## VI. 6 BÍ QUYẾT GIỮ SỐ LIỆU KHỚP TUYỆT ĐỐI – KHÔNG BỊ SAI SỐ HAY LỆCH DÙ CHỈ 1 ĐỒNG

Trong kế toán thương mại máy tính, sai số thường không đến từ phép cộng trừ của máy tính mà đến từ **làm tròn thuế lẻ**, **sửa một nơi quên sửa nơi khác**, hoặc **quên bấm Xác nhận chứng từ**. Bạn chỉ cần giữ đúng 6 nguyên tắc sau thì sổ sách luôn khớp 100%:

### 1. Cẩn thận "bẫy làm tròn 1 đồng" khi tách ngược giá đã gồm thuế GTGT (VAT)
- Kinh doanh máy tính hay gặp trường hợp báo giá cho khách là **giá đã bao gồm VAT** (ví dụ báo trọn gói `10.000.000 VNĐ` đã gồm VAT 10%).
- Nếu chia ngược `10.000.000 / 1,1 = 9.090.909,09...` sẽ ra số lẻ thập phân, dẫn đến trên phần mềm hóa đơn điện tử làm tròn thành `9.090.909` + thuế `909.091` = `10.000.000`, hoặc lệch `1 đồng` nếu nhân nhiều chiếc!
- **Cách làm chuẩn không bao giờ lệch**:
  - Luôn thống nhất với bộ phận kinh doanh chốt báo giá theo **Đơn giá chưa thuế chẵn nghìn đồng** (ví dụ `15.000.000` chưa thuế + VAT `1.500.000` = `16.500.000`).
  - Với **Hóa đơn mua vào từ Nhà cung cấp**: Hãy dùng tính năng **Tải file `.XML` hóa đơn điện tử** trên CMS thay vì gõ tay, phần mềm sẽ lấy chính xác tuyệt đối tiền trước thuế, tiền thuế và tổng thanh toán theo đúng tờ hóa đơn gốc của nhà cung cấp.

### 2. Nếu khách thay đổi đơn hàng → Luôn sửa từ "Giao dịch gốc" trước
- Tuyệt đối tránh kiểu: Đơn hàng gốc ghi 3 máy, nhưng lúc xuất kho khách chỉ lấy 2 máy mà bạn chỉ sửa mỗi Phiếu xuất kho rồi bỏ mặc Giao dịch gốc và Hóa đơn vẫn để 3 máy.
- **Quy tắc chuẩn**: Khi có thay đổi số lượng hoặc đơn giá trước khi chốt đơn, hãy bấm **Sửa giao dịch** ở màn hình Giao dịch gốc trước, sau đó mới cập nhật lại các bản nháp chứng từ đi kèm.
- Luôn nhìn **Thanh kiểm tra nhất quán** ngay đầu trang Chi tiết giao dịch:
  - Nếu hiện khung màu **Xanh lá** (*"Dữ liệu nhất quán..."*): Toàn bộ Đơn gốc, Hợp đồng, Xuất kho, Giao nhận, Hóa đơn và Thu/Chi đã khớp nhau 100%.
  - Nếu hiện khung màu **Vàng hoặc Đỏ**: Phần mềm sẽ chỉ đích danh chứng từ nào đang lệch bao nhiêu tiền hoặc lệch bao nhiêu chiếc để bạn chỉnh lại ngay.

### 3. Phân biệt rõ Chiết khấu "trừ thẳng trên đơn" và Chiết khấu "phát sinh sau bán"
- **Trường hợp 1 – Giảm giá ngay lúc bán hàng**: Bạn nhập thẳng vào cột `CK (%)` hoặc `Tiền CK` ngay trên dòng sản phẩm của Giao dịch bán hàng. Nếu vẫn cần in *Biên bản chiết khấu* cho khách lưu, khi lập *Chứng từ chiết khấu* bạn **không tích** vào ô *"Giảm trừ trực tiếp vào công nợ sau bán"* để không bị trừ chiết khấu 2 lần.
- **Trường hợp 2 – Bán xong xuôi rồi cuối tháng mới thưởng chiết khấu doanh số hoặc giảm giá hàng lỗi nhẹ**: Lúc này đơn gốc không đổi, bạn lập *Chứng từ chiết khấu* và **tích chọn** ô *"Khoản chiết khấu phát sinh sau khi bán hàng"* để phần mềm tự động trừ giảm số nợ khách phải trả.

### 4. Không để sót chứng từ ở trạng thái "Bản nháp" khi giao dịch thực tế đã xong
- Một lỗi rất hay gặp của thực tập sinh là: Đã lập Phiếu xuất kho hoặc Phiếu thu rồi nhưng chỉ bấm **Lưu bản nháp** mà quên bấm **Xác nhận ghi nhận**.
- Vì **Bản nháp chưa cộng/trừ vào Tồn kho và Công nợ**, nên bạn sẽ thấy hàng trong kho vẫn chưa giảm hoặc khách trả tiền rồi mà bảng Công nợ vẫn báo khách còn nợ!
- **Thói quen tốt**: Ngay khi Thủ kho đã xuất hàng thật → Bấm **Xác nhận** Phiếu xuất kho. Ngay khi Thủ quỹ báo đã nhận tiền mặt hoặc Ngân hàng báo đã nhận chuyển khoản → Bấm **Xác nhận** Phiếu thu / Giấy báo Có.

### 5. Đối chiếu Giấy báo Có / Giấy báo Nợ khớp đúng từng đồng trên Sao kê ngân hàng
- Nhiều khách hàng khi chuyển khoản hay chuyển chẵn số tiền (ví dụ hóa đơn `27.692.500đ` nhưng khách chuyển `27.692.000đ` hoặc `27.700.000đ`).
- Khi lập **Giấy báo Có**, bạn phải nhập **đúng con số thực tế ngân hàng báo nhận được** trên sao kê (không nhập theo cảm tính). Nếu khách chuyển thiếu `500đ`, phần mềm sẽ giữ lại đúng `500đ` công nợ để cuối kỳ kế toán trưởng quyết định xử lý tất toán chênh lệch lẻ, nhờ vậy số dư tiền gửi ngân hàng luôn khớp 100% với sao kê.

### 6. Quy trình "Đối chiếu 3 bên" 5 phút mỗi chiều Thứ Sáu
Để không bao giờ bị dồn sai số đến cuối tháng/cuối quý, mỗi chiều cuối tuần bạn thực hiện 3 bước kiểm tra chéo:
1. **Khớp Kho**: Mở **Kho hàng → Tồn kho**, chọn ngẫu nhiên 3–5 mã hàng bán chạy (Laptop, SSD, RAM, Màn hình) đối chiếu cột *Tồn hiện tại* trên CMS với số lượng thực tế Thủ kho đếm trên kệ. Nếu lệch, bấm nút **Thẻ kho** ngay cạnh mã đó sẽ tìm ra ngay phiếu nào chưa xác nhận hoặc nhập nhầm số lượng.
2. **Khớp Tiền**: Cộng tổng các **Phiếu thu** trong tuần so với tiền mặt Thủ quỹ đang giữ; cộng các **Giấy báo Có / Giấy báo Nợ** so với biến động trên App/Sao kê ngân hàng của công ty.
3. **Khớp Hồ sơ**: Mở **Quản lý → Hồ sơ chứng từ**, rà các đơn tuần qua xem đã đủ bộ *(Xuất kho + Biên bản giao nhận có chữ ký + Hóa đơn GTGT + Chứng từ thanh toán)* chưa.

