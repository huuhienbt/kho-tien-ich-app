# Lịch Dụng Sự

Nguyễn Hiển · Phiên bản web 1.2.3 · Dữ liệu 1900–2100

## Thời gian từng lượt và tranh trong bản 1.2.3

Đồng hồ tính riêng từng lượt lễ và từng biến tụng. Tạm dừng hoặc mở lại bài đang dở sẽ giữ vị trí và thời gian. Chọn **Về vị đầu tiên** hoặc **Đọc từ đầu bài** để tính lại từ 00:00:00 mà vẫn giữ số lượt và số biến. Khi nâng cấp, ứng dụng giữ số đếm và vị trí đọc, bỏ số giờ cộng dồn cũ. Trước khi xác nhận một biến, có thể xem lại thời gian của biến đó.

Bài lễ 88 vị và Kinh Dược Sư dùng chung tranh Phật Dược Sư mới. Kinh Địa Tạng dùng hình Địa Tạng Vương Bồ Tát. Chú Đại Bi dùng hình Quán Thế Âm Thiên Thủ Thiên Nhãn.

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

## Nghe đọc khi tụng kinh

Thanh dưới có Hiệp kỷ, Phi tinh và Kinh Phật. Bấm bánh xe Pháp Luân để chọn bài. Chú Lăng Nghiêm giữ đủ ba chế độ và tô sáng dòng đang tụng khi **Tự cuộn**.

- Mở bài, bấm loa ở trên cùng, chọn giọng Việt, chỉnh từ 0,5× đến 2× rồi bấm **Bắt đầu nghe**. Chạm vào dòng muốn nghe. Nút **Tự tụng** đưa về chế độ trước đó. Bấm tên phẩm, quyển hoặc phần để chuyển đoạn. Dòng, số biến và thời gian được lưu riêng cho từng bài.
- Với hai bài sám hối, vào cài đặt và bật **Đọc danh hiệu** để chỉnh giọng và tốc độ. Bài lễ vẫn chờ máy đọc xong mới gõ chuông.
- Thiết lập giọng dùng chung cho các bài trên cùng thiết bị. Android dùng giọng Việt đã tải trong cài đặt chuyển văn bản thành giọng nói. Trên web, danh sách giọng tùy trình duyệt. Giọng có nhãn trực tuyến chỉ dùng khi được chọn, khi đó nội dung từng dòng sẽ được dịch vụ đọc xử lý. Phần xưng tên và pháp danh luôn để tự đọc.

## Bốn bộ kinh mới

