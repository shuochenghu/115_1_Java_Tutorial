// 類別：RunnableDemo（Lambda 入門示範，獨立短例）
// 意義：把同一個「印出準備報表」的工作寫兩次：一次用具名類別，一次用 Lambda。
//       兩者在訊息前各加上自己的寫法名稱，從輸出就能分辨是哪一個工作在執行。
// 作用：兩者都存進 Runnable 變數，再各呼叫一次 run()，讓學生從輸出位置看出
//       「建立工作」和「執行工作」是兩個不同的步驟。
// 本週新觀念：Lambda 只寫出工作內容，參數與回傳值由變數的型別（Runnable）決定。
public class RunnableDemo {
    // PrintBanner：寫法一，具名類別。
    // 它寫在 RunnableDemo 裡面（巢狀類別），只是為了讓範例只有一個檔；
    // 用法和獨立一個檔的類別一樣：實作 Runnable、寫出 run()，就和第 12 週的 PrintTask 相同。
    private static class PrintBanner implements Runnable {
        // run：工作內容。只在有人呼叫 run() 時才印出訊息，建立物件時不會印。
        @Override
        public void run() {
            System.out.println("具名類別：準備報表");
        }
    }

    // main：程式進入點。先建立兩個工作，再依序呼叫，最後印出結尾。
    public static void main(String[] args) {
        // namedTask 用具名類別建立；lambdaTask 用 Lambda 建立。
        // 箭頭左邊的 () 對應 run() 沒有參數，右邊就是 run() 要做的事。
        Runnable namedTask = new PrintBanner();
        Runnable lambdaTask = () -> System.out.println("Lambda：準備報表");

        // 兩次呼叫都在 main 所在的執行緒執行。宣告工作與呼叫工作是兩個步驟。
        System.out.println("已準備兩個工作");
        namedTask.run();
        lambdaTask.run();
        System.out.println("示範結束");
    }
}
