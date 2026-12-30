package vn.aoplab;

import org.springframework.stereotype.Service;

@Service
public class PlainLoanService {
    public String borrow(Loan loan) {
        loan.trace.start("Bắt đầu đo");
        boolean entered = false;
        try {
            loan.trace.add("Kiểm tra quyền", "Kiểm tra thẻ bạn đọc.");
            loan.requireMember();
            entered = true;
            String receipt = loan.checkout();
            loan.trace.add("Ghi kết quả", receipt);
            return receipt;
        } catch (IllegalStateException error) {
            loan.trace.add("Ghi lỗi", error.getMessage());
            throw error;
        } finally {
            if (entered) {
                loan.trace.add("Kết thúc", "Kết thúc xử lý mượn sách.");
            }
            loan.trace.finish("Dừng đo");
        }
    }
}
