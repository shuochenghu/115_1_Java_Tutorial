# 設計（plan）｜器材借用系統 v1.1

> 各組請改成自己的檔名 `specs/plan.md`。
> `spec.md` 回答「要做什麼」，`plan.md` 回答「**用哪些類別、怎麼分工合作**」。每個設計決定都要說得出理由，而且要能追溯回規格。

## 1. 從規格找出類別

把 `spec.md` 的文字拿來畫線：**名詞**是類別或欄位的候選，**動詞**是方法的候選，「**依種類不同**」「**依身分不同**」這種句子就是多型的訊號。

| 規格裡的句子 | 找到的東西 | 設計結果 |
|---|---|---|
| 「器材……每件有唯一編號」 | 名詞：器材、編號 | `Equipment` 類別、`id` 欄位 |
| 「借期與罰金**依器材種類**」（R1） | 多型訊號 | `Equipment` 設為抽象類別，`Laptop`、`Camera`、`Projector` 各自覆寫借期與罰金 |
| 「上限**依身分**」（R2） | 多型訊號 | `Borrower` 介面，`Student`、`Staff` 實作 |
| 「誰、第幾天、借了哪件、第幾天要還」 | 一組一起出現的資料 | `Loan` 類別 |
| 「登記借出」「登記歸還」「查詢」 | 動詞 | `LoanSystem` 的 `borrow`、`returnEquipment`、`printLoans` |
| 「查詢全部」與「查詢某人」 | 同一動作、不同條件 | `printLoans()` 與 `printLoans(Borrower)` 過載 |
| 「成功／拒絕，並說明原因與罰金」 | 一次操作的結果 | `LoanResult` 類別 |

## 2. 類別圖

![器材借用系統類別圖](../diagrams/class_diagram_claude.svg)

PlantUML 原始檔：[`diagrams/class_diagram_claude.puml`](../diagrams/class_diagram_claude.puml)

## 3. 責任表

| 類別 | 知道什麼（欄位） | 會做什麼（方法） | 對應 AC |
|---|---|---|---|
| `Equipment`（抽象） | 編號、名稱、是否借出 | 回報可否借；標示借出／歸還；用每天罰金算出總罰金；排出顯示文字 | 1.1–1.3、2.1–2.3 |
| `Laptop`／`Camera`／`Projector` | （不另外加欄位） | 回答種類名稱、借期、每天罰金 | 1.1、1.2、2.2、2.3、4.1、4.2 |
| `Borrower`（介面） | — | 規定借用人要回答編號、姓名、身分、上限 | 1.4、1.5 |
| `Student`／`Staff` | 編號、姓名 | 回答身分名稱與上限 | 1.4、1.5 |
| `Loan` | 器材、借用人、借出日、到期日 | 算出到期日；算出某天歸還的逾期天數 | 1.1、1.2、2.1–2.3 |
| `LoanResult` | 成功與否、訊息、罰金 | 只提供讀取 | 全部 |
| `LoanSystem` | 器材清單、借用中清單 | 借出（含 R5 檢查順序）、歸還、查詢 | 全部 |
| `AcceptanceCheck` | 通過數、總數 | 每條 AC 一個檢查方法 | 全部 |
| `DemoScenario` | — | 展示用的固定劇本 | 展示情境 |

## 4. 物件導向設計決定與理由

| 決定 | 選擇 | 為什麼這樣選 | 考慮過但沒選 |
|---|---|---|---|
| D1 器材種類 | 抽象類別 `Equipment` + 子類別 | 三種器材有**共同資料**（編號、名稱、借出狀態）要繼承，只有數字不同 | 用 `String type` 加 `if` 判斷：每加一種器材就要改所有 `if` |
| D2 借用人身分 | 介面 `Borrower` | 學生與教職員**沒有共同的程式碼**要繼承，只是「都要能回答上限」 | 抽象類別：可以，但會繼承到用不到的東西，示範兩種寫法也比較完整 |
| D3 罰金計算放哪 | `Equipment.calculateLateFee` 寫一次，呼叫抽象的 `getLateFeePerDay()` | 公式對所有器材相同，只有單價不同；子類別不必重複公式 | 每個子類別各寫一份公式：重複三次，改公式要改三處 |
| D4 拒絕怎麼回報 | 回傳 `LoanResult` | 只用第 1–10 週語法就能表達；物件可以同時帶成功與否、訊息、罰金 | 回傳 `String`：驗收時只能比對文字，容易因標點不同而失敗 |
| D5 查詢 | `loanLines` 與 `printLoans` 各兩個過載版本 | 「全部」與「某人」是同一個動作，名稱相同比較好記 | `printAllLoans`、`printLoansOf`：也可以，但這裡示範過載 |
| D6 同一人判斷 | 比對 `getId()` 字串 | 規格說編號唯一；用 `equals` 比字串內容 | 用 `==` 比物件：同一個人被建立兩次就會判斷錯誤 |
| D7 找不到器材 | `indexOfEquipment` 找不到時回傳 -1 | 和第 4 週在陣列裡找資料的寫法相同 | — |

**v1.1 驗證了 D1**：新增投影機只多寫 `Projector.java`，並在 `DemoScenario`、`AcceptanceCheck` 登記一台，`LoanSystem`、`Loan`、`Equipment` 完全不用改。

## 5. 新語法申請

| 語法 | 用途 | 是否同意 |
|---|---|---|
| （無） | 本範例只用第 1–10 週語法 | — |

## 6. 檔案結構

```text
equipment-loan/
  specs/        constitution.md、spec.md、plan.md、tasks.md
  diagrams/     class_diagram.puml、class_diagram.svg
  src/          所有 .java 檔
  AI_USAGE.md
  README.md
```

編譯與執行（在 `equipment-loan` 目錄）：

```powershell
javac -encoding UTF-8 -d out src/*.java
java -cp out AcceptanceCheck
java -cp out DemoScenario
```
