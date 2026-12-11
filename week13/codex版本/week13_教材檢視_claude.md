# 第 13 週 Codex 教材檢視（claude）

本檔由 Anthropic Claude（Claude Code）於 2026-12-09 撰寫，檢視 `week13/codex版本/` 教材並記錄本份投影片 `week13_slides_codex_claude.md`／`.html` 的製作依據。檢視當時只回報，未修改 codex 原有檔案。

> **2026-12-09 更新（claude）**：教師指示「套用兩項建議」後，已改 8 個 Java 檔（examples 2、starter 2、teacher 2、ai 1、tools/ReportChecks 1），**只動註解**：程式邏輯、`BEGIN/END` 區塊、TODO 文字與 `main` 裡的註解呼叫都沒改；`starter/PrintRequest.java` 與 `teacher/PrintRequest.java` 仍逐位元組相同；行尾維持 LF。starter 的註解不寫出各筆的判定理由，避免洩漏講義 A2 的預測答案。可選 3（import 說明）也一併在 starter 檔頭補上。改完後 `python -X utf8 tools/verify.py` 全部通過。檔頭使 `RunnableDemo.java` 行號下移，本份投影片引用的行號已更新為第 22、23、26～29 行並重新匯出。`week13_slides_codex.md`／`.html` 與其他文件未動。

## 一、實測範圍（Windows、OpenJDK 22 build 22+36-2370、javac 22）

| 項目 | 結果 |
|---|---|
| `python -X utf8 tools/verify.py` | 全部通過：「Java 範例、A1～A3 完成路徑、教師案例、作業與 AI 重測通過。文件檢查通過。投影片 21 頁。」 |
| examples（乾淨目錄、`-Xlint:all`） | 無警告。`RunnableDemo` 4 行、`StreamPipelineDemo` 2 行（`標籤=[4 頁, 5 頁]`、`原清單總頁數=12`），與 README、教師筆記一致 |
| starter | 可編譯、無警告；只印「尚未完成。請依講義完成 A1～A3，再啟用對應輸出。」安全結束，未洩漏答案 |
| starter 填入 A1、A2 的中間階段 | `A1 P06=true`、`A1 P03=false`、`迴圈 3 頁=[P06, P02, P01]`＋起始提示（投影片 A2 核對頁引用） |
| teacher | 9 行輸出，前 6 行與教師筆記「按講義完成 A1～A3」逐行相同；總頁數 11／5／0 與作業一致 |
| ai（搭配 `PrintRequest`） | `候選 3 頁=[P02]`、`候選 5 頁=[]`、`候選 空來源=[]`，與講義、教師筆記一致 |
| 教師隔離實驗（投影片引用，不在 codex 檔案中） | ① `map` 在 `filter` 前：`cannot find symbol … location: variable id of type String`；② 少 `collect`：`incompatible types: no instance(s) of type variable(s) R exist so that Stream<R> conforms to List<String>`；③ 改 `minPages` 後在 Lambda 讀：`must be final or effectively final`；④ 區塊 Lambda 少 `return`：`not a statement`；⑤ 重用 Stream：`IllegalStateException: stream has already been operated upon or closed`；⑥ 在 `filter`／`map` 加印：建立管線時不印，`collect` 後逐筆印；⑦ `Predicate`／`Function` 示意片段：`true`、`true`、`P06` |

TODO 編號（A1～A3）、講義題號、教師 `BEGIN/END` 區塊、作業方法簽名與預期輸出互相一致；public class 與檔名相符；starter 與 teacher 分開編譯。**未發現錯誤。**

## 二、建議（claude 建議，2026-12-09 已套用）

### 建議 1：week13 的 Java 檔沒有沿用第 4～12 週的註解格式

第 4～12 週的 codex 程式都已補上 `// 類別：…（角色）`、`// 意義：…`、`// 作用：…` 檔頭，以及每個欄位、方法前的說明。第 13 週 8 個 Java 檔沒有這個格式，學生也無法從檔頭分辨「教師示範／學生 TODO／教師解答／模擬 AI」：

- `examples/RunnableDemo.java:1`、`examples/StreamPipelineDemo.java:5`：沒有檔頭。
- `starter/PrintReport.java:8` 與 `teacher/PrintReport.java:8`：同名類別，檔頭沒寫是起始版還是解答。
- `starter/PrintReport.java` 的 `reviewRule`、`idsByLoop`、`idsByStream`、`sampleRequests`：沒有方法前說明（參數、回傳值、輸入契約）。

建議措辭（以 starter 為例）：

```java
// 類別：PrintReport（列印申請報表，學生起始版）
// 意義：把一批已審核完的列印申請整理成報表：哪些申請該留下、留下的 ID 依原順序排好。
// 作用：A1 寫一個判斷 Lambda，A2 用 for 迴圈、A3 用 Stream 做出同一份 ID 清單。
//       main 已經準備好每一題的呼叫，先註解起來；完成一題就取消該題的註解，再重新編譯執行。
```

### 建議 2：`RunnableDemo` 使用了沒教過的巢狀類別，檔案裡沒有說明

