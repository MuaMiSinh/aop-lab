package vn.aoplab;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.springframework.aop.support.AopUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class DemoTest {
    @Autowired MockMvc http;
    @Autowired DemoController controller;
    @Autowired PlainLoanService plain;
    @Autowired AopLoanService aop;

    @Test
    void onlyAopServiceIsProxied() {
        assertThat(AopUtils.isAopProxy(plain)).isFalse();
        assertThat(AopUtils.isAopProxy(aop)).isTrue();
    }

    @ParameterizedTest
    @EnumSource(DemoController.Scenario.class)
    void sameOutcomeAndActualAdviceOrder(DemoController.Scenario scenario) {
        var comparison = controller.compare(scenario);
        var advised = comparison.aop();
        var manual = comparison.plain();
        assertThat(advised.outcome()).isEqualTo(scenario.name()).isEqualTo(manual.outcome());
        assertThat(advised.message()).isEqualTo(manual.message());
        int remaining = scenario == DemoController.Scenario.DENIED ? 1 : 0;
        assertThat(advised.remaining()).isEqualTo(remaining).isEqualTo(manual.remaining());
        assertThat(advised.elapsedNanos()).isNotNegative();
        assertThat(manual.elapsedNanos()).isNotNegative();

        String[] expected = switch (scenario) {
            case SUCCESS -> new String[]{"Around →", "Before", "Nghiệp vụ", "After Returning", "After", "← Around"};
            case EMPTY -> new String[]{"Around →", "Before", "Nghiệp vụ", "After Throwing", "After", "← Around"};
            case DENIED -> new String[]{"Around →", "Before", "← Around"};
        };
        assertThat(advised.events()).extracting(RunTrace.Event::step).containsExactly(expected);
        assertThat(manual.events()).hasSameSizeAs(advised.events());
        String[] direct = switch (scenario) {
            case SUCCESS -> new String[]{"Bắt đầu đo", "Kiểm tra quyền", "Nghiệp vụ", "Ghi kết quả", "Kết thúc", "Dừng đo"};
            case EMPTY -> new String[]{"Bắt đầu đo", "Kiểm tra quyền", "Nghiệp vụ", "Ghi lỗi", "Kết thúc", "Dừng đo"};
            case DENIED -> new String[]{"Bắt đầu đo", "Kiểm tra quyền", "Dừng đo"};
        };
        assertThat(manual.events()).extracting(RunTrace.Event::step).containsExactly(direct);
        if (scenario != DemoController.Scenario.DENIED) {
            assertThat(advised.events().get(3).detail()).isEqualTo(advised.message());
            assertThat(manual.events().get(3).detail()).isEqualTo(manual.message());
        }
        assertThat(comparison.input().member()).isEqualTo(scenario != DemoController.Scenario.DENIED);
        assertThat(comparison.input().copies()).isEqualTo(scenario == DemoController.Scenario.EMPTY ? 0 : 1);
    }

    @Test
    void guestCannotReachTheShelfEvenWhenItIsEmpty() {
        Loan first = new Loan(false, 0);
        Loan second = new Loan(false, 0);
        assertThatThrownBy(() -> aop.borrow(first)).isInstanceOf(SecurityException.class);
        assertThat(second.trace.events()).isEmpty();
        assertThatThrownBy(() -> plain.borrow(second)).isInstanceOf(SecurityException.class);
        assertThat(first.trace.events()).extracting(RunTrace.Event::step)
                .containsExactly("Around →", "Before", "← Around");
        assertThat(second.trace.events()).extracting(RunTrace.Event::step)
                .containsExactly("Bắt đầu đo", "Kiểm tra quyền", "Dừng đo");
    }

    @Test
    void repeatedRunsDoNotShareInventoryOrLogs() throws Exception {
        for (int i = 0; i < 2; i++) {
            http.perform(post("/api/runs/SUCCESS"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.input.copies").value(1))
                    .andExpect(jsonPath("$.plain.remaining").value(0))
                    .andExpect(jsonPath("$.aop.remaining").value(0))
                    .andExpect(jsonPath("$.aop.events.length()").value(6))
                    .andExpect(jsonPath("$.plain.events.length()").value(6));
        }
    }

    @Test
    void rejectsUnknownScenario() throws Exception {
        http.perform(post("/api/runs/UNKNOWN")).andExpect(status().isBadRequest());
    }
}
