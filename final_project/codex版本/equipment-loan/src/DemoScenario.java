import java.util.ArrayList;

public class DemoScenario {
    public static void main(String[] args) {
        LoanDesk desk = new LoanDesk();
        desk.register(new Laptop("NB-01", "筆電一"));
        desk.register(new Laptop("NB-02", "筆電二"));
        desk.register(new Camera("CAM-01", "相機一"));
        desk.register(new Projector("PJ-01", "投影機一"));
        Borrower ming = new Student("S01", "王小明");
        Borrower chen = new Staff("T01", "陳老師");

        System.out.println("第 1 天，王小明：" + desk.borrow(ming, "NB-01", 1));
        System.out.println("第 1 天，王小明：" + desk.borrow(ming, "CAM-01", 1));
        System.out.println("第 2 天，王小明：" + desk.borrow(ming, "NB-02", 2));
        System.out.println("第 2 天，陳老師：" + desk.borrow(chen, "NB-01", 2));
        System.out.println("第 3 天，陳老師：" + desk.borrow(chen, "PJ-01", 3));
        printLoans("全部借用中", desk.loanLines());
        printLoans("王小明的借用", desk.loanLines(ming));

        System.out.println("第 5 天：" + desk.returnEquipment("PJ-01", 5));
        System.out.println("第 6 天：" + desk.returnEquipment("CAM-01", 6));
        System.out.println("第 8 天：" + desk.returnEquipment("NB-01", 8));
        printLoans("全部借用中", desk.loanLines());
    }

    private static void printLoans(String title, ArrayList<String> lines) {
        System.out.println("【" + title + "】");
        if (lines.isEmpty()) {
            System.out.println("目前沒有借用紀錄");
        }
        for (String line : lines) {
            System.out.println(line);
        }
    }
}
