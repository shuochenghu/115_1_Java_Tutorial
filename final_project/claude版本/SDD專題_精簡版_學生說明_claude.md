# 期末專題｜精簡版 SDD 做法

> 範例專題「器材借用系統」在 [`equipment-loan/`](equipment-loan/)，程式與驗收結果都實際執行過；組員與 AI 對話是虛構示範。
> 專題限制：**只用第 1–10 週教過的語法**。

## 一句話

> **先寫 AC，再寫程式；用 AC 驗收；需求改了，先改 AC。**

SDD（Spec-Driven Development，規格驅動開發）不是新語法，而是做專題的順序。

### 兩個名詞

| 名詞 | 意思 | 範例 |
|---|---|---|
| **AC**（Acceptance Criteria，驗收條件） | 事先寫好「怎樣算做對」，每條都能判斷 PASS 或 FAIL | AC-1.4：學生借第 3 件 → 拒絕「拒絕：王小明 已達借用上限 2 件」 |
| **`AcceptanceCheck`** | 自己寫的 Java 驗收程式，一條 AC 對應一個檢查方法，執行一次就逐條印出 PASS／FAIL | AC-1.4 → `ac14()` |

### 為什麼要先寫 AC？

直接叫 AI「寫一個器材借用系統」，它會猜：到期日當天算不算逾期？學生能借幾件？每次猜的都不一樣，你們也無法判斷哪個對。**AC 就是「對」的標準。**

### 只要交三樣東西

1. `spec.md`：約定、使用者故事、AC、類別圖，**全部寫在這一份**
2. `src/`：程式，包含 `AcceptanceCheck.java`
3. `AI_USAGE.md`：AI 使用紀錄

---

## 四個步驟

```text
① 寫規格（故事＋AC） → ② 畫類別圖（找多型） → ③ 一次做一個故事，用 AC 驗收 → ④ 變更單：先改 AC
```

### ① 寫規格：使用者故事＋AC

範例：[`spec_精簡版_claude.md`](equipment-loan/spec_精簡版_claude.md)

**使用者故事**：身為＿＿，我要＿＿，以便＿＿。寫 **3 個**，每個故事指定一位**負責人**。

> US-1 身為櫃台人員，我要登記某人借走某件器材，以便知道器材在誰手上、何時要還。

**AC**：每個故事寫 **3 條**，用「前提／操作／預期」，**至少 1 條是被拒絕的情況**。預期要寫出**具體的值或整行訊息**。

| AC | 前提 | 操作 | 預期 |
|---|---|---|---|
| AC-1.1 | 王小明沒借東西 | 第 1 天借筆電 `NB-01` | 成功，到期日第 8 天 |
| AC-1.4 | 王小明已借 2 件 | 再借第 3 件 | 「拒絕：王小明 已達借用上限 2 件」 |

**好 AC 的檢驗**：兩個人照著它各自寫程式，結果會一樣嗎？

| ✗ 不能驗收 | ✓ 可以驗收 |
|---|---|
| 逾期要罰錢 | 第 1 天借筆電、第 10 天還，罰金 100 元 |
| 不能借太多 | 學生借第 3 件時拒絕，訊息為「拒絕：王小明 已達借用上限 2 件」 |

**另外寫兩行**：

- **輸入契約**：輸入保證在什麼範圍，例如「天數是 1～365 的整數」。範圍外不處理，但要寫出來。
- **不做的事**：例如預約、登入、存檔。寫出來，AI 和組員才不會多做。

**請 AI 找漏洞**（人先寫完第一版才用）：

```text
請只列出這份規格「沒有定義清楚」的情況，不要寫程式，也不要建議新增功能。
（貼上你們的規格）
```

AI 的建議逐條決定採納或拒絕，記進 `AI_USAGE.md`。

**G1 規格審查**：和另一組交換，用這份清單檢查對方：

- [ ] 3 個故事，每個都有負責人和 3 條 AC
- [ ] 每條 AC 的預期都有具體的值或訊息
- [ ] 每個故事至少 1 條被拒絕的情況
- [ ] 有輸入契約、不做的事
- [ ] 規格裡沒有寫類別名稱或方法名稱

**通過後才開始寫程式。**

### ② 畫類別圖：從規格找多型

在規格裡找這種句子：「**依種類不同**」「**依身分不同**」，那裡就是多型的位置。

| 規格裡的句子 | 設計 |
|---|---|
| 「借期與罰金**依器材種類**」 | 抽象類別 `Equipment`，子類別 `Laptop`、`Camera` 各自覆寫 |
| 「上限**依身分**」 | 介面 `Borrower`，`Student`、`Staff` 實作 |
| 「查詢全部」與「查詢某人」 | `printLoans()` 與 `printLoans(Borrower)` 過載 |

