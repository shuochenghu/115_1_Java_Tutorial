# 期末專題 SDD 範例｜器材借用系統

## 用途

示範學生分組用 **SDD（規格驅動開發）** 完成期末專題的完整流程：團隊約定 → 需求規格 → 設計 → 任務 → 實作 → 驗收 → 需求變更。範例專題是「器材借用系統」，**只用第 1–10 週教過的語法**：類別與封裝、建構子、`ArrayList`、繼承與覆寫、抽象類別、介面、過載。沒有用到泛型類別設計、例外處理、Lambda／Stream、JUnit、日期 API、鍵盤輸入。

## 精簡版（時間較趕時使用，建議優先採用）

只保留最精華的部分：**先寫 AC，再寫程式；用 AC 驗收；需求改了，先改 AC。** 四個步驟、學生只交三樣東西（一份 `spec.md`、`src/`、`AI_USAGE.md`）、3 次課、兩個檢核點（G1 規格審查、G2 驗收展示）。範例程式與完整版共用，不另外修改。

| 檔案 | 給誰 | 內容 |
|---|---|---|
| [SDD專題_精簡版_學生說明_claude.md](SDD專題_精簡版_學生說明_claude.md) | 學生 | 四個步驟、AC 寫法、`AcceptanceCheck`、變更單、時程與繳交 |
| [SDD專題_精簡版_slides_claude.md](SDD專題_精簡版_slides_claude.md)／[HTML](SDD專題_精簡版_slides_claude.html) | 教師授課 | 15 頁，一節課講完，含兩個練習與講者備註 |
| [equipment-loan/spec_精簡版_claude.md](equipment-loan/spec_精簡版_claude.md) | 學生 | 一頁式規格範例：約定、規則、故事與 AC、輸入契約、類別圖與設計理由 |
| [equipment-loan/AI_USAGE_精簡版_claude.md](equipment-loan/AI_USAGE_精簡版_claude.md) | 學生 | 四欄 AI 使用紀錄（虛構示範） |

範例規格為了示範邊界情況寫了 17 條 AC，與 `AcceptanceCheck` 一一對應；學生每個故事 3 條、共約 9–10 條即可。

## 完整版檔案索引（教師參考，或給想多做的組別）

| 檔案 | 給誰 | 內容 |
|---|---|---|
| [SDD專題製作範例_器材借用系統_claude.md](SDD專題製作範例_器材借用系統_claude.md) | 學生 | **主要講解**：AC 與 `AcceptanceCheck` 的意思、每個 SDD 步驟做什麼、範例怎麼做、檢核清單、常見錯誤 |
| [SDD專題製作_slides_claude.md](SDD專題製作_slides_claude.md)／[HTML](SDD專題製作_slides_claude.html) | 教師授課 | Marp 投影片 33 頁，含講者備註、兩個課堂練習；HTML 需與 `equipment-loan/diagrams/` 一起分享 |
| [equipment-loan/specs/constitution_claude.md](equipment-loan/specs/constitution_claude.md) | 學生 | ① 團隊約定範例 |
| [equipment-loan/specs/spec_claude.md](equipment-loan/specs/spec_claude.md) | 學生 | ② 需求規格 v1.1：4 個使用者故事、17 條 AC、輸入契約 |
| [equipment-loan/specs/plan_claude.md](equipment-loan/specs/plan_claude.md) | 學生 | ③ 設計：從規格找類別、類別圖、責任表、設計理由 |
| [equipment-loan/specs/tasks_claude.md](equipment-loan/specs/tasks_claude.md) | 學生 | ④ 任務清單與 AC 追溯表 |
| [equipment-loan/src/](equipment-loan/src/) | 學生 | 12 個 Java 檔，含驗收程式 `AcceptanceCheck` 與展示劇本 `DemoScenario` |
| [equipment-loan/AI_USAGE_claude.md](equipment-loan/AI_USAGE_claude.md) | 學生 | AI 使用紀錄（**虛構示範**，含兩個模擬 AI 錯誤） |
| [equipment-loan/diagrams/](equipment-loan/diagrams/) | 學生 | 類別圖 PlantUML 原始檔與 SVG |
| [verification_claude.md](verification_claude.md) | 教師 | 本次實際驗證範圍與限制 |

## 執行

在 `equipment-loan` 目錄開終端機，任何已安裝的 JDK 均可：

```powershell
javac -encoding UTF-8 -d out src/*.java
```

```powershell
java -cp out AcceptanceCheck
```

```powershell
java -cp out DemoScenario
```

`AcceptanceCheck` 最後一行應為 `=== 通過 17 / 17 條 ===`。

在 IntelliJ IDEA 開啟 `equipment-loan`，把 `src` 標記為來源根目錄，再從 `AcceptanceCheck` 或 `DemoScenario` 的 `main` 執行。

### `DemoScenario` 預期輸出

```text
=== 器材借用系統 展示情境 ===
第1天 王小明借 NB-01 → 成功：王小明 借出 NB-01 筆電「ASUS 筆電」，到期日 第8天
第1天 王小明借 CAM-01 → 成功：王小明 借出 CAM-01 相機「Canon 相機」，到期日 第4天
第2天 王小明借 NB-02 → 拒絕：王小明 已達借用上限 2 件
第2天 陳老師借 NB-01 → 拒絕：NB-01 已借出
第2天 陳老師借 PJ-01 → 成功：陳老師 借出 PJ-01 投影機「Epson 投影機」，到期日 第3天
--- 第2天 全部借用中 ---
NB-01 筆電「ASUS 筆電」｜王小明（學生）｜第1天借出｜第8天到期
CAM-01 相機「Canon 相機」｜王小明（學生）｜第1天借出｜第4天到期
PJ-01 投影機「Epson 投影機」｜陳老師（教職員）｜第2天借出｜第3天到期
--- 第2天 王小明的借用 ---
NB-01 筆電「ASUS 筆電」｜王小明（學生）｜第1天借出｜第8天到期
CAM-01 相機「Canon 相機」｜王小明（學生）｜第1天借出｜第4天到期
第3天 陳老師還 PJ-01 → 成功：PJ-01 歸還，未逾期，罰金 0 元
第6天 王小明還 CAM-01 → 成功：CAM-01 歸還，逾期 2 天，罰金 200 元
第8天 王小明還 NB-01 → 成功：NB-01 歸還，未逾期，罰金 0 元
第8天 王小明還 NB-02 → 拒絕：NB-02 目前沒有借出
--- 第8天 全部借用中 ---
目前沒有借用紀錄
--- 第8天 陳老師的借用 ---
陳老師 目前沒有借用紀錄
```

## 教學建議

1. **開場（約 15 分鐘）**：示範把「寫一個器材借用系統」直接交給 AI，請學生找出程式自己猜了哪些規則，例如到期日當天算不算逾期、上限幾件。用這個例子引出「先寫規格」。
2. **講解（約 30 分鐘）**：用投影片依主文件第 0–7 節走一遍，重點放在 AC 寫法（含「哪些能驗收」練習）與兩個 AI 錯誤。整份投影片約需 2 節課。
3. **實測（約 10 分鐘）**：請學生做主文件最後的練習，把 `Loan.java` 改錯，看哪幾條 AC 失敗。
4. 範例的檔名有 `_claude`、「精簡版」等後綴；**學生專題的檔名不加後綴**，直接用 `spec.md`、`AI_USAGE.md`。
5. 組員甲乙丙丁、AI 對話與時程都是虛構示範；程式、驗收輸出與兩個模擬錯誤的失敗結果都實際執行過，見驗證紀錄。
