import java.util.ArrayList;

public class LoanDesk {
    private final ArrayList<Equipment> inventory = new ArrayList<>();

    public void register(Equipment equipment) {
        inventory.add(equipment);
    }

    public int countLoans(String studentId) {
        int count = 0;
        for (Equipment equipment : inventory) {
            if (studentId.equals(equipment.getBorrowerId())) {
                count++;
            }
        }
        return count;
    }

    public boolean borrow(String studentId, Equipment target) {
        // TODO 依 R1、R2 寫出拒絕條件。允許借出時，更新 target 的借用人。
        return false;
    }
}
