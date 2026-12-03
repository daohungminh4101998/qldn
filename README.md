# CMS Quản lý Bán hàng & Chứng từ Kế toán – Công ty Tuấn Thành

Hệ thống CMS quản lý giao dịch mua bán máy tính, linh kiện điện tử và tự động hóa bộ hồ sơ chứng từ kế toán cho **Công ty Tuấn Thành**.

## Tính năng nổi bật

1. **Nhập giao dịch 1 lần – Tái sử dụng toàn bộ chứng từ**:
   - Từ một giao dịch bán hàng (`BH0001`), khởi tạo nhanh Hợp đồng mua bán, Phiếu xuất kho, Biên bản giao nhận hàng hóa, Bản nháp Hóa đơn GTGT đầu ra, Phiếu thu, Giấy báo Có, Chứng từ chiết khấu và Hàng bán bị trả lại mà không cần nhập lại dữ liệu.
2. **Biểu mẫu A4 chuẩn Thông tư 99/2025/TT-BTC & Hóa đơn điện tử**:
   - Xem trước trực tiếp khổ giấy A4 font `Times New Roman`, tự động đọc số tiền bằng chữ tiếng Việt, in trực tiếp, xuất PDF từng chứng từ hoặc nén trọn bộ hồ sơ `.ZIP`.
   - Hỗ trợ đọc tự động file `.XML` Hóa đơn điện tử và đính kèm chứng từ gốc PDF/Ảnh.
3. **Kiểm soát Tồn kho & Công nợ chống ghi trùng (Idempotent)**:
   - Tồn kho và công nợ chỉ được kết chuyển duy nhất một lần khi chứng từ được xác nhận chính thức; lưu lại nhiều lần không bao giờ nhân đôi tồn kho hay công nợ.
   - Cho phép xóa bản nháp nhưng khóa xóa tùy tiện chứng từ đã xác nhận.
4. **Cơ sở dữ liệu Supabase (PostgreSQL + Auth + Storage + RLS)**:
   - Hỗ trợ kết nối trực tiếp Supabase qua `.env` hoặc ngay trên giao diện **Cài đặt > Quản lý dữ liệu**, đồng thời tích hợp sẵn cơ sở dữ liệu lưu trữ bền vững cục bộ để vận hành ngay lập tức.

## Chạy dự án

```bash
npm install
npm run dev
```

## Cấu hình Supabase (Tùy chọn)

1. Mở Supabase SQL Editor và thực thi tệp `supabase/migrations/001_initial_schema.sql`.
2. Điền `VITE_SUPABASE_URL` và `VITE_SUPABASE_ANON_KEY` vào `.env` hoặc nhập trực tiếp tại màn hình **Cài đặt > Quản lý dữ liệu**.
