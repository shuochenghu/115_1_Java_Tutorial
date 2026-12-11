import java.util.function.Function;
import java.util.function.Predicate;

// 類別：PredicateFunctionDemo（有參數的 Lambda 示範，獨立短例）
// 意義：RunnableDemo 的 Lambda 沒有參數、也不回傳值；這個例子示範「收一筆申請」的 Lambda：
//       Predicate 回傳 boolean（是或否），Function 回傳一個新的值。
// 作用：建立兩個 Lambda 後，分別用 test(...) 與 apply(...) 呼叫，看出參數從哪裡來、結果是什麼。
//       需要和 src/PrintRequest.java 一起編譯，用的是和課堂報表相同的資料類別。
// 本週新觀念：Lambda 的參數型別與回傳型別，由變數宣告的介面與 <...> 裡的型別決定。
public class PredicateFunctionDemo {
    // main：程式進入點。資料固定，方便和講義的預期輸出比對。
    public static void main(String[] args) {
        PrintRequest p04 = new PrintRequest("P04", 2, true);
        PrintRequest p03 = new PrintRequest("P03", 5, false);

        // isApproved：Predicate<PrintRequest> 表示「收一筆 PrintRequest、回傳 boolean」。
        // 箭頭左邊的 request 是參數名稱（可以自己取），它的型別由 <PrintRequest> 決定。
        Predicate<PrintRequest> isApproved = request -> request.isApproved();
        // toPages：Function<PrintRequest, Integer> 表示「收一筆 PrintRequest、回傳 Integer」。
        // 角括號裡第一個型別是參數，第二個是回傳值；這裡把一筆申請換成它的頁數。
        Function<PrintRequest, Integer> toPages = request -> request.getPages();

        // 上面兩行只建立規則，不會執行；下面呼叫 test、apply 時才把申請交給 Lambda。
        System.out.println("已建立兩個 Lambda");
        System.out.println("P04 已受理=" + isApproved.test(p04));
        System.out.println("P03 已受理=" + isApproved.test(p03));
        System.out.println("P03 頁數=" + toPages.apply(p03));
    }
}