- [Kinh Pháp Cú](https://loiphatday.org/kinh-phap-cu/) do HT. Thích Minh Châu dịch, gồm 26 phẩm, 423 bài kệ. [Phẩm 21 · Tạp Lục](https://loiphatday.org/kinh-phap-cu-21-pham-tap-luc/) bắt đầu từ kệ 290.
- [Kinh Thủ Lăng Nghiêm](https://conduonggiacngo.com/tag/kinh-thu-lang-nghiem-tron-bo) gồm 10 quyển, tách riêng khỏi Chú Lăng Nghiêm.
- [Kinh Dược Sư](https://loiphatday.org/kinh-duoc-su/) do Tuệ Nhuận dịch, chia thành 17 phần, có mục riêng cho mỗi đại nguyện.
- [Kinh Địa Tạng Bồ Tát Bổn Nguyện](https://loiphatday.org/kinh-dia-tang-bo-tat-bon-nguyen/) do HT. Thích Trí Tịnh dịch, gồm 13 phẩm.

Mở cài đặt và chọn **Bản đọc và nguồn tham khảo** để đối chiếu bản dịch. Đoạn văn dài được chia thành các dòng ngắn để máy đọc lần lượt.

## Lời phát nguyện trước khi tụng kinh, trì chú

Trong [Kinh Phật](https://lich-dung-su-nguyenhien.pages.dev/lich#kinh-phat), chọn Chú Lăng Nghiêm, Chú Đại Bi, Bát Nhã Tâm Kinh, Kinh Từ Bi, Kinh Phước Đức hoặc Chú Vãng Sanh, hay một trong bốn bộ kinh mới. Mỗi bài có một lời nguyện riêng để tự đọc. Các lời nguyện được soạn thêm cho ứng dụng và đặt trước phần chính văn.

- Bạn có thể tự xưng hoặc nhập tên và pháp danh. Khi rời trang phát nguyện, ứng dụng xóa cả hai ô. Đồng hồ và bộ đếm số biến giữ nguyên trong lúc bạn đọc lời nguyện.
- Chọn **Bắt đầu tụng** để vào bài theo chế độ đang dùng. Nếu đã tụng dở, chọn **Tiếp tục tụng**. Chọn **Xem bài tụng** để xem trước mà chưa chạy đồng hồ.
- Để trở lại trang phát nguyện khi đang tụng, mở **Cài đặt tụng kinh** ở góc trên bên phải rồi chọn **Đọc lời phát nguyện**. Ứng dụng tạm dừng và giữ vị trí đang đọc.

## Trôi theo câu

Mở [Chú Lăng Nghiêm](https://lich-dung-su-nguyenhien.pages.dev/lich#kinh-phat/lang-nghiem), đọc lời phát nguyện rồi bấm **Bắt đầu tụng**. Sau 3 giây, bài tụng chạy từ câu đang chọn. Chạm một lần để dừng hoặc đọc tiếp ngay. Vuốt lên để tìm câu sau, vuốt xuống để về câu trước, rồi chạm để tiếp tục. Trên máy tính có thể dùng phím cách, phím mũi tên hoặc con lăn. Bấm tên hội để đi đến một trong 554 câu.

- Hình Phật chiếm 40% và phần đọc chiếm 60% màn hình. Khi xoay ngang trên điện thoại, hình nằm bên trái. Dải vàng nằm ở 40% chiều cao khung chữ.
- Mặc định chữ 15 px. Bấm nút điều chỉnh góc trên bên phải để tăng đến 30 px. Ứng dụng tự thu nhỏ câu quá dài nếu không đủ chỗ.
- Tốc độ từ 0,5× đến 2,5×. Ở 1×, mỗi câu có 1,5 giây cho 1–5 tiếng, 2,5 giây cho 6–9 tiếng và 4 giây từ 10 tiếng. Cả 5 hội mất khoảng 16 phút 37 giây, chưa tính đếm ngược hoặc nghỉ.
- Góc dưới bên trái hiển thị thời gian tụng của biến hiện tại và thời gian còn lại theo tốc độ đã chọn. Khi hết bài, bấm **Xong 1 biến** rồi **Hoàn thành** để ghi nhận. Tiến độ lưu riêng trên từng thiết bị và trình duyệt.
- Bấm **Trôi theo câu** để đổi sang **Tự cuộn** hoặc **Lật trang**. Chế độ đọc bài này được ghi nhớ riêng.

## Lễ lạy trên web

Mở [Hồng Danh Sám Hối 35 Vị Phật](https://lich-dung-su-nguyenhien.pages.dev/lich#kinh-phat/hong-danh-35) hoặc [Hồng Danh Bảo Sám 88 Vị Phật](https://lich-dung-su-nguyenhien.pages.dev/lich#kinh-phat/hong-danh-88) trong **Kinh Phật**. Mỗi lần vào một trong hai bài, ứng dụng chọn **Theo khuôn mặt** nếu thiết bị hỗ trợ. Ứng dụng chỉ yêu cầu quyền dùng camera khi bạn bắt đầu lễ theo khuôn mặt. Có thể chọn **Hẹn giờ** trong cài đặt, kể cả khi chưa cấp quyền.

### Lời phát nguyện

Cả hai bài đều mở bằng lời phát nguyện để bạn tự đọc. Dòng đảnh lễ ghi đúng số vị và tên bài đã chọn. Bạn có thể tự xưng hoặc nhập tên và pháp danh. Ứng dụng xóa hai ô khi rời trang phát nguyện, không lưu tên hoặc pháp danh vào tiến độ.

- Chọn **Bắt đầu lễ** khi đọc xong. Nếu còn dang dở, chọn **Tiếp tục lễ** để trở về đúng vị đã lưu. Thời gian đọc lời nguyện không tính vào thời gian lễ.
- Chọn **Xem danh hiệu** để xem từng vị khi chưa muốn bật camera hay hẹn giờ.
- Để đọc lại, mở **Cài đặt lễ lạy** và chọn **Đọc lời phát nguyện**. Khi lễ xong, bấm **Lạy lại** để trở về trang phát nguyện.

### Hồng Danh Bảo Sám 88 Vị Phật

Tranh trong [album của Thích Quảng Tịnh](https://www.facebook.com/media/set?vanity=thichquangtinh.edu.vn&set=a.4459523694112086) do Phật tử Thành Phương phục chế. Danh hiệu và giọng đọc giữ theo [bản Hiếu Giang Ni Tự](https://hieugiang.net/HinhPhatGiao/88ViPhat_01.php). Mỗi ảnh trong 88 vị và ảnh A Di Đà có kích thước 1.313 × 1.875 px. Một số danh hiệu có cách phiên âm khác trên tranh. Vị 6 là Ma Ni Tràng Phật, vị 9 là Ma Ni Tràng Đăng Quang Phật. Bài bắt đầu với Phổ Quang Phật và kết thúc với Bảo Liên Hoa Thiện Trụ Ta La Thọ Vương Phật. Sau 88 vị chính, hai trang cuối lần lượt là Pháp Giới Tạng Thân A Di Đà Phật và Dược Sư Lưu Ly Quang Vương Phật. Hai trang này được bật sẵn, có thể tắt ở mục **Hai trang sau 88 vị**. Tranh Dược Sư do người dùng cung cấp.

- Mỗi trang hiển thị một vị. Bấm **Vị 01 / 88** để tìm nhanh hoặc vuốt ngang để xem từng vị. Lễ lần lượt đủ 88 vị chính sẽ ghi một lượt, kể cả khi đã chọn đọc thêm phụ lục. Nhảy đến vị cuối sẽ không tự cộng lượt.
- Chọn **Đọc danh hiệu** và **Chuông sau mỗi vị** để nghe máy đọc rồi ngân một tiếng chuông. Nếu đã lạy trong lúc máy đọc, ứng dụng chờ chuông ngân hết trước khi chuyển sang vị kế tiếp.
- Hình của bài 88 vị được đóng gói sẵn trong APK. Bản web tải lần lượt hình đang xem và hình kế tiếp từ cùng trang lịch. Vị trí, thời gian và số lượt lưu riêng cho từng bài trên thiết bị đang dùng.

### Cách dùng chung

- Bật **Đọc danh hiệu** và **Chuông sau mỗi vị** để nghe một tiếng chuông từ tệp MP3 tích hợp khi máy đọc xong mỗi danh hiệu. Bản ghi dài khoảng 4,15 giây. Khi hẹn giờ, thời gian lạy bắt đầu sau phần đọc. Nếu tự đọc hoặc máy thiếu giọng Việt, chuông vang khi hết giờ của từng vị hoặc khi camera ghi nhận một lạy. Không có chuông phụ lúc hết bài.
- **Hẹn giờ** mặc định 15 giây mỗi vị, chỉnh được từ 5 đến 60 giây. Có thể đo thời gian một lạy. Các trang phụ lục tùy chọn không cộng vào số lượt.
- **Theo khuôn mặt** dùng camera trước hoặc webcam. Bấm **Bắt đầu lễ** hoặc **Tiếp tục lễ** và cho phép dùng camera. Đặt camera ngang tầm mặt, đủ sáng, chỉ một người trong khung hình. Chờ **Sẵn sàng lạy** rồi hãy cúi. Máy cần thấy một mặt trong 0,9 giây, khuất ít nhất 1,2 giây và thấy lại một mặt trong 0,7 giây trước khi chuyển. Quay đi lâu có thể bị tính nhầm. Nếu cúi mà máy vẫn thấy mặt, chỉnh góc camera hoặc dùng hẹn giờ.
- Bấm **Tạm dừng**, mở cài đặt, chuyển sang thẻ trình duyệt khác hoặc rời bài để tắt camera. Nhịp, vị trí, thời gian và lượt hoàn tất lưu theo trình duyệt.
- Riêng bài 35 vị trên web dùng một hình minh họa chung. Nếu có gói JSON chứa bộ ảnh và lời lễ riêng, chọn **Mở gói ảnh và lời lễ** trong cài đặt. Gói lưu trong IndexedDB của trình duyệt. Chọn **Dùng lại ảnh chung** để gỡ. Không tải gói cá nhân lên kho mã nguồn.
- Cần mở bản web qua HTTPS để dùng camera. Tệp HTML tải riêng vẫn có chế độ hẹn giờ. Camera dùng một Web Worker cùng tên miền, chỉ tải khi bắt đầu chế độ khuôn mặt. Ảnh từ camera chỉ được xử lý trong bộ nhớ máy, không lưu và không gửi qua mạng. Không nhận diện danh tính hay thu âm.

## Kiểm tra bản web

Chạy `python3 build.py` để xác minh chữ ký và dựng toàn bộ trang, sau đó chạy `node tests/bow-gate.cjs` để thử quy tắc chuyển vị. Có thể dùng `python3 -m http.server --bind 127.0.0.1 --directory public 8080` và mở `http://127.0.0.1:8080/lich.html#kinh-phat/hong-danh-35` trên máy phát triển. Khi thay đổi mã hay mô hình xử lý camera, đổi tên tệp worker ở cả build.py và kinh/camera.js để tránh dùng bộ nhớ đệm cũ.
