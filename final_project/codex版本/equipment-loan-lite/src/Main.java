public class Main {
    public static void main(String[] args) {
        int passed = 0;
        if (borrowSecondItem()) {
            passed++;
        }
        if (reachLoanLimit()) {
            passed++;
        }
        if (borrowTakenItem()) {
            passed++;
        }
        System.out.println("通過 " + passed + " / 3 條驗收");
    }

    private static boolean borrowSecondItem() {
        LoanDesk desk = new LoanDesk();
        desk.register(new Equipment("NB-01", "S01"));
        Equipment target = new Equipment("CAM-01", "");
        desk.register(target);
        boolean borrowed = desk.borrow("S01", target);
        return report("AC1", borrowed, desk.countLoans("S01"), target, true, 2, "S01");
    }

    private static boolean reachLoanLimit() {
        LoanDesk desk = new LoanDesk();
        desk.register(new Equipment("NB-01", "S01"));
        desk.register(new Equipment("NB-02", "S01"));
        Equipment target = new Equipment("CAM-01", "");
        desk.register(target);
        boolean borrowed = desk.borrow("S01", target);
        return report("AC2", borrowed, desk.countLoans("S01"), target, false, 2, "");
    }

    private static boolean borrowTakenItem() {
        LoanDesk desk = new LoanDesk();
        Equipment target = new Equipment("CAM-01", "S02");
        desk.register(target);
        boolean borrowed = desk.borrow("S01", target);
        return report("AC3", borrowed, desk.countLoans("S01"), target, false, 0, "S02");
    }

    private static boolean report(String caseId, boolean borrowed, int count, Equipment target,
                                  boolean expectedBorrowed, int expectedCount, String expectedBorrower) {
        String borrower = target.getBorrowerId();
        boolean passed = borrowed == expectedBorrowed && count == expectedCount
                && borrower.equals(expectedBorrower);
        String result = passed ? "PASS" : "FAIL";
        String displayBorrower = target.isAvailable() ? "可借" : borrower;
        System.out.println(caseId + " " + result + "｜回傳 " + borrowed + "｜件數 " + count
                + "｜" + target.getId() + " " + displayBorrower);
        return passed;
    }
}
