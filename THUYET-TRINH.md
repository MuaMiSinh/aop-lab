# Mượn sách với Spring AOP

[Thẻ nhắc ba tình huống](output/pdf/The-nhac-vach-cam-AOP.pdf) · [Kịch bản đầy đủ](output/pdf/Kich-ban-thuyet-trinh-AOP.pdf) · [Bản Word](output/documents/Kich-ban-thuyet-trinh-AOP.docx) · [Mở demo](http://127.0.0.1:8090/)

Để học kỹ phần **So sánh mã**, mở [bản luyện nói có tô sáng từng đoạn](LUYEN-NOI.html) hoặc [bản in kèm bảng đối chiếu số dòng](output/pdf/AOP-Lab-So-sanh-ma.pdf). Khi tập, dùng chế độ **Xem chi tiết**. Khi nói trước lớp, ưu tiên dòng 14 bên trái, dòng 8 bên phải, dòng 26 của LoanAspect và dòng 24 của Loan.

## Chuẩn bị trước khi nói

1. Mở [AOP Lab](http://127.0.0.1:8090/). Nếu chưa vào được, nhấp đúp **Chay-demo.cmd**, đợi dòng `Started AopLabApplication` rồi mở lại trang.
2. Bấm **Trình chiếu**, chọn **So sánh mã**. Tìm sẵn dòng `loan.checkout()` được tô màu ở cả hai cột.
3. Khi sang **Thực hành**, chọn tình huống là chương trình đã chạy cả hai phiên bản. Dòng ở cuối khung là kết quả cuối cùng. Nhấn **←** hoặc **→** để chỉ từng dòng lệnh theo nhịp nói. Để tới nhanh dòng chính của một bước, bấm trực tiếp vào bước đó hoặc giữ **Shift** khi nhấn phím mũi tên.
4. Nếu muốn phát tự động, chọn tốc độ **0,25×** cạnh tên tệp rồi bấm **Chạy demo**. Chỉ vào LoanAspect.java dòng 17 và nói “Đến đây, chương trình gọi proceed() để đi kiểm tra thẻ. Lát nữa chúng ta sẽ quay lại dòng 19 để dừng đồng hồ.” Bấm **Tạm dừng** khi cần giải thích và **Tiếp tục** khi đã nói xong. Nhấn **Esc** để thoát toàn màn hình.

## Lời thoại theo từng dòng trong Thực hành

Chọn tình huống và nhìn tên tệp phía trên vạch cam. Dòng 15 đã sáng. Nói câu đầu rồi mới nhấn **→**. Chữ **Dừng** gợi ý lúc nên cho lớp quan sát. Nếu quên nhịp, nhấn **←** để xem lại một lệnh. Hai mũi tên cạnh **Luồng thực thi** sẽ nhảy cả bước.

Mỗi hàng dưới đây ứng với một lần vạch cam dừng khi phát lại theo nhật ký. Số dòng là số trong tệp đang mở. Java đã chạy xong, nên kết quả cuối đã có sẵn dưới danh sách.

### 1. Thành công

Chọn **Thành công**. Chỉ vào **Bạn đọc · Còn 1 bản** rồi hỏi “Dòng nào thực sự làm số sách giảm?”

| Lần | Tệp và dòng | Chỉ vào | Nói với lớp |
|---|---|---|---|
| 1 | LoanAspect.java · 15 | `loan.trace.start` | “Ta bắt đầu bấm giờ. Nhật ký cũng ghi lại lúc nhận yêu cầu mượn sách.” |
| 2 | LoanAspect.java · 17 | `call.proceed()` | “Đến proceed, Around tạm chờ. Spring đi kiểm tra thẻ rồi mới cho mượn.” |
| 3 | LoanAspect.java · 25 | `trace.add` → `"Before"` | “Đến bước kiểm tra thẻ. Dòng này mới ghi tên bước vào nhật ký.” |
| 4 | LoanAspect.java · 26 | `loan.requireMember()` | “Đây là lệnh yêu cầu kiểm tra thẻ. Mình cùng xem điều kiện ở tệp tiếp theo.” |
| 5 **Dừng** | Loan.java · 14 | `!` → `member` | “Dấu chấm than có nghĩa là phủ định. Bạn này có thẻ nên bỏ qua dòng báo lỗi.” |
| 6 | AopLoanService.java · 8 | `loan.checkout()` | “Đã qua kiểm tra thẻ. Bây giờ hàm mượn mới gọi checkout để xử lý sách.” |
| 7 | Loan.java · 20 | `trace.add` → `copies` | “Ta ghi lại số sách trước khi mượn. Trên kệ còn một bản.” |
| 8 | Loan.java · 21 | `copies == 0` | “Hai dấu bằng dùng để so sánh. Kệ còn một bản nên điều kiện hết sách sai.” |
| 9 **Dừng** | Loan.java · 24 | `copies--` | “Hai dấu trừ lấy bớt một bản. Chính lúc này số sách giảm từ một xuống không.” |
| 10 | Loan.java · 25 | `return` → `Đã cho mượn` | “Cho mượn xong, hàm trả về thông báo thành công.” |
| 11 | LoanAspect.java · 31 | `"After Returning"` → `receipt` | “AfterReturning nhận thông báo vừa trả về qua biến receipt rồi ghi vào nhật ký.” |
| 12 | LoanAspect.java · 41 | `"After"` | “After ghi nhận phần xử lý mượn đã kết thúc.” |
| 13 | LoanAspect.java · 19 | `loan.trace.finish` | “Ta quay về Around. Lệnh finish trong finally dừng đồng hồ và tính thời gian đã trôi qua.” |

Sau lần 5, hỏi “Vạch cam có xuống dòng 15 không?” Khi tới lần 9, chỉ hai dấu trừ ở dòng 24. Cuối lượt, chỉ **Còn 0 bản** rồi hỏi “Nếu kệ trống từ đầu thì kết quả có giống thế này không?”

### 2. Hết sách

Chọn **Hết sách**. Chỉ vào **Bạn đọc · Còn 0 bản**. “Người mượn vẫn có thẻ. Các bạn đoán ta sẽ dừng lúc kiểm tra thẻ hay lúc kiểm tra kệ?”

| Lần | Tệp và dòng | Chỉ vào | Nói với lớp |
|---|---|---|---|
| 1 | LoanAspect.java · 15 | `loan.trace.start` | “Bắt đầu đo lượt mới. Lần này trên kệ đã hết sách.” |
| 2 | LoanAspect.java · 17 | `call.proceed()` | “Spring tiếp tục xử lý. Các bạn đoán ta sẽ dừng ở thẻ hay ở kệ sách?” |
| 3 | LoanAspect.java · 25 | `"Before"` | “Ta vẫn ghi nhận bước kiểm tra quyền trước khi xem sách.” |
| 4 | LoanAspect.java · 26 | `loan.requireMember()` | “Chương trình gọi lại đúng hàm kiểm tra thẻ vừa thấy.” |
| 5 | Loan.java · 14 | `!member` | “Bạn này vẫn có thẻ, nên điều kiện từ chối vẫn sai.” |
| 6 **Dừng** | AopLoanService.java · 8 | `loan.checkout()` | “Lời gọi đã vào hàm mượn. Vậy nếu thất bại thì lý do nằm ở đâu?” |
| 7 | Loan.java · 20 | `trace.add` → `copies` | “Ta đọc số bản ngay trước khi mượn. Lần này kệ đã trống từ đầu.” |
| 8 | Loan.java · 21 | `copies == 0` | “Lần này số bản bằng không. Điều kiện đúng nên ta đi vào nhánh báo lỗi.” |
| 9 **Dừng** | Loan.java · 22 | `throw` → `IllegalStateException` | “Hàm báo hết sách rồi dừng. Nó bỏ qua cả lệnh trừ sách lẫn thông báo thành công.” |
| 10 | LoanAspect.java · 36 | `"After Throwing"` → `error.getMessage()` | “Spring gọi AfterThrowing. Ta lấy lời báo hết sách từ lỗi rồi ghi vào nhật ký.” |
| 11 | LoanAspect.java · 41 | `"After"` | “Dù hết sách, ta đã vào phần xử lý mượn nên vẫn có bước ghi kết thúc.” |
| 12 | LoanAspect.java · 19 | `loan.trace.finish` | “Ta về lại Around để dừng đo. Kệ vẫn trống, vì không có cuốn nào được mượn.” |

Từ dòng 21, hỏi “Vạch cam sẽ đến dòng 22 hay 24?” Chỉ **Loan.java dòng 22**, từ `throw` sang `IllegalStateException`. Nhấn **→** một lần để chỉ dòng 36 ghi lỗi. Cuối lượt, phân biệt **LoanAspect.java dòng 19** dừng đo với **Loan.java dòng 22** báo hết sách.

### 3. Thiếu quyền

Chọn **Thiếu quyền**. Chỉ vào **Khách · Còn 1 bản**. “Có sách trên kệ, nhưng khách có được đi tới bước mượn không?”

| Lần | Tệp và dòng | Chỉ vào | Nói với lớp |
|---|---|---|---|
| 1 | LoanAspect.java · 15 | `loan.trace.start` | “Bắt đầu đo trước khi kiểm tra thẻ. Lượt này người mượn là khách.” |
| 2 | LoanAspect.java · 17 | `call.proceed()` | “Spring chuyển sang bước tiếp theo. Liệu ta có đi đến kệ sách không?” |
| 3 | LoanAspect.java · 25 | `"Before"` | “Nhật ký cho thấy ta đã tới bước kiểm tra quyền.” |
| 4 | LoanAspect.java · 26 | `loan.requireMember()` | “Chương trình yêu cầu kiểm tra xem người này có thẻ bạn đọc không.” |
| 5 | Loan.java · 14 | `!` → `member` | “Khách không có thẻ, nên điều kiện này đúng. Lần này ta đi xuống dòng báo lỗi.” |
| 6 **Dừng** | Loan.java · 15 | `throw` → `SecurityException` | “Khách bị từ chối ngay lúc kiểm tra thẻ. Ta chưa vào thân hàm mượn.” |
| 7 | LoanAspect.java · 19 | `loan.trace.finish` | “Ta quay thẳng về finally để dừng đồng hồ. Sách còn nguyên một bản.” |

Ở Loan.java dòng 15, hỏi “Có đi qua checkout không?” Nhấn **→**, chỉ `trace.finish` và ba hàng ở cột trái. “Ta dừng ngay khi kiểm tra thẻ. Chưa có cuốn nào rời kệ.” Chuyển sang **So sánh mã** và chỉ **Còn 1 bản** ở cả hai cột nhật ký.

**Kết bài.** “Cả ba lượt đều có bước đo thời gian và kiểm tra thẻ. Hai lượt đủ quyền mới vào phần mượn, và chỉ một lượt thực sự trừ sách. AOP cho phép tách những việc dùng chung ra khỏi thân hàm mượn và để Spring gọi đúng lúc.”

## Kịch bản ba phút

[Tờ nhắc rút gọn để in](output/pdf/AOP-Lab-Thuyet-trinh.pdf)

Chữ đậm là thao tác. Phần trong ngoặc kép là lời gợi ý. Khi nói, bạn chỉ cần nhớ câu hỏi “Ai kiểm tra thẻ?” rồi dùng ba tình huống để trả lời.

### 0:00 | Mở đầu

**Mở So sánh mã. Đặt câu hỏi rồi chờ lớp trả lời vài giây.**

“Giả sử trên kệ còn đúng một cuốn sách. Em đến thư viện nhưng chưa có thẻ bạn đọc. Theo các bạn, em có mượn được không? Trong ví dụ này, thư viện chỉ cho bạn đọc có thẻ mượn sách.”

### 0:25 | Hai cách viết

**Chỉ vào dòng loan.checkout() ở hai cột.**

“Bên trái, hàm mượn sách còn phải kiểm tra quyền, ghi nhật ký và đo thời gian. Bên phải, hàm chỉ còn một dòng gọi xử lý mượn. Vậy ai kiểm tra thẻ? Với AOP, ta tách việc kiểm tra ra một chỗ riêng để Spring gọi đúng lúc.”

### 1:00 | Thành công

**Chọn Thực hành, chọn Thành công, bấm lần lượt bước 2, 3 và 4.**

“Ở bước 2, các bạn thấy @Before trong LoanAspect.java. Đây chính là chỗ kiểm tra thẻ. Bạn đọc đủ quyền nên đến bước 3, hệ thống kiểm tra kệ. Dòng copies-- giảm số sách từ một xuống không. Bước 4 ghi nhận đã cho mượn.”

### 1:35 | Hết sách

**Chọn Hết sách. Chỉ vào bước 3, rồi bấm bước 4.**

“Bạn đọc vẫn có thẻ nên qua được bước 2. Đến bước 3, kệ đã trống. Lần này bước 4 ghi lỗi hết sách thay cho thông báo thành công. Nếu còn sách mà người mượn lại là khách thì sao?”

### 2:00 | Thiếu quyền

**Chọn Thiếu quyền. Bấm bước 2 và chỉ vào dòng Còn 1 bản.**

“Các bạn còn thấy bước checkout() không? Khách bị chặn ngay khi kiểm tra quyền, trước khi hệ thống kiểm tra kệ. Sách vẫn còn nguyên. Ba bước ở đây là bắt đầu đo, kiểm tra quyền rồi dừng đo.”

### 2:35 | Kết luận

**Mở So sánh mã, kéo xuống Nhật ký hai phiên bản.**

“Cả hai cách đều từ chối khách và giữ nguyên một cuốn sách. Đây là ý chính của lập trình hướng lát cắt, hay AOP. Ta có thể tách những việc dùng chung như kiểm tra quyền, ghi nhật ký và đo thời gian để hàm mượn sách tập trung vào việc mượn.”

## Sáu bước trên màn hình

| Bước | Tên trong demo | Cách nói dễ hiểu |
|---|---|---|
| 1 | @Around | Bật đồng hồ trước khi xử lý yêu cầu. |
| 2 | @Before | Kiểm tra quyền, giống như kiểm tra thẻ bạn đọc. |
| 3 | checkout() | Kiểm tra kệ. Chỉ trừ một cuốn nếu còn sách. |
| 4 | @AfterReturning | Ghi kết quả khi mượn thành công. |
| 4 | @AfterThrowing | Ghi lỗi khi hết sách. Đây là bước 4 của nhánh khác. |
| 5 | @After | Ghi nhận đã ra khỏi phần xử lý mượn sách. |
| 6 | @Around | Dừng đồng hồ. Khi thiếu quyền, đây là bước 3. |

Hai dòng ở bước 4 là hai khả năng khác nhau. Trong mỗi lượt mượn đủ quyền, chỉ một trong hai dòng này xuất hiện. Ở ca thiếu quyền, chương trình bỏ qua cả hai.

## Nếu giảng viên hỏi thêm

### Tại sao gọi là “lát cắt”?

Việc ghi nhật ký có thể xuất hiện khi mượn, trả hoặc gia hạn sách. AOP cho phép viết quy tắc ghi nhật ký ở một nơi rồi chọn các hàm cần áp dụng. Demo này chỉ chạy chức năng mượn sách.

### Phần kiểm tra quyền nằm ở đâu?

Trong **So sánh mã**, mở **LoanAspect.java**. Tìm `@Before` và chỉ vào `loan.requireMember()`. Spring gọi đoạn này trước khi vào hàm mượn. Quy tắc kiểm tra bạn đọc nằm trong `Loan.java`.

### Vì sao có hai dòng @Around?

Đó là hai thời điểm của cùng một đoạn mã. Trước `proceed()`, chương trình bắt đầu đo. Trong `finally`, chương trình dừng đo dù yêu cầu thành công hay gặp lỗi.

### Vì sao thiếu quyền không chạy @AfterThrowing hay @After?

Trong demo này, `@Before` ném lỗi từ chối quyền trước khi đi vào phần có hai bước đó. Ngoài ra, `@AfterThrowing` ở đây chỉ nhận `IllegalStateException` do hết sách. Lỗi thiếu quyền là `SecurityException`.

### AOP có làm chương trình nhanh hơn không?

Một lượt đo chưa đủ để kết luận. Lợi ích thấy rõ ở đây là hàm mượn ngắn hơn và phần dùng chung có chỗ riêng. Đổi lại, muốn hiểu toàn bộ luồng chạy, ta cần đọc cả dịch vụ và lớp chứa các lát cắt.

## Năm từ khi cần giải thích kỹ thuật

| Từ | Câu hỏi dễ nhớ | Ví dụ trong demo |
|---|---|---|
| Aspect | Gom các việc dùng chung ở đâu? | Lớp `LoanAspect`. |
| Pointcut | Chọn hàm nào? | Chọn `AopLoanService.borrow(...)`. |
| Advice | Làm gì, vào lúc nào? | `@Before` kiểm tra quyền trước khi mượn. |
| Join point | Đang nói tới điểm thực thi nào? | Một lần thực thi phương thức `borrow()` của dịch vụ AOP. |
| Proxy | Ai nhận lời gọi trước dịch vụ? | Đối tượng đại diện do Spring tạo, gọi các Advice phù hợp và chuyển tiếp nếu được phép. |

## Khi quên lời

Nhìn ba nút trên màn hình và nhắc lại “Đủ quyền, còn sách thì cho mượn. Đủ quyền, hết sách thì báo hết. Thiếu quyền thì dừng trước khi kiểm tra kệ.” Sau đó kết lại bằng câu “AOP giúp tách các việc dùng chung ra khỏi hàm mượn sách.”
