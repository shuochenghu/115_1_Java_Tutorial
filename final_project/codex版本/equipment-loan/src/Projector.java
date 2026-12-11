public class Projector extends Equipment {
    public Projector(String id, String name) {
        super(id, name);
    }

    @Override
    public int getLoanDays() {
        return 1;
    }

    @Override
    public int getDailyFee() {
        return 200;
    }
}
