import java.util.ArrayList;

public class LoanDesk {
    private final ArrayList<Equipment> inventory = new ArrayList<>();
    private final ArrayList<Loan> activeLoans = new ArrayList<>();

    // 範例資料由程式建立。每件器材只登記一次，編號唯一。
    public void register(Equipment equipment) {
        inventory.add(equipment);
    }

    // AC-1.1～AC-1.5。依 R05 的順序檢查，全部通過後才寫入紀錄。
    public String borrow(Borrower borrower, String equipmentId, int day) {
        int equipmentIndex = findEquipmentIndex(equipmentId);
        if (equipmentIndex < 0) {
            return "查無器材 " + equipmentId;
        }
        if (findLoanIndex(equipmentId) >= 0) {
            return equipmentId + " 已借出";
        }
        if (countLoans(borrower) >= borrower.getMaxItems()) {
            return borrower.getName() + " 已達借用上限 " + borrower.getMaxItems() + " 件";
        }

        Loan loan = new Loan(inventory.get(equipmentIndex), borrower, day);
        activeLoans.add(loan);
        return equipmentId + " 借出成功，第 " + loan.getDueOn() + " 天到期";
    }

    // AC-2.1～AC-2.4。移除借用紀錄即釋出器材與借用名額。
    public String returnEquipment(String equipmentId, int day) {
        if (findEquipmentIndex(equipmentId) < 0) {
            return "查無器材 " + equipmentId;
        }
        int loanIndex = findLoanIndex(equipmentId);
        if (loanIndex < 0) {
            return equipmentId + " 目前沒有借出";
        }

        Loan loan = activeLoans.get(loanIndex);
        int daysLate = loan.daysLateOn(day);
        int fee = loan.feeOn(day);
        activeLoans.remove(loanIndex);
        return equipmentId + " 歸還成功，逾期 " + daysLate + " 天，罰金 " + fee + " 元";
    }

    public int countLoans(Borrower borrower) {
        int count = 0;
        for (Loan loan : activeLoans) {
            if (loan.belongsTo(borrower)) {
                count++;
            }
        }
        return count;
    }

    public boolean isAvailable(String equipmentId) {
        return findEquipmentIndex(equipmentId) >= 0 && findLoanIndex(equipmentId) < 0;
    }

    // AC-3.1、AC-3.3。回傳新的報表清單，查詢不修改借用狀態。
    public ArrayList<String> loanLines() {
        ArrayList<String> lines = new ArrayList<>();
        for (Loan loan : activeLoans) {
            lines.add(loan.describe());
        }
        return lines;
    }

    // AC-3.2、AC-3.3。同名方法加上借用人參數，形成過載。
    public ArrayList<String> loanLines(Borrower borrower) {
        ArrayList<String> lines = new ArrayList<>();
        for (Loan loan : activeLoans) {
            if (loan.belongsTo(borrower)) {
                lines.add(loan.describe());
            }
        }
        return lines;
    }

    private int findEquipmentIndex(String equipmentId) {
        for (int i = 0; i < inventory.size(); i++) {
            if (inventory.get(i).getId().equals(equipmentId)) {
                return i;
            }
        }
        return -1;
    }

    private int findLoanIndex(String equipmentId) {
        for (int i = 0; i < activeLoans.size(); i++) {
            if (activeLoans.get(i).isForEquipment(equipmentId)) {
                return i;
            }
        }
        return -1;
    }
}
