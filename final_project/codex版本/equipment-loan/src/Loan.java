public class Loan {
    private final Equipment equipment;
    private final Borrower borrower;
    private final int borrowedOn;
    private final int dueOn;

    public Loan(Equipment equipment, Borrower borrower, int borrowedOn) {
        this.equipment = equipment;
        this.borrower = borrower;
        this.borrowedOn = borrowedOn;
        this.dueOn = borrowedOn + equipment.getLoanDays();
    }

    public boolean isForEquipment(String equipmentId) {
        return equipment.getId().equals(equipmentId);
    }

    public boolean belongsTo(Borrower other) {
        return borrower.getId().equals(other.getId());
    }

    public int getDueOn() {
        return dueOn;
    }

    public int daysLateOn(int returnedOn) {
        int difference = returnedOn - dueOn;
        if (difference < 0) {
            return 0;
        }
        return difference;
    }

    public int feeOn(int returnedOn) {
        return daysLateOn(returnedOn) * equipment.getDailyFee();
    }

    public String describe() {
        return equipment.getId() + " " + equipment.getName()
                + "｜" + borrower.getName() + "｜第 " + borrowedOn
                + " 天借出｜第 " + dueOn + " 天到期";
    }
}
