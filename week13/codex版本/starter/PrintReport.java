import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.function.Predicate;
import java.util.stream.Collectors;

// 類別：PrintReport（列印申請報表，學生起始碼）
// 意義：把一批已經審核完的列印申請整理成報表：哪些申請該留下、留下的 ID 依原順序排好。
// 作用：課堂三題都在這個檔案：先寫一個判斷用的 Lambda，再用 for 迴圈、
//       最後用 Stream 做出同一份 ID 清單。main 已經準備好每一題的呼叫，先註解起來；
//       完成一題就取消該題的註解，重新編譯執行，和講義的預測比對。
// 上方的 import 已先準備好，有些要到後面的題目才用到，請不要刪除。
// 起始版可以編譯，執行時只印「尚未完成」提示，不會呼叫到尚未完成的方法。
public class PrintReport {
    // main：程式進入點。requests 是固定的六筆申請；每題的檢查輸出都在下方，先以註解停用。
    public static void main(String[] args) {
        List<PrintRequest> requests = sampleRequests();

        // 完成對應方法後，依講義逐段取消註解，再移除下方的起始提示。
        // A1 先核對 P06（恰好三頁）及 P03（退件）。
        // Predicate<PrintRequest> rule = reviewRule();
        // System.out.println("A1 P06=" + rule.test(requests.get(1)));
        // System.out.println("A1 P03=" + rule.test(requests.get(2)));

        // A2 先用迴圈核對門檻三。
        // System.out.println("迴圈 3 頁=" + idsByLoop(requests, 3));

        // A3 再完成 Stream，核對相同門檻、門檻上界及空來源。
        // System.out.println("Stream 3 頁=" + idsByStream(requests, 3));
        // System.out.println("Stream 5 頁=" + idsByStream(requests, 5));
        // System.out.println("Stream 空來源=" + idsByStream(Collections.emptyList(), 3));

        System.out.println("尚未完成。請依講義完成 A1～A3，再啟用對應輸出。");
    }

    // reviewRule：回傳一個「判斷一筆申請要不要留下」的規則，型別是 Predicate<PrintRequest>。
    // 這個方法只負責建立規則並交出去；規則真正執行，是 main 呼叫 rule.test(某一筆) 的時候。
    // 規則的門檻固定為三頁，條件見講義 A1。
    // 下方的 throw 只是讓起始版能編譯的暫時寫法，完成時要換成自己的程式。
    static Predicate<PrintRequest> reviewRule() {
        // BEGIN A1
        // TODO A1 寫出判斷是否受理且至少三頁的 Lambda。
        throw new UnsupportedOperationException("請先完成 A1");
        // END A1
    }

    // idsByLoop：用 for 迴圈整理報表。
    // requests 是來源清單（可能是空清單），minPages 是頁數門檻（1～5）。
    // 回傳符合條件的申請 ID，順序要和 requests 裡的順序相同；沒有符合的就回傳空清單。
    // 只讀取 requests，不新增、刪除或改動裡面的任何一筆。
    public static List<String> idsByLoop(List<PrintRequest> requests, int minPages) {
        // BEGIN A2
        // TODO A2 自建結果清單、用迴圈判斷並依來源順序加入編號。
        throw new UnsupportedOperationException("請先完成 A2");
        // END A2
    }

    // idsByStream：和 idsByLoop 的參數、規則與回傳值完全相同，只是改用 Stream 管線寫。
    // 同樣的輸入，兩個方法的輸出必須一模一樣（包括順序），講義 A3 會逐筆比對。
    // 每次被呼叫都要從 requests 重新建立一條 Stream，因為一條 Stream 只能走完一次。
    public static List<String> idsByStream(List<PrintRequest> requests, int minPages) {
        // BEGIN A3
        // TODO A3 從來源建立管線，篩選後轉為編號，最後取回清單。
        throw new UnsupportedOperationException("請先完成 A3");
        // END A3
    }

    // sampleRequests：課堂用的固定六筆資料（教師提供，不需修改）。
    // 順序刻意不是依 ID 排列，用來檢查結果有沒有保持原順序；
    // 資料裡也特意放了容易判斷錯的申請，請在講義 A2 的表格逐筆寫出收入或排除的理由。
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