`examples/RunnableDemo.java:2` 的 `private static class PrintBanner implements Runnable` 是巢狀類別，前幾週沒教。建議在上方補一句：

```java
// PrintBanner 寫在 RunnableDemo 裡面（巢狀類別），只是為了讓範例只有一個檔。
// 用法和獨立一個檔的類別一樣：實作 Runnable、寫出 run()，就和第 12 週的 PrintTask 相同。
```

本份投影片第 12 頁已在講述時補充這一點。

（以上兩項所列行號為套用前的位置。）

## 三、可選

1. `week13_slides_codex.md:169`：表頭「來源依序為 1、4、2、5」與同一列的「1、4、2、5」重複，讀起來像資料而不是欄名；可改成「這一段之後的內容」。
2. `assignment.md:22`：「每組可在 `main` 個別呼叫，新建一次查詢即可」意思不夠清楚；可改成「每組案例在 `main` 各呼叫一次方法，印出結果即可」。
3. （2026-12-09 已隨建議 1 套用）`starter/PrintReport.java:1`、`:6`：起始版已 import `ArrayList`、`Collectors`，A2、A3 才用到。可加一句註解說明這是先準備好的 import，避免學生以為要刪除。

## 四、本份投影片（`week13_slides_codex_claude.md`／`.html`，58 頁）的設計

- **順序依教師要求**：第一部分只講 `examples/`（`RunnableDemo` → 功能介面 → `StreamPipelineDemo` → 延遲執行、Stream 只能用一次），講完才進第二部分 `starter/`（A1 → A2 → A3），第三部分是 `ai/`（A4）、作業、保存；`teacher/` 答案只放附錄。因此講義 A1 第 1、2 題與 A3 開頭的示範在第一部分完成，`StreamPipelineDemo` 由 codex 教師筆記的第 2 節移到第 1 節；三節時間在投影片第 5 頁重新分配（備課估計，未試教）。
- **文字說明**：每個範例都有「程式全貌 → 拆解 → 先預測 → JDK 22 實測答案」；Lambda 拆成目標型別、參數、箭頭、內容四個位置；補 C# LINQ 對照（`=>`／`Where`／`Select`）；A3 的完整管線圖放在學生完成後才出現，避免變成答案提示。
- **UML（`diagrams/*_claude.puml／.svg`，7 張）**：第 12 週 → 第 13 週有延續關係（同一校園列印情境、同一個 `Runnable` 介面），所以畫了演進圖：
  - `start_w12_claude`：上週 `PrintTask implements Runnable` 的寫法與本週問題
  - `runnable_lambda_claude`：具名類別與 Lambda 都實作 `Runnable`
  - `functional_if_claude`：`Runnable`／`Predicate`／`Function` 與對應的 Lambda
  - `pipeline_claude`：報表管線每一段的元素型別（門檻 3）
  - `starter_todo_w13_claude`：starter 兩檔與 TODO A1～A3 位置
  - `ai_boundary_claude`：`>` 與 `>=` 差在剛好等於門檻的資料
  - `evolution_w13_claude`：第 12 週 → 第 13 週類別演進（另附對照表頁）
- **驗證**：Marp CLI 匯出 HTML 與 58 張 PNG，逐頁目視檢查；修正 4 頁圖片過高壓到頁尾、演進圖拆成 UML 頁與對照表頁、`RunnableDemo` 程式頁縮行。58 頁全部標 `by-claude`。
- **尚未驗證**：學生試教、VS Code／IntelliJ GUI 操作、真實 GitHub 操作、真實 AI 對話、教室投影機實際字級。

## 五、範例教學適用性再檢視（claude，2026-12-09）

> **更新（claude）**：教師指示「全部套用」後，以下必要 1、建議 2～4、可選 5 都已套用：AI 紀錄範本的虛構示範改為「漏查受理狀態」與門檻 2、4（數值以教師解答與只看頁數的副本實際執行核對）；`RunnableDemo` 各印「具名類別：準備報表」「Lambda：準備報表」；新增 `examples/PredicateFunctionDemo.java`（與 `src/PrintRequest.java` 一起編譯，每次 javac 仍只有兩個檔）；`StreamPipelineDemo` 改為 `5、1、4、2` 與 `int minPages = 4;`；README 與講義 A2 補上「三頁以上要排入人工裝訂」的情境。同步了 README、講義、教師筆記、`tools/README.md`、`tools/verify.py`、`verification.md`（新增 claude 小節）、codex 投影片第 4、5、6、11、12 頁與本份投影片及 2 張圖。`verify.py` 全部通過，examples 另以 `--release 8` 編譯成功。`week13_教材生成規劃.md` 是 codex 的規劃紀錄，未改。

依教師要求，從「學生能否靠範例完成練習、範例會不會先洩漏答案」再看一次 examples、starter、ai 與 AI 紀錄範本。原型在暫存目錄以 JDK 22 編譯執行，另以 `--release 8` 確認仍可編譯。

### 做得好、建議保留

