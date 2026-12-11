import java.util.ArrayList;

public class AcceptanceCheck {
    private static int passed;
    private static int total;

    public static void main(String[] args) {
        borrowLaptop();
        borrowCamera();
        rejectBorrowedEquipment();
        rejectStudentLimit();
        allowStaffLimit();
        rejectUnknownEquipment();
        checkRejectionPriority();
        returnOnDueDayAndBorrowAgain();
        returnLate();
        returnEarly();
        rejectInvalidReturn();
        queryInBorrowingOrder();
        queryByBorrowerId();
        queryEmptyList();
        borrowAndReturnProjector();
        System.out.println("通過 " + passed + " / " + total + " 條驗收");
    }

    private static LoanDesk newDesk() {
        LoanDesk desk = new LoanDesk();
        desk.register(new Laptop("NB-01", "筆電一"));
        desk.register(new Laptop("NB-02", "筆電二"));
        desk.register(new Camera("CAM-01", "相機一"));
        desk.register(new Camera("CAM-02", "相機二"));
        return desk;
    }

    private static void check(String id, boolean matches) {
        total++;
        if (matches) {
            passed++;
            System.out.println("PASS " + id);
        } else {
            System.out.println("FAIL " + id);
        }
    }

    private static void borrowLaptop() {
        LoanDesk desk = newDesk();
        Borrower ming = new Student("S01", "王小明");
        String result = desk.borrow(ming, "NB-01", 1);
        check("AC-1.1", result.equals("NB-01 借出成功，第 8 天到期")
                && !desk.isAvailable("NB-01") && desk.countLoans(ming) == 1);
    }

    private static void borrowCamera() {
        LoanDesk desk = newDesk();
        Borrower ming = new Student("S01", "王小明");
        String result = desk.borrow(ming, "CAM-01", 2);
        check("AC-1.2", result.equals("CAM-01 借出成功，第 5 天到期")
                && !desk.isAvailable("CAM-01"));
    }

    private static void rejectBorrowedEquipment() {
        LoanDesk desk = newDesk();
        Borrower ming = new Student("S01", "王小明");
        Borrower chen = new Staff("T01", "陳老師");
        desk.borrow(ming, "NB-01", 1);
        String result = desk.borrow(chen, "NB-01", 2);
        check("AC-1.3", result.equals("NB-01 已借出")
                && desk.countLoans(ming) == 1 && desk.countLoans(chen) == 0);
    }

    private static void rejectStudentLimit() {
        LoanDesk desk = newDesk();
        Borrower ming = new Student("S01", "王小明");
        desk.borrow(ming, "NB-01", 1);
        desk.borrow(ming, "CAM-01", 1);
        String result = desk.borrow(ming, "NB-02", 2);
        check("AC-1.4", result.equals("王小明 已達借用上限 2 件")
                && desk.isAvailable("NB-02") && desk.countLoans(ming) == 2);
    }

    private static void allowStaffLimit() {
        LoanDesk desk = newDesk();
        desk.register(new Laptop("NB-03", "筆電三"));
        desk.register(new Laptop("NB-04", "筆電四"));
        Borrower chen = new Staff("T01", "陳老師");
        desk.borrow(chen, "NB-01", 1);
        desk.borrow(chen, "NB-02", 1);
        String third = desk.borrow(chen, "CAM-01", 1);
        desk.borrow(chen, "CAM-02", 1);
        desk.borrow(chen, "NB-03", 1);
        String sixth = desk.borrow(chen, "NB-04", 1);
        check("AC-1.5", third.equals("CAM-01 借出成功，第 4 天到期")
                && sixth.equals("陳老師 已達借用上限 5 件")
                && desk.countLoans(chen) == 5 && desk.isAvailable("NB-04"));
    }

    private static void rejectUnknownEquipment() {
        LoanDesk desk = newDesk();
        Borrower ming = new Student("S01", "王小明");
        String result = desk.borrow(ming, "XX-99", 1);
        check("AC-1.6", result.equals("查無器材 XX-99") && desk.loanLines().isEmpty());
    }

    private static void checkRejectionPriority() {
        LoanDesk desk = newDesk();
        Borrower ming = new Student("S01", "王小明");
        Borrower li = new Student("S02", "李小華");
        desk.borrow(ming, "NB-01", 1);
        desk.borrow(li, "CAM-01", 1);
        desk.borrow(li, "NB-02", 1);
        ArrayList<String> before = desk.loanLines();
        String result = desk.borrow(li, "NB-01", 2);
        if (!result.equals("NB-01 已借出")) {
            System.out.println("AC-1.7 實際回覆：" + result);
        }
        check("AC-1.7", result.equals("NB-01 已借出")
                && desk.loanLines().equals(before));
    }

