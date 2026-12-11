public class Staff implements Borrower {
    private final String id;
    private final String name;

    public Staff(String id, String name) {
        this.id = id;
        this.name = name;
    }

    @Override
    public String getId() {
        return id;
    }

    @Override
    public String getName() {
        return name;
    }

    @Override
    public int getMaxItems() {
        return 5;
    }
}
