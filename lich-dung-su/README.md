# Lịch Dụng Sự

Nguyễn Hiển · Phiên bản ứng dụng 1.1.1 · Dữ liệu 1900–2100

## Phát hành dữ liệu mới

1. Dùng bộ quản trị riêng trên máy tính, chỉnh dữ liệu rồi chạy `python tao-goi.py 2` cho bản tiếp theo. Tăng số phiên bản với mỗi lần phát hành.
2. Trong nhánh `lich-dung-su`, vào [thư mục packages](./packages). Đưa nguyên gói công khai `Du-lieu-Lich-1900-2100-r2.zip` vào đó. Chọn **Commit changes** trên đúng nhánh. Giữ nguyên tên tệp và thay số 2 theo phiên bản mới.
3. Cloudflare Pages chạy `python3 build.py`, lấy gói có số cao nhất, kiểm tra chữ ký, mã SHA-256 và 73.414 ngày rồi tạo trang xem lịch cùng tệp cập nhật Android. Kiểm tra trạng thái Success và số phiên bản trên trang chủ trước khi thông báo cho người dùng.
4. Trên điện thoại chọn **☰ → Cập nhật dữ liệu**, nhập địa chỉ gốc HTTPS của dự án Pages, bấm **Kiểm tra** và **Tải về**. Bản HTML đã lưu trên máy tính giữ dữ liệu tại thời điểm tải. Mở lại trang trực tuyến để nhận lịch mới.

Chỉ đăng gói dữ liệu công khai. Giữ riêng bộ quản trị, mật khẩu và mọi khóa bí mật. Tệp public-key.pem dùng để xác minh chữ ký. Gói số 1 được ghép từ sáu phần trong packages/parts-1. Các lần sau chỉ cần đưa lên một tệp ZIP công khai do công cụ ký tạo ra. Nếu bản mới cần sửa, phát hành lại dữ liệu đúng với số cao hơn.

## Thiết lập Cloudflare Pages

- Kho GitHub `huuhienbt/kho-tien-ich-app`
- Nhánh sản xuất `lich-dung-su`
- Thư mục gốc `lich-dung-su`
- Lệnh dựng `python3 build.py`
- Thư mục xuất `public`
- Tắt triển khai bản xem trước từ các nhánh khác.

Trang chủ nằm ở `/`, lịch trên máy tính ở `/lich.html` và thông tin cập nhật ở `/manifest.json`. Giữ nhánh lịch độc lập với nhánh main.
