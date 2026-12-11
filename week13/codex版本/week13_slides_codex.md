---
marp: true
theme: default
size: 16:9
paginate: true
lang: zh-TW
title: 第 13 週｜Lambda 運算式與 Stream API
author: 胡碩誠
footer: '物件導向程式設計｜Week 13｜Codex'
style: |
  section { font-family: "Microsoft JhengHei", "Noto Sans TC", sans-serif; font-size: 28px; line-height: 1.4; color: #203047; background: #fbfcfe; padding: 46px 64px; }
  h1 { font-size: 44px; color: #123d65; }
  h2 { font-size: 38px; color: #123d65; margin-bottom: 20px; }
  strong { color: #006d77; }
  pre { font-size: 22px; line-height: 1.3; background: #eef2f6; }
  code { font-family: Consolas, "Microsoft JhengHei", monospace; }
  table { font-size: 24px; width: 100%; }
  th { background: #e7eff5; }
  footer, section::after { font-size: 16px; color: #62748a; }
  section.lead { background: #123047; color: #f5f8fc; }
  section.lead h1, section.lead h2 { color: white; }
  section.lead footer, section.lead::after { color: #c3d4e1; }
---

<!-- _class: lead -->
# 第 13 週｜Lambda 運算式與 Stream API

從校園列印申請找出已受理且至少三頁的紀錄

資訊管理學系二年級　胡碩誠

<!-- 本週可獨立開課。課前發教材首頁與學生講義、examples 和 starter。A4 才提供模擬 AI 檔。 -->

---
## 三節課要完成的事

| 節次 | 操作 | 本人證據 |
|---|---|---|
| 1 | 對照具名工作與 Lambda，寫出判斷 | P06、P03 的 test 結果 |
| 2 | 以迴圈和 Stream 整理同一批資料 | 完整 ID 與順序 |
| 3 | 審查邊界、試算總頁數、保存 | 錯誤、修正與重測 |

開啟 `student_lab.md`，先填預測再執行。

<!-- 三節各 50 分鐘。第 1 節 8 分鐘開場診斷，從前一週 Runnable 和已學的 List 開始。 -->

---
## 工作何時真的開始？

回想 WinForms 的按鈕事件。先準備處理事件的程式，按鈕被點擊時才觸發。

在第 12 週，`PrintTask` 依照 `Runnable` 的約定提供 `run()`。

- 哪裡描述工作內容？
- 哪個動作才真正執行工作？
- 一筆列印申請同時有頁數與受理狀態，兩個條件會怎麼寫？

<!-- 診斷題可口答。對照直接 run 和上週 start；上週的 Thread 負責執行緒啟動。 -->

---
## 同一個工作約定可以有不同寫法

```java
class PrintBanner implements Runnable {
    @Override
    public void run() {
        System.out.println("具名類別：準備報表");
    }
}
```

```java
Runnable namedTask = new PrintBanner();
Runnable lambdaTask = () -> System.out.println("Lambda：準備報表");
```

`Runnable` 給出 `run()` 的規格。空括號表示沒有參數。

<!-- 第 1 節接著 12 分鐘。這個具名類別在 RunnableDemo 內。示範時指出 target type 提供參數與回傳要求。 -->

---
## A1｜先預測輸出，再呼叫工作

```java
System.out.println("已準備兩個工作");
namedTask.run();
lambdaTask.run();
System.out.println("示範結束");
```

開啟 `examples/RunnableDemo.java`。

1. 兩行「準備報表」會從第幾行開始出現？哪一行來自具名類別？
2. 兩次工作各由誰呼叫？
3. 把其中一次 `run()` 暫時註解，再觀察少了哪一行。

<!-- 兩份工作各印一次，訊息前有自己的寫法名稱，皆在 main 所在的執行緒。恢復示範檔後切換到 PredicateFunctionDemo。 -->

---
## 從介面讀出 Lambda 的形狀

功能介面提供一個可實作的主要抽象方法。

| 本節介面 | 呼叫方式 | 參數 | 回傳 |
|---|---|---|---|
| `Runnable` | `run()` | 無 | `void` |
| `Predicate<PrintRequest>` | `test(request)` | 一筆申請 | `boolean` |
| `Function<PrintRequest, String>` | `apply(request)` | 一筆申請 | `String` |

執行 `examples/PredicateFunctionDemo.java`（與 `src/PrintRequest.java` 一起編譯）：

```java
Predicate<PrintRequest> isApproved = request -> request.isApproved();
Function<PrintRequest, Integer> toPages = request -> request.getPages();
isApproved.test(p03);   // false
toPages.apply(p03);     // 5
```

<!-- claude 依教師要求補上可執行的短例：只用單一條件與取頁數，不重複 A1 的兩個條件與 A3 的取 ID。10 分鐘。Function 說明轉換，Predicate 由學生寫。這裡只看三個介面的呼叫方式，不延伸介面繼承細節。 -->

---
## A1｜寫出第一個判斷

開啟 `src/PrintReport.java` 的 `reviewRule()`。

**已受理，且至少三頁。**

1. 寫出一個會回傳布林值的 Lambda。
2. 在 `main` 取消 A1 三行呼叫的註解。
3. 重新編譯，比對 P06（已受理、三頁）與 P03（退件、五頁）。

想一想，兩筆之中的哪一筆驗證了「含等於」？

<!-- 15 分鐘學生實作，再 5 分鐘讓同桌說明 test 何時執行。若卡住，先叫學生口述兩個布林條件。 -->

---
<!-- _class: lead -->
## 第 2 節｜先算出應該留下誰

同一個需求，會用迴圈與 Stream 各做一次。

<!-- 前 10 分鐘手算。先停在資料頁，請學生說明 P06 與 P03 的差異。 -->

---
## A2｜六筆申請的追蹤表

| 順序 | ID | 頁數 | 已受理 |
|---:|---|---:|---|
| 1 | P04 | 2 | 是 |
| 2 | P06 | 3 | 是 |
| 3 | P03 | 5 | 否 |
| 4 | P02 | 5 | 是 |
| 5 | P05 | 1 | 是 |
| 6 | P01 | 3 | 是 |

門檻為 3。依來源順序列出所有符合規則的 ID。

<!-- 原順序特意不是 ID 排序。請學生把每筆判定寫入講義，尤其要排除頁數足夠但退件的 P03。 -->

---
## A2｜用 for 迴圈產生 ID 清單

開啟 `src/PrintReport.java` 的 `idsByLoop`。

- 建立空的 ID 結果清單。
- 逐筆檢查受理狀態和頁數。
- 將符合的 ID 加入，最後回傳清單。

取消 `main` 的 A2 輸出註解，編譯後逐項核對預測。

<!-- 12 分鐘。檢查兩條條件用 AND、每筆只加一次、以遍歷順序加入。先讓學生自行寫。 -->

---
## Stream 的每個階段做什麼？

| 階段 | 作用 | 這一段之後的內容 |
|---|---|---|
| 來源 | 從清單建立管線 | 5、1、4、2 |
| `filter` | 保留符合條件的元素 | 5、4（順序不變） |
| `map` | 將每筆資料轉成新的值 | 文字「5 頁」、「4 頁」 |
| `collect` | 取得清單結果 | `[5 頁, 4 頁]` |

前兩個操作是中間操作。管線在終端操作需要結果時才處理資料。

<!-- 8 分鐘示範的第一部分。表中呈現各階段的邏輯結果。每筆資料的實際處理時序可交給 API。 -->

---
## 看一條真正的管線

```java
List<Integer> pages = Arrays.asList(5, 1, 4, 2);
int minPages = 4;
List<String> labels = pages.stream()
        .filter(value -> value >= minPages)
        .map(value -> value + " 頁")
        .collect(Collectors.toList());
```

`examples/StreamPipelineDemo.java`

`filter` 中的 Lambda 產生布林值，`map` 中的 Lambda 產生字串。

<!-- 示範的第二部分。程式另會印原清單總頁數 12，第 3 節回頭解釋該行。 -->

---
## A3｜把申請報表改用 Stream

開啟 `src/PrintReport.java` 的 `idsByStream`。

| 階段 | 你要決定的事 |
|---|---|
| `filter` | 何時保留一筆申請？ |
| `map` | 從該筆申請取出哪個值？ |
| `collect` | 最後回傳哪一種清單？ |

從 `requests.stream()` 開始。完成後啟用 A3 的三行輸出，移除起始提示。

<!-- 15 分鐘。提示門檻透過參數傳入，Lambda 可讀取未再賦值的 minPages。不要在投影片給出 A3 完整答案。 -->

---
## A3｜比對清單、順序與空資料

| 案例 | 要核對的事 |
|---|---|
| 固定六筆，門檻 3 | 迴圈與 Stream 的完整 ID 相同 |
| 固定六筆，門檻 5 | 恰好五頁且受理者留在結果 |
| 空清單，門檻 3 | 回傳空清單 |

每次查詢從 `requests` 建立一條新 Stream。來源清單維持原順序。

<!-- 最後 5 分鐘。先讓學生對照自己的手算。教師筆記有完整輸出。確認學生知道 collect 消費這條 Stream。 -->

---
<!-- _class: lead -->
## 第 3 節｜報表看似正確，邊界過了嗎？

先保存 A1～A3 的人工版。

<!-- 前 5 分鐘保存與寫需求。讓學生在看候選程式前先說出四項規則。 -->

---
## A4｜先把規則寫成可驗證的需求

- 只收已受理的申請。
- 頁數至少為門檻，包含恰好相等。
- 保留符合資料的來源順序。
- 空來源返回空清單。

先在 `AI_USAGE.md` 寫下門檻 3、5 和空來源的預期。

<!-- 四條需求與講義對齊。教師候選是模擬素材；若有真實 AI 另填來源及本人實測。 -->

---
## A4｜逐項檢查模擬候選

```java
.filter(request -> request.isApproved()
        && request.getPages() > minPages)
```

在 `ai-check/` 依講義編譯及執行 `AiCandidate`。

哪一筆已受理的申請會錯失門檻 5？固定六筆的門檻 3 又會漏掉哪兩筆？

<!-- 15 分鐘含修正。先看 3、5、空來源的實際輸出。每人自行修改判斷後再執行。 -->

---
## A4｜同一批資料重測

1. 比對門檻 3、門檻 5 和空來源。
2. 記下哪一行使結果改變。
3. 說明你採納了哪些建議，以及理由。

若測試清單裡每一筆都大於門檻，你能看出這個錯誤嗎？

<!-- 讓學生指出相等案例是最小反例。講義的三欄各要有本人的實際結果。 -->

---
## 作業｜從 ID 清單轉到總頁數

同一條篩選規則，這次要把每筆的**頁數**加起來。

| 管線目標 | 轉換 | 終端操作 |
|---|---|---|
| ID 清單 | `map` 產生 ID 字串 | `collect` |
| 頁數總和 | `mapToLong` 取得頁數 | `sum()` |

回到 `StreamPipelineDemo.java` 看頁數加總，再開啟 `assignment.md`。

<!-- 10 分鐘。展示獨立的 pages.stream().mapToLong(value -> value).sum()。讓學生先手算報表門檻 3、5 及空清單的總頁數。 -->

---
## 把案例交給第 14 週

| 測試需要的資料 | 本週已有的證據 |
|---|---|
| 輸入 | 固定三種門檻、空資料或自選資料 |
| 預期 | 手算的完整 ID 或總頁數 |
| 實際 | 報表方法回傳的清單或頁數 |

寫下一組能重跑的案例。下週用 JUnit 表達預期與實際的比較。

<!-- 5 分鐘。介紹可直接呼叫方法的好處。今日不設定 JUnit。 -->

---
## 最後 15 分鐘｜保存與取回

- 檢查 Changes，提交兩個 Java 檔及 `LAB_REPORT.md`、`AI_USAGE.md`。
- 在 GitHub Desktop 完成 commit 並 Push origin，核對遠端。
- 在另一個本機位置取回後重編譯執行，記錄結果。

這次結果裡，哪一筆最能證明你有檢查門檻邊界？

<!-- 依講義核對交付。排除 .class、out 和 ai-check。學生數量較多時先安排同儕核對，再由教師看遠端證據。 -->
