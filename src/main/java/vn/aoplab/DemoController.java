package vn.aoplab;

import java.util.List;
import java.util.function.Function;
import org.springframework.web.bind.annotation.*;

@RestController
public class DemoController {
    public enum Scenario {
        SUCCESS(true, 1), EMPTY(true, 0), DENIED(false, 1);

        final boolean member;
        final int copies;

        Scenario(boolean member, int copies) {
            this.member = member;
            this.copies = copies;
        }
    }

    public record Result(String outcome, String message, int remaining,
                         long elapsedNanos, List<RunTrace.Event> events) {}
    public record Input(boolean member, int copies) {}
    public record Comparison(Input input, Result plain, Result aop) {}

    private final PlainLoanService plain;
    private final AopLoanService aop;

    public DemoController(PlainLoanService plain, AopLoanService aop) {
        this.plain = plain;
        this.aop = aop;
    }

    @PostMapping("/api/runs/{scenario}")
    public Comparison compare(@PathVariable Scenario scenario) {
        // Tham chiếu aop do Spring cấp trỏ tới proxy của AopLoanService.
        return new Comparison(new Input(scenario.member, scenario.copies),
                run(scenario, plain::borrow), run(scenario, aop::borrow));
    }

    private Result run(Scenario scenario, Function<Loan, String> borrow) {
        Loan loan = new Loan(scenario.member, scenario.copies);
        String outcome;
        String message;
        try {
            message = borrow.apply(loan);
            outcome = "SUCCESS";
        } catch (SecurityException denied) {
            message = denied.getMessage();
            outcome = "DENIED";
        } catch (IllegalStateException empty) {
            message = empty.getMessage();
            outcome = "EMPTY";
        }
        return new Result(outcome, message, loan.copies(), loan.trace.elapsedNanos(), loan.trace.events());
    }
}