    private static void returnOnDueDayAndBorrowAgain() {
        LoanDesk desk = newDesk();
        Borrower ming = new Student("S01", "王小明");
        desk.borrow(ming, "NB-01", 1);
        desk.borrow(ming, "NB-02", 1);
        String returned = desk.returnEquipment("NB-01", 8);
        boolean released = desk.isAvailable("NB-01") && desk.countLoans(ming) == 1;
        String borrowedAgain = desk.borrow(ming, "NB-01", 8);
        check("AC-2.1", returned.equals("NB-01 歸還成功，逾期 0 天，罰金 0 元")
                && released && borrowedAgain.equals("NB-01 借出成功，第 15 天到期")
                && desk.countLoans(ming) == 2);
    }

    private static void returnLate() {
        LoanDesk desk = newDesk();
        Borrower ming = new Student("S01", "王小明");
        desk.borrow(ming, "NB-01", 1);
        String result = desk.returnEquipment("NB-01", 10);
        check("AC-2.2", result.equals("NB-01 歸還成功，逾期 2 天，罰金 100 元")
                && desk.isAvailable("NB-01") && desk.countLoans(ming) == 0);
    }

    private static void returnEarly() {
        LoanDesk desk = newDesk();
        Borrower ming = new Student("S01", "王小明");
        desk.borrow(ming, "CAM-01", 1);
        String result = desk.returnEquipment("CAM-01", 2);
        check("AC-2.3", result.equals("CAM-01 歸還成功，逾期 0 天，罰金 0 元")
                && desk.isAvailable("CAM-01"));
    }

    private static void rejectInvalidReturn() {
        LoanDesk desk = newDesk();
        String unknown = desk.returnEquipment("XX-99", 1);
        String unborrowed = desk.returnEquipment("NB-01", 1);
        check("AC-2.4", unknown.equals("查無器材 XX-99")
                && unborrowed.equals("NB-01 目前沒有借出")
                && desk.isAvailable("NB-01") && desk.loanLines().isEmpty());
    }

    private static void queryInBorrowingOrder() {
        LoanDesk desk = newDesk();
        desk.borrow(new Student("S01", "王小明"), "CAM-01", 1);
        desk.borrow(new Staff("T01", "陳老師"), "NB-01", 2);
        ArrayList<String> lines = desk.loanLines();
        check("AC-3.1", lines.size() == 2
                && lines.get(0).equals("CAM-01 相機一｜王小明｜第 1 天借出｜第 4 天到期")
                && lines.get(1).equals("NB-01 筆電一｜陳老師｜第 2 天借出｜第 9 天到期"));
    }

    private static void queryByBorrowerId() {
        LoanDesk desk = newDesk();
        Borrower ming = new Student("S01", "王小明");
        desk.borrow(ming, "NB-01", 1);
        desk.borrow(new Staff("T01", "陳老師"), "NB-02", 1);
        desk.borrow(ming, "CAM-01", 1);
        ArrayList<String> lines = desk.loanLines(new Student("S01", "王小明"));
        check("AC-3.2", lines.size() == 2
                && lines.get(0).startsWith("NB-01 ")
                && lines.get(1).startsWith("CAM-01 ")
                && desk.loanLines().size() == 3);
    }

    private static void queryEmptyList() {
        LoanDesk desk = newDesk();
        Borrower ming = new Student("S01", "王小明");
        check("AC-3.3", desk.loanLines().isEmpty() && desk.loanLines(ming).isEmpty());
    }

    private static void borrowAndReturnProjector() {
        LoanDesk desk = newDesk();
        desk.register(new Projector("PJ-01", "投影機一"));
        Borrower chen = new Staff("T01", "陳老師");
        String borrowed = desk.borrow(chen, "PJ-01", 3);
        String returned = desk.returnEquipment("PJ-01", 5);
        check("AC-4.1", borrowed.equals("PJ-01 借出成功，第 4 天到期")
                && returned.equals("PJ-01 歸還成功，逾期 1 天，罰金 200 元")
                && desk.isAvailable("PJ-01"));
    }
}
