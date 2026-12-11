public class Camera extends Equipment {
    public Camera(String id, String name) {
        super(id, name);
    }

    @Override
    public int getLoanDays() {
        return 3;
    }

    @Override
    public int getDailyFee() {
        return 100;
    }
}
