# 第 13 週教材製作規劃｜Lambda 運算式與 Stream API

適用於 115 學年度第 1 學期第 13 週（2026/12/06～12/12）。對象是已有 C# WinForms 基礎的資管二年級學生，安排三節各 50 分鐘，休息另計。用「校園列印申請報表」延續第 12 週情境，從具名 `Runnable` 認識 Lambda，再把迴圈中的篩選與轉換改寫成 Stream。第 14 週可用同一批案例引入 JUnit。

## 學習目標與先備診斷

1. 讀出功能介面在本例中的參數與回傳要求，能解釋 `Runnable.run()`、`Predicate<PrintRequest>.test()` 和 `Function<PrintRequest, String>.apply()` 各何時執行。
2. 先用增強型 `for` 迴圈執行報表規則，再用 `filter → map → collect` 產生相同結果，能說明每個階段的元素型別與輸出順序。
3. 從需求寫出包含臨界值的案例，對照 AI 建議與預期結果，修改後用同一批資料重測，保留第 14 週可轉成斷言的證據。

開場用兩題診斷。先給一小段具名 `Runnable`，請學生指出工作內容寫在哪裡、何時才執行。再給三筆有頁數與受理狀態的物件，請學生用 `if` 與 `List<PrintRequest>` 說明哪些編號被加入結果。投影片配一張型別對照表，補強第 9 週介面及第 11 週泛型容器的概念。教師提供所有起始資料與示範碼，學生可用新資料夾開始，即使第 12 週作業還沒完成也能操作。

以順序 Stream 為教學範圍。方法參考留作延伸閱讀，`parallelStream()`、分組收集器、複雜 `reduce`、執行緒共享資料及 JUnit 語法留到適合的單元。

## 報表契約與固定資料

- 每筆 `PrintRequest` 有 `id`、`pages` 和 `approved`。教師提供建構子與 getter，欄位以 `private final` 儲存。這批合成資料代表不同申請者的既有處理結果。頁數為 1～5，受理狀態由資料提供。
- 來源是有順序的 `List<PrintRequest>`，允許空清單，清單、元素與編號皆為非 null。門檻 `minPages` 為 1～5 的整數，由呼叫端提供。
- 只保留「已受理且頁數至少為門檻」的資料。`>=` 包含恰好等於門檻的資料。回傳編號清單時保留來源順序及每筆符合的資料，保留來源清單及物件原樣。無符合資料回傳空清單。
- 方法接收資料與門檻並回傳結果，固定資料與顯示由 `main` 負責。教材給定合法資料，將文字輸入、額度扣除及例外處理留在第 12 週原情境。

| 來源順序 | 編號 | 頁數 | 已受理 |
|---:|---|---:|---|
| 1 | P04 | 2 | 是 |
| 2 | P06 | 3 | 是 |
| 3 | P03 | 5 | 否 |
| 4 | P02 | 5 | 是 |
| 5 | P05 | 1 | 是 |
| 6 | P01 | 3 | 是 |

課堂使用 `idsByLoop(List<PrintRequest> requests, int minPages)` 與 `idsByStream(List<PrintRequest> requests, int minPages)`，兩者皆回傳 `List<String>`。作業新增 `long totalApprovedPagesAtLeast(List<PrintRequest> requests, int minPages)`，沿用同一篩選規則加總頁數。

| 驗收資料 | 門檻 | 預期編號 | 作業預期總頁數 | 觀察重點 |
|---|---:|---|---:|---|
| 固定六筆 | 1 | `[P04, P06, P02, P05, P01]` | 14 | 納入一頁，保留原順序 |
| 固定六筆 | 3 | `[P06, P02, P01]` | 11 | 納入兩筆剛好三頁，排除五頁但未受理的 P03 |
| 固定六筆 | 5 | `[P02]` | 5 | 門檻上界與等於門檻 |
| 空清單 | 3 | `[]` | 0 | 空來源 |
| 僅 P03 | 1 | `[]` | 0 | 有資料且達頁數門檻，仍因未受理排除 |
| 僅 P04、P05 | 3 | `[]` | 0 | 有受理資料，皆低於門檻 |

用固定資料連續查詢門檻 3、5、3，兩次門檻 3 的清單須相同，來源六筆的內容與順序須保持。教師版以完整清單比對，才能抓出排序、漏筆及只比筆數的問題。

## 三節課安排

