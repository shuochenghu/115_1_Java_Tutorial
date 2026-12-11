import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

// 類別：StreamPipelineDemo（Stream 管線示範，獨立短例）
// 意義：用一個只有頁數的清單（5、1、4、2），示範 Stream 的「來源 → 篩選 → 轉換 → 收集」。
// 作用：第一條管線留下至少 minPages 頁的數字並轉成文字標籤；第二條管線從同一個原清單重新開始，
//       把所有頁數加總。資料刻意不是由小到大排列，用來看出結果保留了原清單的順序。
//       課堂 A3 和課後作業會把同樣的寫法套到列印申請上。
// 本週新觀念：filter 裡的 Lambda 回傳 boolean（要不要留下），map 裡的 Lambda 回傳新的值。
public class StreamPipelineDemo {
    // main：程式進入點。資料固定，方便和講義的預期輸出比對。
    public static void main(String[] args) {
        List<Integer> pages = Arrays.asList(5, 1, 4, 2);
        // minPages 是門檻。它宣告後沒有再被賦值，所以下面的 Lambda 可以直接讀取它。
        int minPages = 4;
        // 步驟：1. stream() 從清單建立管線；2. filter 只留下至少 minPages 的數字；
        //       3. map 把每個數字換成「4 頁」這樣的文字；4. collect 把結果收成新清單。
        // 結果依原清單的順序排列，原本的 pages 清單也不會被改動。
        List<String> labels = pages.stream()
                .filter(value -> value >= minPages)
                .map(value -> value + " 頁")
                .collect(Collectors.toList());
        System.out.println("標籤=" + labels);

        // 從原清單建立另一條管線，這次用數值作加總。
        // 一條 Stream 只能走完一次，所以要再呼叫一次 pages.stream()，不能重用上面那條。
        // mapToLong 把每個元素換成 long 數字，sum() 把它們加起來（5+1+4+2）。
        long total = pages.stream()
                .mapToLong(value -> value)
                .sum();
        System.out.println("原清單總頁數=" + total);
    }
}
