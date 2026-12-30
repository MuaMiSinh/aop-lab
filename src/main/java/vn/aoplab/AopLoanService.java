package vn.aoplab;

import org.springframework.stereotype.Service;

@Service
public class AopLoanService {
    public String borrow(Loan loan) {
        return loan.checkout();
    }
}
