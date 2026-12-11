# 第 13 週教師筆記｜Lambda 與列印報表

本週把具名工作的行為、回傳布林的篩選、回傳字串的轉換依次帶入。開始前發放首頁、講義、examples、starter 和 AI 紀錄範本，第三節再提供模擬候選檔。教師解答供備課與講評。

## 三節節奏

| 節次 | 分鐘 | 備課重點 |
|---|---|---|
| 1 | 8 診斷、12 具名工作、10 功能介面、15 A1、5 說明 | 從 WinForms 事件喚起呼叫時機，檢查 Java Lambda 的參數與回傳 |
| 2 | 10 手算、12 A2、8 短例、15 A3、5 核對 | 在給 Stream 前保存迴圈結果，抓出兩個版本共同違反需求的情形 |
| 3 | 5 保存初版、15 A4、10 作業引導、5 交接、15 保存 | 保留臨界值重測與最後保存時間 |

若 A2 進度落後，將範例兩個 Stream 的細節縮短成一條管線，給學生 `requests.stream()` 與收集操作的骨架，保留自己寫 `filter` 與 `map` 的工作。若學生只有一節補做時間，依 A1→A2→A3→A4 執行，先讓每一段有可核對的證據。

## 先備診斷與 A1

- `RunnableDemo` 依序印「已準備兩個工作」「具名類別：準備報表」「Lambda：準備報表」「示範結束」。兩個工作各印自己的名稱，學生可從輸出對應第 28、29 行的呼叫；把其中一行 `run()` 註解，就會少掉對應名稱的那一行。兩段工作都在目前的 main 執行緒執行。建立具名實例與指定 Lambda 提供工作內容，之後呼叫 `run()` 才執行。第 12 週交給 `Thread.start()` 執行是另外一步。
- `PredicateFunctionDemo` 依序印「已建立兩個 Lambda」「P04 已受理=true」「P03 已受理=false」「P03 頁數=5」。建立兩個 Lambda 時不印任何東西；`test(p04)`、`apply(p03)` 的引數就是 Lambda 參數 `request` 的值。此例只用單一條件與取頁數，刻意不和 A1 的兩個條件、A3 的取 ID 重複。
- A1 的 `reviewRule()` 回傳 `Predicate<PrintRequest>`。Lambda 接一個 `PrintRequest`，回傳 `request.isApproved() && request.getPages() >= 3`。P06 是 `true`，P03 是 `false`。`Function` 用 `apply(request)` 呼叫並得到結果：`PredicateFunctionDemo` 的 `toPages` 得到頁數，A3 的 `map` 則要得到 ID 字串（`Function<PrintRequest, String>`）。
- 若學生寫 `return request -> { 條件; };`，提醒區塊主體回傳布林時需明寫 `return`。可先用單一運算式主體。若程式仍印起始提示，檢查 `main` 呼叫是否已啟用，完成 A3 後可移除提示。

## A2 與 A3

A2 門檻 3 的六筆判定依序為排除、保留、排除、保留、排除、保留。P04、P05 頁數不足，P03 的審核結果為否。用 `ArrayList<String>` 收到的順序為 `[P06, P02, P01]`。

A3 的 `filter` 接一個判斷函式並保留 `PrintRequest`。 `map` 取出每筆的 ID，形成 `Stream<String>`。 `collect(Collectors.toList())` 取得 `List<String>`，依來源的遭遇順序收集；教材不依賴回傳清單的實作或可修改性。 `minPages` 未再賦值，可由 Lambda 讀取。每次方法呼叫從來源建立新 Stream。

`StreamPipelineDemo` 先印 `標籤=[5 頁, 4 頁]`，再印 `原清單總頁數=12`。來源 `5、1、4、2` 不是由小到大，結果維持 5 在 4 之前，可用來說明 Stream 保留來源順序、不會自動排序；門檻 `minPages` 是未再賦值的區域變數，示範 Lambda 讀取外部變數。第二行來自以原資料重新建立的數值管線。用此對照第 3 節作業的總頁數。

| 常見現象 | 診斷 |
|---|---|
| P03 出現在輸出 | 檢查有無考慮 `isApproved()`，以及兩條件是否用 AND |
| P06 或 P01 消失 | 比較 `>=` 與 `>` |
| `map` 後嘗試呼叫 `getPages()` | 先辨認元素已變成 `String`，把須讀原欄位的篩選放在轉換前 |
| 回傳資料型別不合 | 檢查有沒有收集成清單，而非直接回傳 `Stream<String>` |
| 清單順序對不上 | 依固定資料的來源順序逐筆對照，檢查排序、改寫來源或使用 Set 的位置 |
| 第二次查詢失敗 | 檢查是否重用已完成終端操作的 Stream |

按講義完成 A1～A3 時，`PrintReport` 的輸出如下。教師解答另多三行作業摘要。

```text
A1 P06=true
A1 P03=false
迴圈 3 頁=[P06, P02, P01]
Stream 3 頁=[P06, P02, P01]
Stream 5 頁=[P02]
Stream 空來源=[]
```

## A4 與課後作業

`AiCandidate` 的原始輸出為 `候選 3 頁=[P02]`、`候選 5 頁=[]`、`候選 空來源=[]`。P06、P01 恰好三頁，P02 恰好五頁。修正 `getPages() > minPages` 為 `getPages() >= minPages`，同三次呼叫後變為 `[P06, P02, P01]`、`[P02]`、`[]`。空資料案例本來就會通過，適合讓學生解釋單一通過案例的證明範圍。

作業用新的 Stream，先依相同規則篩選，再把符合的 `PrintRequest` 轉為 `long` 頁數，以 `sum()` 回傳數值。門檻 3 是 11，門檻 5 是 5，空來源是 0，自選案例依學生手算。可請學生把自選的退件資料設成五頁，確認它沒有貢獻任何頁數。

用[教師驗證工具](tools/README.md)在乾淨目錄檢查。教師 CLI 的結果供備課，學生應提交自己的預測、實測與保存證據。
