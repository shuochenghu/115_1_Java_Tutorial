import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.function.Predicate;
import java.util.stream.Collectors;

// 類別：PrintReport（列印申請報表，教師解答）
// 意義：把一批已經審核完的列印申請整理成報表：哪些申請該留下、留下的 ID 依原順序排好。
// 作用：含課堂 A1～A3 的完整答案，以及課後作業的總頁數方法。
//       規則只有一條：已受理，且頁數至少為門檻（剛好等於也算）。
//       與 starter 有同名類別，請另開資料夾編譯，不要放進學生的 src。
public class PrintReport {
    // main：程式進入點。前六行對應課堂 A1～A3，後三行是作業的總頁數，共印九行。
    public static void main(String[] args) {
        List<PrintRequest> requests = sampleRequests();

        Predicate<PrintRequest> rule = reviewRule();
        System.out.println("A1 P06=" + rule.test(requests.get(1)));
        System.out.println("A1 P03=" + rule.test(requests.get(2)));
        System.out.println("迴圈 3 頁=" + idsByLoop(requests, 3));
        System.out.println("Stream 3 頁=" + idsByStream(requests, 3));
        System.out.println("Stream 5 頁=" + idsByStream(requests, 5));
        System.out.println("Stream 空來源=" + idsByStream(Collections.emptyList(), 3));

        System.out.println("總頁數 3 頁=" + totalApprovedPagesAtLeast(requests, 3));
        System.out.println("總頁數 5 頁=" + totalApprovedPagesAtLeast(requests, 5));
        System.out.println("總頁數 空來源=" + totalApprovedPagesAtLeast(Collections.emptyList(), 3));
    }

    // reviewRule：回傳「已受理且至少三頁」的判斷規則。
    // Lambda 收一筆 PrintRequest、回傳 boolean，正好符合 Predicate<PrintRequest> 的 test 方法。
    // 這裡只建立規則；main 呼叫 rule.test(...) 時才真正執行判斷。
    static Predicate<PrintRequest> reviewRule() {
        // BEGIN A1
        return request -> request.isApproved() && request.getPages() >= 3;
        // END A1
    }

    // idsByLoop：用 for 迴圈整理報表。
    // 步驟：1. 建立空的結果清單；2. 依來源順序逐筆檢查；3. 符合規則就加入該筆 ID；4. 回傳清單。
    // 因為是依來源順序加入，結果順序自然和 requests 相同；空來源時迴圈不執行，回傳空清單。
    public static List<String> idsByLoop(List<PrintRequest> requests, int minPages) {
        // BEGIN A2
        List<String> ids = new ArrayList<>();
        for (PrintRequest request : requests) {
            if (request.isApproved() && request.getPages() >= minPages) {
                ids.add(request.getId());
            }
        }
        return ids;
        // END A2
    }

    // idsByStream：和 idsByLoop 相同的規則，改用 Stream 管線。
    // filter 的條件和迴圈版 if 的條件完全一樣；map 把留下的 PrintRequest 換成 ID 字串；
    // collect 依原順序收成 List<String>。filter 必須在 map 前面，因為 map 之後只剩字串，讀不到頁數。
    // minPages 在方法裡沒有被重新賦值，所以 Lambda 可以直接讀它。
    public static List<String> idsByStream(List<PrintRequest> requests, int minPages) {
        // BEGIN A3
        return requests.stream()
                .filter(request -> request.isApproved() && request.getPages() >= minPages)
                .map(request -> request.getId())
                .collect(Collectors.toList());
        // END A3
    }

    // totalApprovedPagesAtLeast：課後作業的參考解，回傳符合規則的申請頁數總和。
    // 用 mapToLong 把每筆換成 long 頁數，再用 sum() 加總；沒有符合的申請時 sum() 回傳 0。
    public static long totalApprovedPagesAtLeast(List<PrintRequest> requests, int minPages) {
        // 建立新的管線，維持相同的業務條件，這次加總原始頁數。
        return requests.stream()
                .filter(request -> request.isApproved() && request.getPages() >= minPages)
                .mapToLong(request -> request.getPages())
                .sum();
    }

    // sampleRequests：課堂用的固定六筆資料，與 starter 相同。
    // 順序刻意不是依 ID 排列；P06、P01 剛好三頁，P02 剛好五頁，P03 五頁但未受理，
    // 這幾筆用來檢查「含等於」與「未受理要排除」。
    static List<PrintRequest> sampleRequests() {
        return Arrays.asList(
                new PrintRequest("P04", 2, true),
                new PrintRequest("P06", 3, true),
                new PrintRequest("P03", 5, false),
                new PrintRequest("P02", 5, true),
                new PrintRequest("P05", 1, true),
                new PrintRequest("P01", 3, true));
    }
}
