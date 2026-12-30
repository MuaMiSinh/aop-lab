package vn.aoplab;

import java.util.ArrayList;
import java.util.List;

public class RunTrace {
    public record Event(String step, String detail) {}

    private final List<Event> events = new ArrayList<>();
    private long startedAt;
    private long elapsedNanos;

    public void start(String step) {
        add(step, "Bắt đầu đo thời gian.");
        startedAt = System.nanoTime();
    }

    public void add(String step, String detail) {
        events.add(new Event(step, detail));
    }

    public void finish(String step) {
        elapsedNanos = System.nanoTime() - startedAt;
        add(step, "Dừng đồng hồ đo.");
    }

    public List<Event> events() {
        return List.copyOf(events);
    }

    public long elapsedNanos() {
        return elapsedNanos;
    }
}