| 節次 | 時間與活動 | 學生交付證據 |
|---|---|---|
| 第 1 節｜Lambda 如何對應介面 | 8 分鐘先備診斷，12 分鐘比較具名 `Runnable` 與 `() -> ...`，10 分鐘從 `test` 和 `apply` 看參數與回傳值，15 分鐘 A1 寫 Lambda 並驗證，5 分鐘同儕說明 | 本人寫的 `Predicate<PrintRequest>` 對剛好三頁與已退件資料的兩次判斷，能說明何時執行 Lambda |
| 第 2 節｜從迴圈到 Stream | 10 分鐘手算固定六筆，12 分鐘 A2 寫迴圈，8 分鐘以短例示範 Stream 階段，15 分鐘 A3 完成報表管線，5 分鐘核對順序與空清單 | 逐筆預測表、迴圈與 Stream 的完整結果、各階段元素型別 |
| 第 3 節｜審查邊界與保存 | 5 分鐘備份人工初版並寫邊界規格，15 分鐘 A4 重現並修正 AI 反例，10 分鐘示範 `mapToLong` 和 `sum` 並寫作業預期，5 分鐘說明第 14 週會如何使用案例，15 分鐘保存與取回驗證 | 本人反例輸出、修改與重測紀錄，以及一組可重跑的期望值 |

### 示範、引導與獨立實作

- `RunnableDemo.java` 重建第 12 週工作介面的最小版。教師將印一行文字的具名 `Runnable` 與 Lambda 各宣告一次，再各呼叫 `run()`，用輸出位置說明宣告和執行的時機。此活動直接在 `main` 執行 `run()`。一起回顧第 12 週透過 `Thread.start()` 啟動執行緒的做法。
- A1 先問 `test` 的參數從哪裡來、為什麼結果是 `boolean`，再讓學生自行寫出「已受理且至少三頁」的 Lambda 並執行。`Function<PrintRequest, String>` 用短例說明轉換後的單筆值，後續再接到 `map`。
- A2 教師提供固定資料、方法簽名、入口和空結果骨架。學生自行寫迴圈、判斷、加入編號，先用書面預測核對人工版。
- A3 教師用不同的短資料示意 `filter` 保留資料、`map` 改變每筆值、`collect` 取得清單。學生自行完成同一報表的 `filter`、`map` 與終端操作。練習先指出型別依序為 `Stream<PrintRequest>`、`Stream<String>`、`List<String>`，再核對迴圈與 Stream。
- 說明中間操作為延遲執行，有終端操作才會處理資料以產生結果。每次報表從來源建立新 Stream。`minPages` 供 Lambda 讀取，方法內保持原值。若進度落後，省略延伸閱讀並提供管線結構提示，保留學生自行撰寫篩選條件、轉換、重測及成果保存的時間。

## AI 協作與期末專題可沿用的驗證方式

學生先存人工版，將需求寫成可檢查的四點：受理狀態、門檻包含等於、原順序、空清單結果。教師給一份明標「模擬 AI 建議」的候選版本，錯誤只有篩選條件把 `>=` 改成 `>`。學生在 `ai-check/` 的獨立副本操作，迴圈版保留原規則供比對。

1. 先算門檻 3 的應得編號 `[P06, P02, P01]`，圈出等於門檻的兩筆以及頁數達標卻退件的 P03。
2. 編譯執行候選版，觀察門檻 3 只剩 `[P02]`，門檻 5 變為 `[]`。指出漏掉恰好達門檻的資料。
3. 修正比較運算子，使用相同資料重跑門檻 3、5，再測空清單。按完整編號與順序核對，把採納、拒絕或修改的理由記入 `AI_USAGE.md`。

若學生使用真實 AI，只提供合成資料及需求，記錄這次實際的 Prompt 摘要、採納情況、本人驗證與最後修改。若未使用真實 AI，註明完成教師模擬活動並記錄本人實測。範本附一筆明標為虛構的填寫示例。

## 課後作業與第 14 週交接

必做預估 20～30 分鐘。學生在既有報表加入符合條件的總頁數，將通過篩選的申請轉成 `long` 頁數後以 `sum()` 加總，空結果為 0。可使用課堂示範的 `mapToLong` 操作，但篩選、取值及驗證由學生完成。提交門檻 3、門檻 5、空清單及一個自選資料集的預期值、實測值與理由。選做可用普通迴圈算同一批總頁數，指出兩種寫法各適合在哪裡閱讀、設中斷點及檢查資料。

| 評量面向 | 配分建議 | 可觀察證據 |
|---|---:|---|
| Lambda 與階段說明 | 20% | 判斷函式的輸入與回傳值正確，能解釋 `filter`、`map` 各留下什麼 |
| 報表程式正確性 | 35% | 迴圈與 Stream 符合契約，能處理原順序、臨界值及空資料 |
| AI 審查與重測 | 25% | 有人工版、錯誤輸出、最小修正、同案例重測及採納理由 |
| 加總與保存 | 20% | 加總案例正確，程式、實作與 AI 紀錄可取回重跑 |

