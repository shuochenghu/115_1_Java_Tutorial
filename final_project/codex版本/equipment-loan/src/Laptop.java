public class Laptop extends Equipment {
    public Laptop(String id, String name) {
        super(id, name);
    }

    @Override
    public int getLoanDays() {
        return 7;
    }

    @Override
    public int getDailyFee() {
        return 50;
    }
}
