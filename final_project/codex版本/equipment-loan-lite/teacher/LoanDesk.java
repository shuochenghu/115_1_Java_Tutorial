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
        if (!target.isAvailable()) {
            return false;
        }
        if (countLoans(studentId) >= 2) {
            return false;
        }
        target.assignTo(studentId);
        return true;
    }
}