- **資料設計有辨識力**：固定六筆不依 ID 排序（可抓排序錯誤），P06、P01 剛好 3 頁、P02 剛好 5 頁（可抓 `>`），P03 5 頁但退件（可抓漏掉 `isApproved()`）。
- **一個範例只加一項新負擔**：`RunnableDemo` 只教 Lambda 語法與執行時機；`StreamPipelineDemo` 只教管線四段，加總放在第二條管線留給作業。
- **先迴圈、後 Stream**：A2 與 A3 的輸出必須相同，學生能用自己的迴圈版驗證 Stream 版，不必相信 API。
- **AI 反例很真實**：只差一個 `>`，空清單案例照樣通過，正好帶出「通過一個案例不代表正確」。

### 必要

**1. AI 紀錄範本的虛構示範直接寫出 A4 的答案，而且第一節就發給學生。**
`AI_USAGE_template.md:23-25` 的「虛構示範」寫了候選條件 `getPages() > minPages`、門檻 3 只剩 `[P02]`、漏掉恰好三頁的 P06 與 P01、改成 `>=`，以及修正後的三組結果，等於 A4 的完整答案。`teacher_notes.md:3` 寫「開始前發放首頁、講義、examples、starter 和 AI 紀錄範本」，學生在第三節看到候選程式前就讀得到。
建議虛構示範換成**不同的錯誤**，只示範欄位怎麼填，例如：

> 教師模擬候選在 `filter` 只寫 `request.getPages() >= minPages`，漏了受理狀態。本人以門檻 3 執行，得到 `[P06, P03, P02, P01]`，多出退件的 P03。拒絕這個建議，在條件加上 `isApproved()` 後重測……

這樣仍是完整、明標虛構的示範，但不會預告 `>`／`>=` 這個反例。

### 建議

**2. `RunnableDemo` 兩個工作印出相同文字，看輸出分不出是哪一個。**
兩個工作都印「準備報表」，輸出第 2、3 行一模一樣。講義 A1 第 1 題要學生「指出具名類別與 Lambda 分別在哪一行被呼叫」，小實驗「把其中一次 `run()` 註解」也只會少一行，看不出少的是哪一個工作。建議兩個工作各印自己的名稱，原型實測輸出：

```text
已準備兩個工作
具名類別：準備報表
Lambda：準備報表
示範結束
```

**3. 從 `Runnable` 跳到 A1 的 `Predicate<PrintRequest>`，中間沒有可以執行的範例。**
`RunnableDemo` 的 Lambda 沒有參數、不回傳值；A1 卻要學生自己寫「有一個參數、回傳 boolean、型別帶泛型」的 Lambda。講義 A1 第 2 題只能看投影片的表格作答，`test`／`apply` 在 A1 之前沒有任何可執行的示範（claude 投影片第 18 頁補了片段，但它不在學生拿到的 examples 裡）。
建議在 examples 加一個短例，只用**單一條件**和**取頁數**，不重複 A1（兩個條件）與 A3（取 ID）的答案。原型 `RuleDemo` 實測輸出：

```java
Predicate<PrintRequest> isApproved = request -> request.isApproved();
Function<PrintRequest, Integer> toPages = request -> request.getPages();
```

```text
已建立兩個 Lambda
P04 已受理=true
P03 已受理=false
P03 頁數=5
```

此例需要 `PrintRequest.java` 一起編譯，可放在 examples 並說明「與 starter 同一個資料類別」，或改放在講義 A1 第 2 題當作先跑再答的小練習。

**4. `StreamPipelineDemo` 的結果看不出「保留來源順序」，門檻也沒有用變數。**
來源 `1, 4, 2, 5` 篩選後得到 `4, 5`，剛好也是由小到大，學生無法分辨是「保留原順序」還是「排好序」；但 A2、A3、A4 都把「保留來源順序」列為需求。另外範例的門檻是寫死的 `4`，A3 卻要在 Lambda 裡讀參數 `minPages`。
建議資料改成 `5, 1, 4, 2`，並把門檻寫成區域變數 `int minPages = 4;`。原型實測：`標籤=[5 頁, 4 頁]`、`原清單總頁數=12`，總和不變，同時示範了 Lambda 讀取外部變數。
注意：這會改到 README、講義、教師筆記、`tools/verify.py` 的預期輸出，以及兩份投影片的對應頁，需一起同步。

### 可選

**5. 沒說明「至少三頁」這條規則的用途。**
README 與講義只寫「找出已受理且至少三頁的紀錄」，沒說為什麼要找。共用技能要求範例要有實際情境；可在講義 A2 開頭補一句，例如「三頁以上的申請要排入人工裝訂，承辦人想先拿到名單」，學生比較能理解門檻與「含等於」的重要性。

### 若採納建議 2～4，需要同步的地方

| 建議 | 影響的檔案 |
|---|---|
| 2 | `examples/RunnableDemo.java`、講義 A1、教師筆記、`verification.md`、`tools/verify.py`、兩份投影片 |
| 3 | 新增 examples 檔（或講義 A1）、README 檔案表與命令、教師筆記、`tools/verify.py`、兩份投影片 |
| 4 | `examples/StreamPipelineDemo.java`、教師筆記、`verification.md`、`tools/verify.py`、兩份投影片的表格與輸出 |
