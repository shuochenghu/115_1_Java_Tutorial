import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;

// 類別：ReportChecks（教師驗證工具，不發給學生）
// 意義：用手算好的完整 ID 清單與總頁數，檢查 PrintReport 的三個報表方法。
// 作用：每個案例同時檢查迴圈版、Stream 版與總頁數；任何一項不符就拋出 AssertionError 並停止。
//       由 tools/verify.py 與教師解答（或完成作業的 starter）一起編譯執行。
//       結果必須逐筆、依順序相同，只比筆數會漏掉排序或順序錯誤。
public class ReportChecks {
    // main：依序執行所有案例，每通過一個就印一行「通過 …」。
    public static void main(String[] args) {
        List<PrintRequest> source = new ArrayList<>(PrintReport.sampleRequests());
        // original 是查詢前的複本，最後用來確認報表方法沒有改動來源清單的內容與順序。
        List<PrintRequest> original = new ArrayList<>(source);

        check("固定資料／門檻 1", source, 1, 14L, "P04", "P06", "P02", "P05", "P01");
        check("固定資料／門檻 3", source, 3, 11L, "P06", "P02", "P01");
        check("固定資料／門檻 5", source, 5, 5L, "P02");
        check("重複查詢／門檻 3", source, 3, 11L, "P06", "P02", "P01");
        expect("來源內容與順序", original, source);
        System.out.println("通過 來源內容與順序");

        check("空來源", Collections.emptyList(), 3, 0L);
        check("全部退件", Collections.singletonList(source.get(2)), 1, 0L);
        check("全部低於門檻", Arrays.asList(source.get(0), source.get(4)), 3, 0L);
        List<PrintRequest> repeatedIds = Arrays.asList(
                new PrintRequest("D", 3, true),
                new PrintRequest("D", 5, true));
        check("同一 ID 可出現多筆", repeatedIds, 3, 8L, "D", "D");
    }

    // check：對同一組來源與門檻，檢查迴圈版、Stream 版的 ID 清單與總頁數都等於手算的預期。
    // ids 是預期的完整 ID 清單（可以一個都沒有，代表預期為空清單）。
    private static void check(String label, List<PrintRequest> source, int minPages,
                              long total, String... ids) {
        List<String> expectedIds = Arrays.asList(ids);
        expect(label + "／迴圈", expectedIds, PrintReport.idsByLoop(source, minPages));
        expect(label + "／Stream", expectedIds, PrintReport.idsByStream(source, minPages));
        expect(label + "／總頁數", total, PrintReport.totalApprovedPagesAtLeast(source, minPages));
        System.out.println("通過 " + label);
    }

    // expect：用 equals 比較預期與實際；List 的 equals 會逐筆、依順序比較。
    // 不相等就拋出 AssertionError，訊息同時列出預期與實際，方便找出第一個不同的地方。
    private static void expect(String label, Object expected, Object actual) {
        if (!expected.equals(actual)) {
            throw new AssertionError(label + " 預期=" + expected + " 實際=" + actual);
        }
    }
}