第 14 週可重新提供第 13 週教師版與固定資料，把「輸入清單、門檻、預期清單或總頁數」轉成 JUnit 測試。建議由等於門檻、頁數達標但未受理、空資料三種案例起步。保留報表方法的輸入與回傳，教師可直接呼叫方法比對結果。第 13 週用 `main` 顯示與教師檢查工具驗證。

## 教材交付與製作順序

交付位置為 `week13/codex版本/`，學生活動維持一個單檔示範與一組兩檔實作，以 VS Code 操作，已有 IntelliJ IDEA 的學生可沿用。所有程式採一般 Java，範圍內的 Lambda 和 Stream API 可自 Java 8 使用，編譯指令沿用現有 `javac`，記錄實際版本。

| 交付項目 | 製作重點 |
|---|---|
| `README.md`、`examples/RunnableDemo.java` | 獨立起點、教學目標、工作目錄、執行命令與預期輸出 |
| `starter/`、`teacher/` | `PrintRequest.java` 與 `PrintReport.java`。起始版可編譯並明示未完成，保留 A1～A3 的學生工作。教師版附完整解答與加總 |
| `student_lab.md`、`teacher_notes.md` | A1～A4 的預測、實測、修改、反思欄與逐題教師答案及診斷 |
| `assignment.md`、`AI_USAGE_template.md`、`ai/` | 作業規則、評分、本人紀錄、模擬候選副本及隔離操作 |
| `week13_slides_codex.md` 與 `.html` | Marp 三節課投影片，包含講者備註、型別對照、階段圖與實作檔案入口 |
| `tools/`、`handoff.md`、`verification.md` | 可重跑比對工具、第 14 週資料契約及實際驗證證據 |

先做教師解答及案例比對，再製作 starter、講義、作業與教師筆記；內容對齊後匯出 Marp HTML，完成版面檢查與交接。教師答案、起始檔與 AI 錯誤副本各自編譯到乾淨輸出目錄。投影片驗收檢查投影尺寸的程式碼、表格和活動入口。

學生將完成的 Java 程式放在既有 `115_1_Java/YYYY_MM_DD/java-13/src/`，`LAB_REPORT.md`、`AI_USAGE.md` 放在當日資料夾，日期換成實際上課日。以 GitHub Desktop 檢查差異、commit、push、核對遠端，再另處取回重編譯。提交清單包含完成的程式與本人紀錄，編譯產物及 AI 錯誤副本留在本地。

## 本次規劃查核

已讀課綱、第 12 週說明／學生實作／教師程式與交接，以及第 9、11 週先備能力交接。工作區目前未有第 14 週教材，可依課綱的 JUnit 主題預先設計交接。

2026/12/09 以 Windows OpenJDK 22、`javac 22` 在暫存目錄執行最小原型。正常、模擬錯誤、單一條件修正版三份各自以 `javac -encoding UTF-8 -Xlint:all` 編譯且無警告。正常版的完整輸出符合上表六組預期，原型中門檻 3 的重複查詢結果一致，來源清單與初始快照相同。錯誤版重現門檻 3 只剩 `[P02]`、門檻 5 為 `[]`，修正後完整輸出與正常版一致。

以上驗證對應規格與臨時原型。正式起始碼、學生完成路徑、投影片與 HTML、IDE 操作、真實 GitHub／AI 以及課堂試教列入後續製作與查核。

## 參考資料

- 已查核專案內 Deitel《Java How to Program, Early Objects》11e EPUB 目錄。Lambda 與篩選、轉換參考第 17 章 §17.2～17.5，功能介面與 Lambda 細節參考 §17.8～17.9，物件串流參考 §17.12。方法參考列為延伸閱讀（§17.6）。
- 功能介面定義與 Lambda 執行時機。[JLS §9.8](https://docs.oracle.com/en/java/javase/26/docs/specs/jls/jls-9.html#jls-9.8)、[JLS §15.27](https://docs.oracle.com/en/java/javase/26/docs/specs/jls/jls-15.html#jls-15.27)
- `test`、`apply`、串流中間與終端操作，以及保留來源順序的清單收集。[Predicate](https://docs.oracle.com/javase/8/docs/api/java/util/function/Predicate.html)、[Function](https://docs.oracle.com/javase/8/docs/api/java/util/function/Function.html)、[Stream](https://docs.oracle.com/javase/8/docs/api/java/util/stream/Stream.html)、[Collectors.toList](https://docs.oracle.com/javase/8/docs/api/java/util/stream/Collectors.html#toList--)、[LongStream.sum](https://docs.oracle.com/javase/8/docs/api/java/util/stream/LongStream.html#sum--)
