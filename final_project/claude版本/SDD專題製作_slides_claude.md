---
marp: true
theme: default
size: 16:9
paginate: true
lang: zh-TW
title: 期末專題｜用 SDD 做專題：器材借用系統範例
author: 胡碩誠
description: 115 學年度第 1 學期｜物件導向程式設計（與 AI 協作）期末分組專題 SDD 說明投影片
footer: '物件導向程式設計｜期末專題 SDD'
style: |
  section {
    font-family: "Microsoft JhengHei", "Noto Sans TC", sans-serif;
    font-size: 26px;
    line-height: 1.45;
    color: #1f2d3d;
    background: #fdfcfa;
    padding: 56px 64px 48px;
  }
  h1 { font-size: 46px; color: #0f3b5f; }
  h2 { font-size: 36px; color: #0f3b5f; margin: 0 0 18px; }
  strong { color: #b4532a; }
  a { color: #1d6694; }
  code { font-family: Consolas, "Microsoft JhengHei", monospace; }
  pre { font-size: 21px; line-height: 1.35; background: #f1efe9; border-radius: 6px; }
  table { font-size: 22px; }
  th { background: #ece6dc; }
  footer { font-size: 14px; color: #7a8796; }
  section::after { font-size: 15px; color: #7a8796; }
  blockquote { border-left: 5px solid #c96442; color: #4a3b33; background: #f8f1ec; padding: 6px 16px; }
  /* 對應檔案：左上角標籤；路徑以 final_project/claude版本 為起點。藍=specs、綠=src、紫=AI 紀錄、橘=diagrams */
  section .ex {
    position: absolute; top: 14px; left: 20px; right: 120px;
    font-size: 15px; color: #fff; line-height: 1.3;
  }
  section .ex span { background: #2b5d7d; padding: 2px 9px; border-radius: 9px; margin-right: 6px; }
  section .ex span.st { background: #3b7a4a; }
  section .ex span.ai { background: #6b4c9a; }
  section .ex span.dg { background: #a5672f; }
  section.lead { background: #16324a; color: #f4f1ea; }
  section.lead h1, section.lead h2 { color: #fff; }
  section.lead strong { color: #f2b48f; }
  section.lead footer, section.lead::after { color: #b9c6d3; }
  section.part2 { background: #1f3f2a; }
  section.part3 { background: #3a4048; }
  section.small { font-size: 23px; }
  section.small pre { font-size: 19px; }
  section.small table { font-size: 20px; }
  .cols { display: grid; grid-template-columns: 1fr 1fr; gap: 28px; align-items: start; }
  .tag { display: inline-block; background: #c96442; color: #fff; border-radius: 6px; padding: 0 10px; font-size: 0.8em; }
  .tag.blue { background: #2b5d7d; }
  .tag.green { background: #3b7a4a; }
  .tag.purple { background: #6b4c9a; }
  .tag.brown { background: #a5672f; }
  .note { font-size: 0.82em; color: #5b6573; }
  .box { border: 2px solid #d9cfc2; border-radius: 10px; padding: 10px 18px; background: #fff; }
  .box.blue { border-color: #2b5d7d; }
  .box.green { border-color: #3b7a4a; }
  .box.red { border-color: #c0392b; }
  img { background: #fff; }
  .flow { display: flex; align-items: stretch; gap: 8px; margin: 18px 0 10px; }
  .flow div { flex: 1; background: #fff; border: 2px solid #2b5d7d; border-radius: 10px; padding: 8px 6px; text-align: center; font-size: 20px; line-height: 1.3; }
  .flow div b { display: block; font-size: 22px; color: #0f3b5f; }
  .flow div.hl { border-color: #c96442; background: #fbefe8; }
  .flow span { align-self: center; font-size: 26px; color: #7a8796; }
---

<!-- _class: lead -->

# 期末專題｜用 SDD 做專題

## 範例：器材借用系統

先寫「**怎樣算做對**」，再寫程式，最後用同一份標準驗收

物件導向程式設計（與 AI 協作）｜115 學年度第 1 學期
資訊管理學系 二年級｜授課教師：胡碩誠

<!--
講者備註：本份投影片依 final_project/claude版本/ 的主文件「SDD專題製作範例_器材借用系統_claude.md」與 equipment-loan/ 範例專題製作。
專題限制：只能用第 1–10 週教過的語法。範例程式已實際編譯執行，AcceptanceCheck 17/17 通過。
建議 2 節課：第 1 節講到「設計」（G2 清單），第 2 節講實作、驗收、需求變更，最後做現場練習與分組。
-->

---

<!-- _class: small -->

## 關於這份投影片

- 範例專題的組員甲乙丙丁、AI 對話與時程都是**虛構示範**；程式與驗收結果是**實際執行過的**。
- 左上角標籤是該頁對應的檔案，路徑以 `final_project/claude版本/` 為起點：

| 標籤 | 位置 | 內容 |
|---|---|---|
| <span class="tag blue">specs/…</span> | `equipment-loan/specs/` | 團隊約定、規格、設計、任務 |
| <span class="tag green">src/…</span> | `equipment-loan/src/` | 12 個 Java 檔，含驗收程式 `AcceptanceCheck` |
| <span class="tag purple">AI_USAGE…</span> | `equipment-loan/AI_USAGE_claude.md` | AI 使用紀錄（虛構示範） |
| <span class="tag brown">diagrams/…</span> | `equipment-loan/diagrams/` | 類別圖 |

完整說明請讀：`SDD專題製作範例_器材借用系統_claude.md`

<!--
講者備註：範例檔名有 _claude 後綴；學生專題的檔名不加後綴，直接用 spec.md、plan.md 等。
-->

---



## 今天的目標

<div class="cols">
<div class="box green">

**今天結束時，你們組要能**

1. 說出 SDD 的七個步驟和順序
2. 把一句需求改寫成**可以驗收的 AC**
3. 從規格的文字找出類別與多型
4. 用 AC 判斷 AI 寫的程式對不對
5. 遇到需求變更時，知道**先改哪裡**

</div>
<div class="box">

**專題限制**

- **只用第 1–10 週教過的語法**
  類別、封裝、建構子、`ArrayList`、繼承、覆寫、抽象類別、介面、過載
- 主控台程式，不做 GUI、資料庫、網路、檔案
- 每一行程式都要有組員能解釋

</div>
</div>

<!--
講者備註：強調「只用第 1–10 週語法」的理由：期末展示會個人抽問，AI 寫的沒教過的語法答不出來。想用新語法要在 plan.md 申請。
-->

---



## 先做個實驗：直接叫 AI 寫

> 「寫一個器材借用系統」

AI 會給你一支**能執行**的程式。但請回答：

1. 到期日**當天**歸還，算不算逾期？
2. 學生最多可以借幾件？
3. 器材已經借出、**而且**借用人也借滿了，該回報哪一個錯誤？

AI 也不知道，所以它**用猜的**。換一次問法、換一個 AI，猜的結果就不一樣。

**你們也沒辦法判斷它對不對，因為根本沒有「對」的標準。**

<!--
講者備註：建議現場示範：把這句話分別交給兩個 AI 工具（或同一個工具問兩次），投影兩份程式，請學生找出兩者規則不同的地方（借期、上限、逾期算法、錯誤訊息）。約 10 分鐘。
提問：「哪一份才是對的？」引導出答案：沒有規格，無法判斷。
-->

---



## SDD：規格驅動開發

**S**pec-**D**riven **D**evelopment —— 不是新語法，而是**做專題的順序**

<div class="flow">
<div><b>①</b>團隊約定<br><code>constitution</code></div><span>→</span>
<div class="hl"><b>②</b>需求規格<br><code>spec</code></div><span>→</span>
<div><b>③</b>設計<br><code>plan</code></div><span>→</span>
<div><b>④</b>拆任務<br><code>tasks</code></div><span>→</span>
<div><b>⑤</b>實作<br>人或 AI</div><span>→</span>
<div class="hl"><b>⑥</b>驗收<br><code>AcceptanceCheck</code></div>
</div>

<div class="box red" style="margin-top:14px;">

**⑦ 需求變更**：一定**先改 ② 規格**、加新的 AC，再改程式，最後重跑 ⑥ 全部驗收

</div>

| 沒有規格 | 有規格 |
|---|---|
| AI 猜需求，每次結果不同 | AI 照規格做，結果可以比對 |
| 「程式能跑」就以為完成 | 每條驗收條件都 PASS 才算完成 |

<!--
講者備註：② 和 ⑥ 標成橘色：規格寫的 AC 和驗收檢查的是同一份標準，這是 SDD 的核心。
-->

---



## 兩個關鍵名詞

<div class="cols">
<div class="box blue">

**AC（Acceptance Criteria）**
**驗收條件**

事先寫好「**怎樣算做對**」的具體標準

- 寫在規格 `spec.md` 裡
- 用「前提／操作／預期」三段
- 每條都能判斷 **PASS** 或 **FAIL**

例：AC-1.4 學生借第 3 件 → 拒絕「拒絕：王小明 已達借用上限 2 件」

</div>
<div class="box green">

**`AcceptanceCheck`**
**驗收程式**

範例專題裡**自己寫**的 Java 類別

- 一條 AC 對應一個檢查方法
  AC-1.4 → `ac14()`
- 執行一次，逐條印出 PASS／FAIL
- 只用 `if` 和 `boolean`，不需要任何測試工具

</div>
</div>

**一句話**：AC 是把「怎樣算做對」寫成可以打勾的清單；`AcceptanceCheck` 是一按就能自動打勾的程式

<!--
講者備註：學生常把 AcceptanceCheck 誤以為是 Java 內建的工具或套件。強調它只是一般的類別，有 main，自己寫的。
-->

---

<!-- _class: small -->

<div class="ex"><span>equipment-loan/specs/constitution_claude.md</span></div>

## ① 團隊約定：整個專題都不變的規則

寫一次、**全組簽名**，之後每份規格、設計和程式都要遵守。

| 規則 | 為什麼 |
|---|---|
| 只用第 1–10 週語法；新語法要先在 plan 申請 | 每一行都要有人能解釋 |
| **先改規格，再改程式** | 規格是唯一的標準 |
| **規格沒寫的不做** | 避免 AI 或組員多做 |
| 一次只叫 AI 做**一個任務**，附上相關 AC | 每段程式小到讀得懂 |
| commit 訊息帶任務編號：`[AI] T5 borrow` | 程式能追溯回規格 |

**完成的定義**：能編譯、`AcceptanceCheck` 全部 PASS、註解寫出對應的 AC、有 commit、有用 AI 就寫進 `AI_USAGE.md`

> 請 AI 幫忙時要**一起貼上團隊約定**。AI 不知道你們只學到第 10 週，不告訴它，它就會用沒教過的語法。

<!--
講者備註：commit 前綴沿用課程慣例 [manual]、[AI]、[fix]、[doc]。
-->

---

<!-- _class: lead part2 -->

# ② 需求規格

## 整個 SDD 最重要的一步

<!--
講者備註：這一段約 25 分鐘，包含一個現場練習。
-->

---



<div class="ex"><span>equipment-loan/specs/spec_claude.md §4</span></div>

## 先寫使用者故事

格式：**身為＿＿，我要＿＿，以便＿＿。**

> **US-1** 身為**櫃台人員**，我要**登記某人借走某件器材**，以便**知道器材在誰手上、何時要還**。

> **US-2** 身為**櫃台人員**，我要**登記歸還並得知罰金**，以便**當場收費、讓器材可以再借**。

> **US-3** 身為**櫃台人員**，我要**查看目前誰借了什麼**，以便**追蹤快到期或已逾期的器材**。

使用者故事只說**誰、要什麼、為什麼**，**不寫怎麼做**（不出現類別名稱、方法名稱）。

<!--
講者備註：常見錯誤是把故事寫成「系統要有 LoanSystem 類別」，那是設計，不是需求。
-->

---

<!-- _class: small -->

<div class="ex"><span>equipment-loan/specs/spec_claude.md §4</span></div>

## 每個故事寫出驗收條件（AC）

AC 是「**怎樣算做對**」：**前提／操作／預期**，預期要寫出**具體的值**

| AC | 前提 | 操作 | 預期 |
|---|---|---|---|
| AC-1.1 | 王小明沒有借任何東西 | 第 1 天借 `NB-01`（筆電） | 成功，到期日第 8 天；`NB-01` 變成不可借 |
| AC-1.3 | `NB-01` 已被王小明借走 | 李小華第 2 天借 `NB-01` | 拒絕「拒絕：NB-01 已借出」；借用中仍只有 1 筆 |
| AC-1.4 | 王小明已借 2 件 | 再借第 3 件 | 拒絕「拒絕：王小明 已達借用上限 2 件」 |
| AC-2.2 | `NB-01` 第 1 天借出 | 第 10 天歸還 | 「成功：NB-01 歸還，逾期 2 天，罰金 100 元」 |

<div class="box blue">

**好 AC 的檢驗**：兩個人照著它**各自**寫程式，能不能得到**一樣**的結果？

</div>

<!--
講者備註：AC-1.3 的「借用中仍只有 1 筆」對應規則 R6「被拒絕的操作不改變任何資料」，拒絕情況也要寫狀態，不只寫訊息。
-->

---



## 練習：哪些能驗收？怎麼改？

| 寫法 | 能驗收嗎？ |
|---|---|
| 借出後要顯示到期日 | ？ |
| 逾期要罰錢 | ？ |
| 不能借太多 | ？ |
| 系統要好用 | ？ |

**請兩人一組，挑其中兩句改寫成「前提／操作／預期」。**（5 分鐘）

提示：筆電借 7 天、逾期每天 50 元；學生最多同時借 2 件。

<!--
講者備註：參考答案（主文件 §2.2）：
- 借出後要顯示到期日 → 第 1 天借筆電，訊息結尾為「到期日 第8天」
- 逾期要罰錢 → 第 1 天借筆電、第 10 天還，罰金 100 元
- 不能借太多 → 學生已借 2 件、借第 3 件時拒絕，訊息為「拒絕：王小明 已達借用上限 2 件」
- 系統要好用 → 不是 AC，無法驗收，刪掉
抽 2–3 組念出答案，檢查是否有具體數字和訊息。
-->

---

<!-- _class: small -->

<div class="ex"><span>SDD專題製作範例_器材借用系統_claude.md §2.3</span></div>

## 人先寫 v0.1，再請 AI 找漏洞

<div class="cols" style="grid-template-columns: 1fr 1.15fr;">
<div>

**v0.1（人工初版，7 條 AC）**

```text
R1 筆電借 7 天、每天罰 50
   相機借 3 天、每天罰 100
R2 學生最多借 2 件，老師 5 件
AC-1.1 第1天借筆電 → 第8天到期
AC-1.2 第2天借相機 → 第5天到期
AC-1.3 借已借出的器材 → 拒絕
AC-1.4 學生借第3件 → 拒絕
AC-2.2 筆電第10天還 → 罰 100
AC-2.3 相機第5天還 → 罰 100
AC-3.1 可以列出所有借用
```

</div>
<div>

**請 AI 找漏洞的 Prompt**

```text
以下是我們專題的需求規格 v0.1。
請只列出這份規格「沒有定義清楚」
的情況，例如沒說明的邊界、
互相矛盾的規則、沒寫到的錯誤情況。
不要寫程式，也不要建議新增功能。

（貼上 v0.1 全文）
```

重點：**只找問題**
**不要寫程式、不要加功能**

</div>
</div>

<!--
講者備註：為什麼人先寫：如果讓 AI 寫第一版，規格裡的決定就變成 AI 的決定，組員說不出理由。
-->

---

<!-- _class: small -->

<div class="ex"><span class="ai">AI_USAGE_claude.md</span><span>specs/spec_claude.md</span></div>

## AI 的建議要一條一條判斷

| AI 指出的問題 | 決定 | 寫進 v1.0 的哪裡 |
|---|---|---|
| 到期日當天歸還算不算逾期？ | 採納：**不算** | 名詞定義「到期日」、AC-2.1 |
| 「最多 2 件」包含已歸還的嗎？ | 採納：只算借用中的 | 規則 R2 |
| 已借出**又**借滿，回報哪個？ | 採納：定出**檢查順序** | 規則 R5、AC-1.7 |
| 器材編號不存在怎麼辦？ | 採納 | AC-1.6、AC-2.5 |
| 歸還沒借出的器材怎麼辦？ | 採納 | AC-2.4 |
| 建議加入預約功能 | **拒絕**：超出範圍 | 「不做的事」清單 |
| 建議用 `LocalDate` 處理日期 | **拒絕**：沒教過 | 輸入契約「以第 N 天表示」 |

採納或拒絕**都要寫理由**，記到 `AI_USAGE.md`。結果：v1.0 共 **15 條 AC**。

<!--
講者備註：這張表的 AI 回覆是虛構示範。實際使用時，AI 列出的問題可能更多或更少，重點是每一條都由組員決定。
R5 檢查順序：器材不存在 → 器材已借出 → 借用人已達上限。後面 AI 實作錯誤 1 就是違反這條。
-->

---

<!-- _class: small -->

<div class="ex"><span>equipment-loan/specs/spec_claude.md §5–§7</span></div>

## 規格還要有這三節，每組都要寫

<div class="cols" style="grid-template-columns: 1fr 1fr 1fr; gap: 18px;">
<div class="box blue">

**訊息格式**

```text
成功：<姓名> 借出
<編號> <種類>「<名稱>」，
到期日 第<N>天
```

沒寫格式，驗收時就無法逐字比對

</div>
<div class="box green">

**輸入契約**

- 天數是 1～365 的整數
- 歸還日不早於借出日
- 器材、借用人由程式建立，不從鍵盤輸入

範圍外本版**不處理**，但要**寫出來**

</div>
<div class="box red">

**不做的事**

預約、續借、損壞登記、黑名單、登入、存檔、真實日期、GUI

寫出來，AI 和組員才不會多做

</div>
</div>

<!--
講者備註：輸入契約讓組員知道「哪些情況不用測」。例如歸還日早於借出日不在契約內，AcceptanceCheck 就不測它。
-->

---



## G1 規格審查：和另一組交換規格

用這份清單審查**對方**的規格，通過後標成 v1.0 並**凍結**

☐ 每個使用者故事都有 AC
☐ 每條 AC 的「預期」都寫出**具體的值或訊息**
☐ 有寫被拒絕的情況，而且拒絕後資料不變
☐ 同時違反兩條規則時，知道要回報哪一個
☐ 有訊息格式、輸入契約、不做的事
☐ 規格裡**沒有**出現類別名稱或方法名稱

**規格凍結後，才開始寫正式程式。**

<!--
講者備註：交換審查時，請審查組在每條不合格的 AC 旁寫出「我照這句會寫出兩種不同程式」的例子，比只說「不清楚」更有用。
-->

---

<!-- _class: lead part2 -->

# ③ 設計　④ 拆任務

## 從規格的文字找出類別

---

<!-- _class: small -->

<div class="ex"><span>equipment-loan/specs/plan_claude.md §1</span></div>

## 把規格印出來畫線

**名詞** → 類別或欄位　　**動詞** → 方法　　**「依種類不同」「依身分不同」** → **多型的訊號**

| 規格裡的句子 | 設計結果 | 用到 |
|---|---|---|
| 「借期與罰金**依器材種類**」 | 抽象類別 `Equipment`，子類別 `Laptop`、`Camera` 各自覆寫 | 第 7–9 週 |
| 「上限**依身分**」 | 介面 `Borrower`，`Student`、`Staff` 實作 | 第 9 週 |
| 「誰、第幾天、借了什麼、何時要還」 | `Loan` 類別，欄位 `private` | 第 5 週 |
| 「查詢全部」與「查詢某人」 | `printLoans()` 與 `printLoans(Borrower)` 過載 | 第 10 週 |
| 「借出」「歸還」 | `LoanSystem` 的 `borrow`、`returnEquipment` | 第 5 週 |
| 多件器材、多筆借用 | `ArrayList<Equipment>`、`ArrayList<Loan>` | 第 4 週 |

<!--
講者備註：多型的位置要從規格裡找，不是為了湊技術要求硬加類別。如果你們的題目找不到「依種類不同」的句子，代表題目可能太單純，回頭補需求。
-->

---

<!-- _class: small -->

<div class="ex"><span class="dg">diagrams/class_diagram_claude.svg</span></div>

## 類別圖

<div class="cols" style="grid-template-columns: 690px 1fr; gap: 22px;">
<div>

![h:530](equipment-loan/diagrams/class_diagram_claude.svg)

</div>
<div>

**看三件事**

1. `LoanSystem` 只認得 `Equipment` 和 `Borrower`，不認得 `Laptop`、`Student`
2. 綠色的 `Projector` 是**需求變更**才加的，其他類別不用改
3. `loanLines`、`printLoans` 各有兩個版本：**過載**

<span class="note">實線空心三角形：繼承
虛線空心三角形：實作介面</span>

</div>
</div>

<!--
講者備註：類別圖字體在投影片上偏小，需要細看時開啟 equipment-loan/diagrams/class_diagram_claude.svg 原圖。
-->

---

<!-- _class: small -->

<div class="ex"><span>equipment-loan/specs/plan_claude.md §4</span><span class="st">src/Laptop.java</span></div>

## 寫下設計理由：為什麼用子類別，不用 `if`？

<div class="cols">
<div class="box red">

**考慮過但沒選：`String type` 加 `if`**

```java
int loanDays(String type) {
    if (type.equals("筆電")) {
        return 7;
    } else if (type.equals("相機")) {
        return 3;
    }
    ...
}
// 罰金、顯示名稱也各有一串 if
```

每加一種器材，就要找出**所有** `if` 一個一個改

</div>
<div class="box green">

**選擇：抽象類別＋子類別**

```java
public class Laptop extends Equipment {
    @Override
    public int getLoanDays() {
        return 7;
    }
    @Override
    public int getLateFeePerDay() {
        return 50;
    }
}
```

每加一種器材，只要**多寫一個類別**

</div>
</div>

**D2**：學生與教職員沒有共同的程式碼要繼承，只是「都要能回答上限」→ 用**介面**

<!--
講者備註：設計理由會在 G3 的需求變更被檢驗（後面投影機那頁）。
-->

---



## G2 設計審查：最低技術要求

☐ 至少 **5 個**自訂類別，欄位都是 `private`
☐ 有一組**繼承**，至少一個 `@Override` 改變了行為
☐ 有**抽象類別或介面**，至少 2 種實作，並放在同一個父型別的 `ArrayList` 裡使用
☐ 有一組有意義的**過載**
☐ 每個類別在責任表裡都對應到 AC
☐ 類別圖和程式一致

<div class="box blue">

對應不到任何 AC 的類別，想想是否真的需要

</div>

<!--
講者備註：範例專題有 12 個 Java 檔，是完整示範；學生專題達到最低要求即可，重點是每個類別都說得出對應哪條規格。
-->

---

<!-- _class: small -->

<div class="ex"><span>equipment-loan/specs/tasks_claude.md</span></div>

## ④ 拆任務：一個任務一次上課做得完

| 任務 | 內容 | 對應 AC | 負責人 | 依賴 |
|---|---|---|---|---|
| T1 | `Equipment`、`Laptop`、`Camera` | 1.1、1.2、2.2、2.3 | 甲 | — |
| T2 | `Borrower`、`Student`、`Staff` | 1.4、1.5 | 乙 | — |
| T3 | `Loan`：到期日、逾期天數 | 1.1、2.1–2.3 | 丙 | T1、T2 |
| T5 | `LoanSystem.borrow`（含檢查順序） | 1.1–1.7 | 甲 | T1–T4 |
| T6 | `LoanSystem.returnEquipment` | 2.1–2.5 | 乙 | T5 |
| T8 | `AcceptanceCheck` | 全部 | 丁 | — |

1. **被依賴的先做**：沒有 `Equipment` 就寫不出 `Loan`
2. **每人至少負責一條完整的使用者故事**：從 AC、程式到驗收 → 個人評分的依據
3. **寫驗收的人和寫程式的人分開**：自己檢查自己，容易犯同樣的誤解

<!--
講者備註：T8 可以和 T1–T4 同時進行，因為 AC 在規格凍結時就確定了。完整 10 項任務見 tasks_claude.md。
-->

---

<!-- _class: lead part3 -->

# ⑤ 實作　⑥ 驗收　⑦ 變更

## AI 寫的程式，用規格來判斷

---

<!-- _class: small -->

## ⑤ 請 AI 實作：一次一個任務

```text
【團隊約定】（貼上 constitution 的技術範圍一節）
【相關規格】（只貼這個任務對應的 AC，例如 AC-1.1～AC-1.7 與規則 R5）
【設計】LoanSystem 有欄位 inventory : ArrayList<Equipment>、
        activeLoans : ArrayList<Loan>；
        Equipment、Borrower、Loan、LoanResult 已完成，方法如下：（貼上方法清單）
【任務】T5：只實作 LoanSystem.borrow(Borrower b, String equipmentId, int day)，
        回傳 LoanResult。不要修改其他類別，不要新增規格沒有的功能。
        每個方法上方用中文註解寫出對應的 AC 編號。
```

**為什麼只給一個任務？**
一次叫 AI 寫整個系統 → 幾百行，讀不懂，錯了也不知道在哪
一次一個任務 → 每段程式小到可以**逐行讀懂**

<!--
講者備註：四個區塊缺一不可。少了團隊約定，AI 會用沒教過的語法；少了 AC，AI 會自己猜規則；少了設計，AI 會自己改別的類別。
-->

---

<!-- _class: small -->

<div class="ex"><span class="st">src/LoanSystem.java</span><span class="ai">AI_USAGE_claude.md</span></div>

## 模擬 AI 錯誤 1：檢查順序反了（T5）

<div class="cols" style="grid-template-columns: 1.1fr 1fr;">
<div>

AI 寫的 `borrow`（節錄）：

```java
if (countLoans(borrower)
        >= borrower.getMaxItems()) {
    return ... "已達借用上限" ...;
}
if (!equipment.isAvailable()) {
    return ... "已借出" ...;
}
```

每一行看起來都合理，語法也沒錯。

</div>
<div>

執行驗收：

```text
FAIL AC-1.7 同時違反兩條規則時，
     依檢查順序回報「已借出」
=== 通過 14 / 15 條 ===
```

規格 **R5**：先檢查「已借出」，再檢查「上限」

**修正**：對調兩個 `if` 的位置

<div class="box red">

如果規格沒寫 R5 和 AC-1.7，這個錯誤**永遠不會被發現**

</div>
</div>
</div>

<!--
講者備註：這是教師模擬的 AI 錯誤，但錯誤本身是真的：把範例程式的兩段檢查對調後執行，只有 AC-1.7 失敗（v1.1 的 17 條時為 16/17；投影片顯示的是當時 v1.0 只有 15 條的情況）。
-->

---

<!-- _class: small -->

<div class="ex"><span class="st">src/Loan.java</span><span class="ai">AI_USAGE_claude.md</span></div>

## 模擬 AI 錯誤 2：逾期天數算錯（T6）

<div class="cols" style="grid-template-columns: 1fr 1.1fr;">
<div>

AI 用「歸還日 − **借出日**」：

```java
int daysLate = returnDay - borrowDay;
```

第 1 天借筆電、第 8 天還：
算成逾期 7 天，罰 350 元 ✗

**修正**：「歸還日 − **到期日**」

```java
int daysLate = returnDay - dueDay;
```

</div>
<div>

執行驗收：

```text
FAIL AC-2.1 到期日當天或提早歸還
     不罰款，器材回到可借
FAIL AC-2.2 筆電逾期2天罰金100元
FAIL AC-2.3 相機逾期1天罰金100元
=== 通過 12 / 15 條 ===
```

**修 → 重跑全部 → 記錄**
AI 寫了什麼、哪條 AC 抓到、怎麼修、重跑結果，都寫進 `AI_USAGE.md`

</div>
</div>

<!--
講者備註：v0.1 沒有定義「到期日當天算不算逾期」，AI 只能猜。這也說明為什麼要先請 AI 找規格漏洞。
實測：把範例 Loan.java 改成 returnDay - borrowDay，v1.1 的 17 條中 AC-2.1、2.2、2.3、4.2 失敗（13/17）；v1.0 時只有前三條。
-->

---

<!-- _class: small -->

<div class="ex"><span class="st">src/Loan.java</span></div>

## 程式要能追溯回規格

每個類別和方法的註解，寫出它對應**哪條 AC**：

```java
// daysLateOn：如果在 returnDay 這天歸還，會逾期幾天。
// 規格 AC-2.1 寫明「到期日當天歸還不算逾期」，所以是 returnDay 減 dueDay，不是減 borrowDay。
// 例：到期日第 8 天，第 8 天還 → 0 天；第 10 天還 → 2 天；第 5 天提早還 → 0 天（不會是負數）。
public int daysLateOn(int returnDay) {
    int daysLate = returnDay - dueDay;
    if (daysLate < 0) {
        return 0;
    }
    return daysLate;
}
```

commit 訊息也帶任務編號：`[AI] T5 borrow`、`[fix] T5 AC-1.7 檢查順序`

> 期末展示時，老師指著任何一行問「**這是為了哪條規格？**」，你們都要答得出來。

---

<!-- _class: small -->

<div class="ex"><span class="st">src/AcceptanceCheck.java</span></div>

## ⑥ 驗收：每條 AC 寫成一段檢查程式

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

- 每條 AC 都建立**全新的系統**，前一條的借用不會干擾下一條
- `check(...)` 收到 `true` 印 PASS，收到 `false` 印 FAIL
- AC 的「前提／操作／預期」直接對應程式的三段

---

<!-- _class: small -->

<div class="ex"><span class="st">src/AcceptanceCheck.java</span></div>

## 執行結果（實際輸出）

```text
=== 器材借用系統 驗收檢查（spec v1.1）===
PASS AC-1.1 學生借筆電成功、到期第8天、器材變不可借
PASS AC-1.2 相機借期3天：第2天借、第5天到期
PASS AC-1.3 器材已借出時拒絕，且借用筆數仍為1
PASS AC-1.4 學生借第3件被拒絕（上限2件）
  …（中間省略）
PASS AC-4.1 投影機借期1天：第3天借、第4天到期
PASS AC-4.2 投影機逾期1天罰金200元
=== 通過 17 / 17 條 ===
```

<div class="box red">

**規則：每次 commit 前都執行一次全部的 AC**

改了 A 卻弄壞 B 是最常見的狀況，全部重跑才抓得到

</div>

<!--
講者備註：AI 改了程式後，不是看 AI 說「我改好了」，而是重新執行 AcceptanceCheck。
-->

---

<!-- _class: small -->

<div class="ex"><span>specs/spec_claude.md v1.1</span><span class="st">src/Projector.java</span></div>

## ⑦ 需求變更：先改規格

> **變更單**：系上新買了投影機，借期 1 天，逾期每天 200 元。

<div class="cols" style="grid-template-columns: 1.15fr 1fr;">
<div>

| 順序 | 改哪裡 | 改了什麼 |
|---|---|---|
| 1 | spec | v1.1；R1 加投影機；新增 AC-4.1、4.2 |
| 2 | plan | 類別圖加 `Projector` |
| 3 | tasks | 新增 T10 |
| 4 | 程式 | 新增 `Projector.java`、`ac41`、`ac42` |

</div>
<div>

```java
public class Projector
        extends Equipment {
    ...
    public int getLoanDays() {
        return 1;
    }
    public int getLateFeePerDay() {
        return 200;
    }
}
```

</div>
</div>

**`LoanSystem`、`Loan`、`Equipment` 一行都沒改**，原本 15 條 AC 仍然 PASS，新的 2 條也 PASS → 證明了設計理由 D1

<!--
講者備註：如果當初用 String type 加 if，現在要改的地方會散在好幾個類別裡。好的設計，就是讓需求變更只需要改一小塊。
投影片中的 Projector 省略了建構子、getTypeName 和 @Override，完整版見 src/Projector.java。
-->

---



<div class="ex"><span class="st">src/Loan.java</span></div>

## 現場練習：用 AC 抓錯（10 分鐘）

1. 編譯並執行範例，確認 `通過 17 / 17 條`

```powershell
javac -encoding UTF-8 -d out src/*.java
java -cp out AcceptanceCheck
```

2. 在 `Loan.java` 把 `returnDay - dueDay` 改成 `returnDay - borrowDay`
3. **先預測**：哪幾條 AC 會失敗？寫下來
4. 重新編譯、執行，和預測比對；說明**為什麼是這幾條**
5. 改回來，再跑一次，確認全部 PASS

<!--
講者備註：答案：AC-2.1、2.2、2.3、4.2 失敗，13/17。這四條都和「逾期天數」有關；AC-1.x 只檢查借出，不受影響。
追問：AC-4.2（投影機）為什麼也失敗？因為 Projector 沒有自己的逾期算法，用的是 Loan.daysLateOn，錯一處、四條都錯。
在 equipment-loan 目錄執行；IntelliJ 使用者把 src 標記為來源根目錄。
-->

---

<!-- _class: small -->

## 常見錯誤

| 錯誤 | 後果 | 改正 |
|---|---|---|
| 規格只有使用者故事，沒有 AC | 無法驗收，「能跑」就算完成 | 每個故事至少 3 條 AC，含拒絕的情況 |
| AC 的預期寫「正確顯示」 | 每個人對「正確」的想像不同 | 寫出具體的值或整行訊息 |
| 規格裡寫類別名稱、方法名稱 | 規格和設計混在一起 | 規格只寫行為，類別寫在 plan |
| 一次叫 AI 寫整個專題 | 讀不懂、錯了不知道在哪 | 一次一個任務，附上相關 AC |
| AI 改了程式，只跑它說的那條 | 修好一條、弄壞另一條 | 每次都執行全部 AC |
| 需求變了直接改程式 | 規格與程式不一致 | 先改 spec、加 AC，再改程式 |
| 一個人寫全部程式 | 個人口頭說明答不出來 | 每人負責一條完整的使用者故事 |
| 為了多型硬加用不到的類別 | 設計理由說不出來 | 從規格的「依種類不同」找多型 |

---

<!-- _class: small -->

## 你們組要交什麼

依序完成，**前一個檢核點通過才進下一個**；日期以老師公告為準

| 順序 | 檢核點 | 繳交 | 通過條件 |
|---|---|---|---|
| 1 | 專題啟動 | `constitution.md`、`spec.md` v0.1 | 有使用者故事與第一版 AC |
| 2 | **G1 規格審查** | `spec.md` v1.0、他組審查意見、`AI_USAGE.md` | 通過 G1 清單，規格凍結 |
| 3 | **G2 設計審查** | `plan.md`（類別圖、責任表、設計理由）、`tasks.md` | 通過 G2 清單 |
| 4 | 實作 | 程式、`AcceptanceCheck` | 已完成任務的 AC 都 PASS |
| 5 | **G3 MVP** | 展示、變更單處理結果 | 先改 spec 再改程式，所有 AC 都 PASS |
| 6 | **G4 期末** | 完整 repo、3–5 分鐘影片、互評 | 追溯表完整，個人能說明自己的故事 |

- 一組一個 GitHub repo，**不要放在個人 `115_1_Java` 的日期資料夾裡**
- 檔名直接用 `spec.md`、`plan.md`……**不加 `_claude`**

<!--
講者備註：檢核點日期請依實際課程進度公告後填入。
-->

---

<!-- _class: lead -->

# 下一步

1. 分組（3–4 人），選題
2. 找出題目裡的「**依種類不同**」「**依身分不同**」—— 多型的位置
3. 寫 `constitution.md`，全組簽名
4. 寫 `spec.md` v0.1：使用者故事＋第一版 AC

**記住：規格是人寫的、AI 照規格做、驗收對規格**

<!--
講者備註：題目建議：停車場計費（汽車、機車、電動車）、健身房會員、圖書借閱（不同借期）、餐廳點餐、寵物旅館。都要能在規格裡找到自然的多型點。器材借用系統是範例，不建議學生直接沿用。
-->
