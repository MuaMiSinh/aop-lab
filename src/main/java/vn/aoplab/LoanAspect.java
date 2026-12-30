package vn.aoplab;

import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.*;
import org.springframework.stereotype.Component;

@Aspect
@Component
public class LoanAspect {
    @Pointcut("execution(* vn.aoplab.AopLoanService.borrow(..)) && args(loan)")
    public void borrowing(Loan loan) {}

    @Around("borrowing(loan)")
    public Object time(ProceedingJoinPoint call, Loan loan) throws Throwable {
        loan.trace.start("Around →");
        try {
            return call.proceed();
        } finally {
            loan.trace.finish("← Around");
        }
    }

    @Before("borrowing(loan)")
    public void check(Loan loan) {
        loan.trace.add("Before", "Kiểm tra thẻ bạn đọc.");
        loan.requireMember();
    }

    @AfterReturning(value = "borrowing(loan)", returning = "receipt")
    public void success(Loan loan, String receipt) {
        loan.trace.add("After Returning", receipt);
    }

    @AfterThrowing(value = "borrowing(loan)", throwing = "error")
    public void failure(Loan loan, IllegalStateException error) {
        loan.trace.add("After Throwing", error.getMessage());
    }

    @After("borrowing(loan)")
    public void end(Loan loan) {
        loan.trace.add("After", "Kết thúc xử lý mượn sách.");
    }
}
