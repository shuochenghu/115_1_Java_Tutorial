public abstract class Equipment {
    private final String id;
    private final String name;

    protected Equipment(String id, String name) {
        this.id = id;
        this.name = name;
    }

    public String getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public abstract int getLoanDays();

    public abstract int getDailyFee();
}
