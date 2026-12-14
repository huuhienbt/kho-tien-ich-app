# Lịch Dụng Sự

Nguyễn Hiển · Phiên bản web 1.1.8 · Dữ liệu 1900–2100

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

## Trôi theo câu

Mở [Chú Lăng Nghiêm](https://lich-dung-su-nguyenhien.pages.dev/lich#kinh-phat/lang-nghiem) rồi chạm vào chữ hoặc bấm **Bắt đầu**. Sau 3 giây, bài tụng chạy từ câu đang chọn. Chạm một lần để dừng hoặc đọc tiếp ngay. Vuốt lên để tìm câu sau, vuốt xuống để về câu trước, rồi chạm để tiếp tục. Trên máy tính có thể dùng phím cách, phím mũi tên hoặc con lăn. Bấm tên hội để đi đến một trong 554 câu.

- Hình Phật chiếm 40% và phần đọc chiếm 60% màn hình. Khi xoay ngang trên điện thoại, hình nằm bên trái. Dải vàng nằm ở 40% chiều cao khung chữ.
- Mặc định chữ 15 px. Bấm nút điều chỉnh góc trên bên phải để tăng đến 30 px. Ứng dụng tự thu nhỏ câu quá dài nếu không đủ chỗ.
- Tốc độ từ 0,5× đến 2,5×. Ở 1×, mỗi câu có 1,5 giây cho 1–5 tiếng, 2,5 giây cho 6–9 tiếng và 4 giây từ 10 tiếng. Cả 5 hội mất khoảng 16 phút 37 giây, chưa tính đếm ngược hoặc nghỉ.
- Góc dưới bên trái hiển thị thời gian còn lại theo tốc độ hiện tại. Mở phần cài đặt để xem tổng thời gian đã tụng. Khi hết bài, bấm **Xong 1 biến** rồi **Hoàn thành** để ghi nhận. Tiến độ lưu riêng trên từng thiết bị và trình duyệt.
- Bấm **Trôi theo câu** để đổi sang **Tự cuộn** hoặc **Lật trang**. Chế độ đọc bài này được ghi nhớ riêng.

## Lễ lạy trên web

Mở [Hồng Danh Sám Hối 35 Vị Phật](https://lich-dung-su-nguyenhien.pages.dev/lich#kinh-phat/hong-danh-35). Mỗi vị một trang. Nút thời gian hoặc nút điều chỉnh góc phải mở hai chế độ.

- Bật **Đọc danh hiệu** và **Chuông sau mỗi vị** để nghe một tiếng chuông từ tệp MP3 tích hợp khi máy đọc xong mỗi danh hiệu. Bản ghi dài khoảng 4,15 giây. Khi hẹn giờ, thời gian lạy bắt đầu sau phần đọc. Nếu tự đọc hoặc máy thiếu giọng Việt, chuông vang khi hết giờ của từng vị hoặc khi camera ghi nhận một lạy. Không có chuông phụ lúc hết bài.
- **Hẹn giờ** mặc định 15 giây mỗi vị, chỉnh được từ 5 đến 60 giây. Có thể đo thời gian một lạy. Hai trang phụ lục tùy chọn không cộng vào số lượt.
- **Theo khuôn mặt** dùng camera trước hoặc webcam. Chọn chế độ, bấm **Xong** rồi **Bắt đầu** và cho phép dùng camera. Đặt camera ngang tầm mặt, đủ sáng, chỉ một người trong khung hình. Chờ **Sẵn sàng lạy** rồi hãy cúi. Máy cần thấy một mặt trong 0,9 giây, khuất ít nhất 1,2 giây và thấy lại một mặt trong 0,7 giây trước khi chuyển. Quay đi lâu có thể bị tính nhầm. Nếu cúi mà máy vẫn thấy mặt, chỉnh góc camera hoặc dùng hẹn giờ.
- Bấm **Tạm dừng**, mở cài đặt, chuyển sang thẻ trình duyệt khác hoặc rời bài để tắt camera. Mỗi lần mở lại bài đều bắt đầu ở chế độ hẹn giờ. Nhịp, vị trí, thời gian và lượt hoàn tất lưu theo trình duyệt.
- Bản chung dùng một hình minh họa cho các danh hiệu. Nếu có gói JSON chứa bộ ảnh và lời lễ riêng, chọn **Mở gói ảnh và lời lễ** trong cài đặt. Gói lưu trong IndexedDB của trình duyệt. Chọn **Dùng lại ảnh chung** để gỡ. Không tải gói cá nhân lên kho mã nguồn.
- Cần mở bản web qua HTTPS để dùng camera. Tệp HTML tải riêng vẫn có chế độ hẹn giờ. Camera dùng một Web Worker cùng tên miền, chỉ tải khi bắt đầu chế độ khuôn mặt. Ảnh từ camera chỉ được xử lý trong bộ nhớ máy, không lưu và không gửi qua mạng. Không nhận diện danh tính hay thu âm.

## Kiểm tra bản web

Chạy `python3 build.py` để xác minh chữ ký và dựng toàn bộ trang, sau đó chạy `node tests/bow-gate.cjs` để thử quy tắc chuyển vị. Có thể dùng `python3 -m http.server --bind 127.0.0.1 --directory public 8080` và mở `http://127.0.0.1:8080/lich.html#kinh-phat/hong-danh-35` trên máy phát triển. Khi thay đổi mã hay mô hình xử lý camera, đổi tên tệp worker ở cả build.py và kinh/camera.js để tránh dùng bộ nhớ đệm cũ.
