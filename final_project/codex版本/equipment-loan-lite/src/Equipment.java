public class Equipment {
    private final String id;
    private String borrowerId;

    // 固定測試資料用空字串表示器材可借。
    public Equipment(String id, String borrowerId) {
        this.id = id;
        this.borrowerId = borrowerId;
    }

    public String getId() {
        return id;
    }

    public String getBorrowerId() {
        return borrowerId;
    }

    public boolean isAvailable() {
        return borrowerId.isEmpty();
    }

    public void assignTo(String studentId) {
        borrowerId = studentId;
    }
}