![類別圖](equipment-loan/diagrams/class_diagram_claude.svg)

在 `spec.md` 最後畫類別圖，再用 2–3 句寫**為什麼這樣設計**。

**程式最低要求**：

- [ ] 至少 5 個自訂類別，欄位都是 `private`
- [ ] 一組繼承，至少一個 `@Override` 改變了行為
- [ ] 抽象類別或介面，至少 2 種實作，放在同一個父型別的 `ArrayList` 裡使用
- [ ] 一組有意義的過載

### ③ 一次做一個故事，用 AC 驗收

**請 AI 實作時，一次只給一個故事**：

```text
【約定】只用第 1–10 週語法……（貼上 spec.md 第 0 節）
【AC】（只貼這個故事的 AC）
【任務】只實作 LoanSystem.borrow，不要改其他類別，不要加規格沒有的功能。
```

**把每條 AC 寫成 `AcceptanceCheck` 的一個方法**，「前提／操作／預期」直接對應三段程式：

```java
// AC-1.4：學生已借 2 件，再借第 3 件 → 拒絕，訊息寫出上限 2 件。
private static void ac14() {
    LoanSystem system = newSystem();                         // 前提：全新的系統
    Student student = new Student("S001", "王小明");
    system.borrow(student, "NB-01", 1);                      // 前提：已借 2 件
    system.borrow(student, "CAM-01", 1);
    LoanResult result = system.borrow(student, "NB-02", 1);  // 操作：借第 3 件
    check("AC-1.4", "學生借第3件被拒絕（上限2件）",              // 預期
            !result.isSuccess()
                    && result.getMessage().equals("拒絕：王小明 已達借用上限 2 件")
                    && system.countLoans(student) == 2);
}
```

`check` 收到 `true` 印 PASS、`false` 印 FAIL。只用 `if` 和 `boolean`，不需要任何測試工具。

**AC 怎麼抓到 AI 的錯**（教師模擬，但實際執行過）：AI 寫的 `borrow` 先檢查上限、再檢查已借出，語法全對，但違反規格的檢查順序：

```text
FAIL AC-1.7 同時違反兩條規則時，依檢查順序回報「已借出」
```

對調兩個 `if` 就修好。**沒有這條 AC，這個錯誤永遠不會被發現。**

**規則：每次 commit 前執行一次全部的 AC。**

### ④ 變更單：先改 AC，再改程式

G2 展示前，老師會給每組一張變更單。範例收到的是：「新增投影機，借期 1 天，逾期每天 200 元」。

1. **先改 `spec.md`**：加上 US-4、AC-4.1、AC-4.2
2. 在 `AcceptanceCheck` 加上 `ac41()`、`ac42()`
3. 新增 `Projector.java`
4. 執行全部 AC：舊的仍 PASS、新的也 PASS

範例只多寫了一個子類別，`LoanSystem` 一行都沒改。這就是用抽象類別的好處。

---

## 時程與繳交

| 次 | 課堂 | 繳交 |
|---|---|---|
| 1 | SDD 說明、AC 練習、分組選題 | `spec.md`：3 個故事、約 9 條 AC → **G1 規格審查** |
| 2 | 他組審查規格、畫類別圖、開始實作 | 程式與 `AcceptanceCheck` |
| 3 | 發變更單：先改 AC 再改程式 | **G2 展示**：全部 AC PASS、`AI_USAGE.md` |

- 一組一個 GitHub repo，不要放在個人 `115_1_Java` 的日期資料夾裡。
- G2 展示時，每人說明自己負責的故事：AC 是什麼、程式在哪、怎麼驗收。

## 範例檔案

```text
equipment-loan/
  spec_精簡版_claude.md        一頁式規格（約定、故事、AC、類別圖）
  AI_USAGE_精簡版_claude.md    AI 使用紀錄（虛構示範）
  diagrams/class_diagram_claude.svg
  src/                         12 個 Java 檔，含 AcceptanceCheck.java
```

你們的檔名不加 `_claude` 或「精簡版」，直接用 `spec.md`、`AI_USAGE.md`。

**自己跑一次**（在 `equipment-loan` 目錄）：

```powershell
javac -encoding UTF-8 -d out src/*.java
```

```powershell
java -cp out AcceptanceCheck
```

最後一行應為 `=== 通過 17 / 17 條 ===`。

**練習**：在 [`Loan.java`](equipment-loan/src/Loan.java) 把 `returnDay - dueDay` 改成 `returnDay - borrowDay`，先預測哪幾條 AC 會失敗，再執行比對。
