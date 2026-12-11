// 類別：PrintRequest（一筆列印申請，教師提供的資料類別）
// 意義：一筆已經審核完成的列印申請：有申請編號、頁數，以及是否已受理。
// 作用：報表只讀取這三個值。三個欄位都是 private final，建構後不會再改變，
//       而且沒有 setter，所以報表方法不可能改到原始資料。
//       starter 與 teacher 的這個檔案內容完全相同，學生不需要修改。
public final class PrintRequest {
    // id：申請編號，例如 "P06"。報表最後回傳的就是這個值。
    private final String id;
    // pages：申請的頁數，課堂資料為 1～5 頁。
    private final int pages;
    // approved：審核結果。true 表示已受理，false 表示退件。
    private final boolean approved;

    // 建構子：一次給齊三個值，之後不能再改。
    public PrintRequest(String id, int pages, boolean approved) {
        this.id = id;
        this.pages = pages;
        this.approved = approved;
    }

    // getId：讀取申請編號。
    public String getId() {
        return id;
    }

    // getPages：讀取頁數。
    public int getPages() {
        return pages;
    }

    // isApproved：讀取是否已受理。boolean 欄位的 getter 慣例以 is 開頭，而不是 get。
    public boolean isApproved() {
        return approved;
    }
}
