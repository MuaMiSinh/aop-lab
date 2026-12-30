# AOP Lab · Lập trình hướng lát cắt

Trong một lượt mượn sách, phần nào quyết định có trừ số sách trên kệ? Phần nào kiểm tra quyền, ghi nhật ký và đo thời gian? Demo chạy hai dịch vụ Java với cùng đầu vào để trả lời hai câu hỏi này.

## Chạy trên Windows

1. Giải nén cả thư mục nếu dùng gói ZIP. Máy cần có Java 17 trở lên. Gói có sẵn JAR và tài nguyên giao diện, không cần Internet khi trình diễn.
2. Nhấp đúp **Chay-demo.cmd**. Khi cửa sổ hiện `Started AopLabApplication`, mở [http://127.0.0.1:8090/](http://127.0.0.1:8090/). Nếu trang đã mở được, dùng luôn phiên đang chạy.
3. Giữ cửa sổ chạy Java mở trong lúc trình bày. Nhấn **Ctrl+C** trong cửa sổ đó để dừng. Nếu cổng 8090 đang được ứng dụng khác dùng, chạy `java -jar target/aop-lab-1.0.0.jar --server.port=8091` và mở [cổng 8091](http://127.0.0.1:8091/).

Ứng dụng chỉ lắng nghe trên máy hiện tại. Mở trang qua địa chỉ trên để trình duyệt gọi được Spring. Không mở trực tiếp tệp HTML.

## Thao tác

- **Thực hành** tự chạy cả hai dịch vụ khi mở trang hoặc đổi tình huống. Kết quả dưới danh sách là kết quả cuối của lượt chạy. Sau khi Java chạy xong, giao diện dựa vào nhật ký Spring và kết quả để minh họa các dòng lệnh tương ứng. Các dòng khai báo, dấu ngoặc và nhánh không đi qua sẽ được bỏ qua.
- **Chạy demo** chạy một lượt mới rồi phát lại từng lệnh. Bấm **Tạm dừng** để giải thích và **Tiếp tục** để phát từ vị trí đang xem. Chọn **0,25×** khi cần nói chậm, **0,5×**, **1×** hoặc **2×** để thay đổi nhịp phát. Tốc độ phát không ảnh hưởng đến thời gian đo ở Java.
- Nhấn **←** hoặc **→** hay bấm hai mũi tên cạnh số dòng để lùi hoặc tiến một lệnh. Thao tác này tạm dừng phát tự động. Giữ thêm **Shift** khi dùng phím mũi tên hoặc chọn một bước ở **Luồng thực thi** để tới lệnh chính của bước đó.
- Bấm hoặc kéo trên thanh **Lệnh** để tạm dừng tại lệnh muốn xem. Mỗi chấm ứng với một lệnh trong lượt phát lại. **Dòng** là số dòng trong tệp Java đang mở, còn **Bước** là vị trí trong nhật ký Spring. Trên điện thoại, thanh phát nằm phía trên mã.
- Trong `LoanAspect.java`, chỉ lần lượt vào dòng 15 (bắt đầu đo), 17 (gọi `proceed()`), rồi 25–26 (ghi bước kiểm tra và gọi kiểm tra thẻ). Khi luồng bên trong kết thúc, vạch cam quay lại dòng 19 (dừng đo trong `finally`). **Trình chiếu** mở toàn màn hình, **Esc** để thoát.
- **So sánh mã** đặt hai hàm `borrow()` cạnh nhau. Mở `LoanAspect.java` để xem các Advice, rồi kéo xuống bảng nhật ký để đối chiếu kết quả thực tế.
- **Khái niệm** giải thích Aspect, Join point, Pointcut, Advice và Proxy bằng chính ví dụ này.

Xem [kịch bản đầy đủ](output/pdf/Kich-ban-thuyet-trinh-AOP.pdf) hoặc [bản Word để chỉnh sửa](output/documents/Kich-ban-thuyet-trinh-AOP.docx). Khi trình chiếu, dùng [ba trang nhắc theo vạch cam](output/pdf/The-nhac-vach-cam-AOP.pdf), mỗi trang một tình huống. [Bản hướng dẫn dạng văn bản](THUYET-TRINH.md) có đủ 32 lời thoại và phần trình bày rút gọn trong ba phút.

## Luyện nói phần So sánh mã

Mở [bản luyện nói](LUYEN-NOI.html) bằng trình duyệt. Bản này hoạt động ngoại tuyến. Chọn **Nói ngắn gọn** để tập theo 12 ý hoặc **Xem chi tiết** để đọc 26 lời giải thích. Phím **←** và **→** chuyển giữa các ý. Vùng tô màu đánh dấu những dòng cần chỉ trong demo. Có thể in [tài liệu giải thích bốn tệp Java](output/pdf/AOP-Lab-So-sanh-ma.pdf). Trang đầu có bảng đối chiếu số dòng giữa hai cách viết.

Nút **Mở demo** dẫn đến trang So sánh mã của máy chủ ở cổng 8090. Mã và nhật ký trong bản luyện nói là ví dụ tĩnh lấy từ phiên bản này. Nếu sửa mã nguồn, hãy kiểm tra lại số dòng trước khi trình bày.

| Tình huống | Đầu vào mỗi dịch vụ | Sự kiện cần chỉ ra | Số bản còn lại |
|---|---|---|---|
| Thành công | Bạn đọc, 1 bản | `checkout()` giảm số bản. `@AfterReturning` ghi kết quả. | 0 |
| Hết sách | Bạn đọc, 0 bản | `checkout()` ném ngoại lệ. `@AfterThrowing` ghi lỗi. | 0 |
| Thiếu quyền | Khách, 1 bản | `@Before` từ chối trước khi vào nghiệp vụ. `finally` của `@Around` vẫn dừng đo. | 1 |

Mỗi lượt dùng dữ liệu mới trong bộ nhớ. Hai dịch vụ nhận hai bản sao độc lập. Vai trò là dữ liệu giả lập và ứng dụng không quản lý tài khoản hay lưu giao dịch. Thời lượng phát lại chỉ để quan sát. Số mili giây trong bảng lấy từ `System.nanoTime()` trên máy chủ và không đủ để kết luận về hiệu năng.

## Tìm nhanh dòng cần chỉ

Trong **So sánh mã**, chỉ `loan.checkout()` ở dòng 14 bên trái và dòng 8 bên phải. Cả hai nhận một đối số `loan`. Mỗi lượt có một nhật ký riêng do `Loan` tạo. Bản trực tiếp dùng biến `entered` để ghi kết thúc nếu đã tới bước mượn. Bản AOP dùng năm Advice cùng quy tắc `borrowing(loan)`.

| Tình huống | Số lần vạch cam dừng | Điểm nên dừng để giải thích |
|---|---|---|
| Thành công | 13 | Loan.java dòng 24 trừ một bản. LoanAspect.java dòng 31 ghi thành công. |
| Hết sách | 12 | Loan.java dòng 22 báo lỗi. LoanAspect.java dòng 36 ghi lý do. |
| Thiếu quyền | 7 | Loan.java dòng 15 từ chối khách. Vạch cam quay về LoanAspect.java dòng 19 để dừng đo. |

## Đọc và sửa mã

Demo kế thừa ví dụ mượn sách của AOP Lab trong tài liệu học phần. Bản này thêm trình xem từng bước, đối chiếu nhật ký và chế độ trình chiếu. Spring Boot 3.5.14 dùng Spring AOP qua proxy. Các tệp Java hiển thị ở trình duyệt do Maven sao chép từ chính mã nguồn khi đóng gói.

| Tệp | Nội dung |
|---|---|
| [PlainLoanService.java](src/main/java/vn/aoplab/PlainLoanService.java) | Gọi trực tiếp các bước trong `try/catch/finally`. |
| [AopLoanService.java](src/main/java/vn/aoplab/AopLoanService.java) | Giao việc mượn sách cho `Loan.checkout()`. |
| [LoanAspect.java](src/main/java/vn/aoplab/LoanAspect.java) | Pointcut và năm loại Advice. |
| [Loan.java](src/main/java/vn/aoplab/Loan.java) | Kiểm tra vai trò và thực hiện quy tắc mượn. |
| [RunTrace.java](src/main/java/vn/aoplab/RunTrace.java) | Giữ sổ của một lượt mượn. start và finish ghi hai mốc và đo thời gian. |
| [DemoController.java](src/main/java/vn/aoplab/DemoController.java) | Nhận tình huống, tạo dữ liệu riêng, gọi hai dịch vụ và trả về kết quả. |
| [lab.js](src/main/resources/static/lab.js) | Đọc sự kiện, tìm và tô sáng đoạn mã tương ứng trong tệp Java. Nếu đổi tên sự kiện hoặc cấu trúc phương thức, kiểm tra lại `describe()` và `excerpt()`. |
| [DemoTest.java](src/test/java/vn/aoplab/DemoTest.java) | Kiểm tra proxy, luồng thực thi, kết quả, dữ liệu lặp lại và đầu vào không hợp lệ. |
| [playback.cjs](src/test/ui/playback.cjs) | Kiểm tra thứ tự các dòng và điều khiển phát lại. Khi demo đang chạy, dùng `node src/test/ui/playback.cjs` trên máy có Node.js và Playwright Chromium. |

Sau khi sửa mã, dừng bản đang chạy rồi đóng gói lại bằng JDK 17 trở lên. Maven Wrapper cần Internet ở lần đầu nếu máy chưa có các thư viện.

```powershell
.\mvnw.cmd package
.\Chay-demo.cmd
```

Để xem phản hồi của máy chủ khi đã khởi động, dùng PowerShell.

```powershell
Invoke-RestMethod -Method Post -Uri http://127.0.0.1:8090/api/runs/EMPTY | ConvertTo-Json -Depth 6
```

Có thể thay `EMPTY` bằng `SUCCESS` hoặc `DENIED`. Xem thêm tài liệu Spring về [AOP](https://docs.spring.io/spring-framework/reference/6.2/core/aop/introduction-defn.html) và [proxy](https://docs.spring.io/spring-framework/reference/core/aop/proxying.html). Giao diện dùng [Be Vietnam Pro](https://fonts.google.com/specimen/Be+Vietnam+Pro) theo [giấy phép SIL OFL](src/main/resources/static/fonts/OFL.txt).
