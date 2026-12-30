package vn.aoplab;

public class Loan {
    final RunTrace trace = new RunTrace();
    private final boolean member;
    private int copies;

    public Loan(boolean member, int copies) {
        this.member = member;
        this.copies = copies;
    }

    public void requireMember() {
        if (!member) {
            throw new SecurityException("Khách chưa có quyền mượn sách.");
        }
    }

    public String checkout() {
        trace.add("Nghiệp vụ", "Số bản trước khi mượn: " + copies);
        if (copies == 0) {
            throw new IllegalStateException("Sách đã hết bản để mượn.");
        }
        copies--;
        return "Đã cho mượn một bản sách.";
    }

    public int copies() { return copies; }
}
