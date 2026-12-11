---
marp: true
theme: default
size: 16:9
paginate: true
lang: zh-TW
title: 期末專題｜精簡版 SDD 做法
author: 胡碩誠
description: 115 學年度第 1 學期｜物件導向程式設計（與 AI 協作）期末分組專題精簡版 SDD 投影片
footer: '物件導向程式設計｜期末專題 精簡版 SDD'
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
  code { font-family: Consolas, "Microsoft JhengHei", monospace; }
  pre { font-size: 21px; line-height: 1.35; background: #f1efe9; border-radius: 6px; }
  table { font-size: 22px; }
  th { background: #ece6dc; }
  footer { font-size: 14px; color: #7a8796; }
  section::after { font-size: 15px; color: #7a8796; }
  blockquote { border-left: 5px solid #c96442; color: #4a3b33; background: #f8f1ec; padding: 6px 16px; }
  /* 對應檔案：左上角標籤；路徑以 final_project/claude版本/equipment-loan 為起點。藍=規格、綠=src、紫=AI 紀錄、橘=diagrams */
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
  section.small { font-size: 23px; }
  section.small pre { font-size: 19px; }
  section.small table { font-size: 20px; }
  .cols { display: grid; grid-template-columns: 1fr 1fr; gap: 28px; align-items: start; }
  .tag { display: inline-block; background: #c96442; color: #fff; border-radius: 6px; padding: 0 10px; font-size: 0.8em; }
  .note { font-size: 0.82em; color: #5b6573; }
  .box { border: 2px solid #d9cfc2; border-radius: 10px; padding: 10px 18px; background: #fff; }
  .box.blue { border-color: #2b5d7d; }
  .box.green { border-color: #3b7a4a; }
  .box.red { border-color: #c0392b; }
  img { background: #fff; }
  .flow { display: flex; align-items: stretch; gap: 10px; margin: 18px 0 14px; }
  .flow div { flex: 1; background: #fff; border: 2px solid #2b5d7d; border-radius: 10px; padding: 10px 8px; text-align: center; font-size: 22px; line-height: 1.35; }
  .flow div b { display: block; font-size: 26px; color: #0f3b5f; }
  .flow div.hl { border-color: #c96442; background: #fbefe8; }
  .flow span { align-self: center; font-size: 28px; color: #7a8796; }
---

<!-- _class: lead -->

# 期末專題｜精簡版 SDD

## 範例：器材借用系統

**先寫 AC，再寫程式；用 AC 驗收；需求改了，先改 AC**

物件導向程式設計（與 AI 協作）｜115 學年度第 1 學期
資訊管理學系 二年級｜授課教師：胡碩誠

<!--
講者備註：本份為精簡版，一節課（約 50 分鐘）講完，含兩個練習。依精簡版學生說明與範例專題製作。
完整版（33 頁、5 份規格文件）保留在同資料夾，供教師參考或想多做的組別使用。
範例的組員與 AI 對話為虛構示範，程式與驗收結果實際執行過。
專題限制：只用第 1–10 週語法。
-->

---



## 今天的目標與要交的東西

<div class="cols">
<div class="box green">

**今天結束時要會**

1. 把一句需求寫成**可以驗收的 AC**
2. 從規格找出**多型**的位置
3. 用 AC 判斷 **AI 的程式**對不對
4. 需求改了，知道**先改 AC**

</div>
<div class="box">

**每組只要交三樣**

1. `spec.md`：約定、故事、AC、類別圖**全部寫在一份**
2. `src/`：程式，含 `AcceptanceCheck.java`
3. `AI_USAGE.md`：AI 使用紀錄

**限制**：只用第 1–10 週語法；主控台程式

</div>
</div>

---



## 先做個實驗：直接叫 AI 寫

> 「寫一個器材借用系統」

AI 會給你一支**能執行**的程式。但請回答：

1. 到期日**當天**歸還，算不算逾期？
2. 學生最多可以借幾件？
3. 器材已經借出、**而且**借用人也借滿了，該回報哪一個錯誤？

AI 也不知道，所以它**用猜的**，每次猜的都不一樣。

**沒有「對」的標準，就無法判斷 AI 寫得對不對。**

<!--
講者備註：可現場把這句話交給兩個 AI 工具，比較兩份程式的規則差異（約 5 分鐘）。時間不夠就直接口頭帶過。
-->

---



## 精簡版 SDD：四個步驟

<div class="flow">
<div class="hl"><b>①</b>寫規格<br>故事＋AC</div><span>→</span>
<div><b>②</b>畫類別圖<br>找多型</div><span>→</span>
<div class="hl"><b>③</b>一次做一個故事<br>用 AC 驗收</div><span>→</span>
<div><b>④</b>變更單<br>先改 AC</div>
</div>

| 名詞 | 意思 |
|---|---|
| **AC**（Acceptance Criteria，驗收條件） | 事先寫好「怎樣算做對」，每條都能判斷 PASS 或 FAIL |
| **`AcceptanceCheck`** | 自己寫的 Java 驗收程式：一條 AC 一個方法，執行一次逐條印出 PASS／FAIL |

SDD = Spec-Driven Development（規格驅動開發）：**不是新語法，是做專題的順序**

<!--
講者備註：學生常以為 AcceptanceCheck 是 Java 內建工具，強調它只是自己寫的一般類別，有 main。
-->

---

<!-- _class: small -->

<div class="ex"><span>spec_精簡版_claude.md §3</span></div>

## ① 寫規格：使用者故事＋AC

**使用者故事**：身為＿＿，我要＿＿，以便＿＿。寫 **3 個**，每個指定**負責人**

> US-1 身為櫃台人員，我要登記某人借走某件器材，以便知道器材在誰手上、何時要還。

**AC**：每個故事 **3 條**，「前提／操作／預期」，**至少 1 條被拒絕的情況**

| AC | 前提 | 操作 | 預期 |
|---|---|---|---|
| AC-1.1 | 王小明沒借東西 | 第 1 天借筆電 `NB-01` | 成功，到期日第 8 天 |
| AC-1.3 | `NB-01` 已被借走 | 李小華借 `NB-01` | 「拒絕：NB-01 已借出」；借用筆數不變 |
| AC-1.4 | 王小明已借 2 件 | 再借第 3 件 | 「拒絕：王小明 已達借用上限 2 件」 |

<div class="box blue">

**好 AC 的檢驗**：兩個人照著它**各自**寫程式，結果會**一樣**嗎？

</div>

---



## 練習：改寫成 AC（5 分鐘）

| 寫法 | 能驗收嗎？ |
|---|---|
| 借出後要顯示到期日 | ？ |
| 逾期要罰錢 | ？ |
| 不能借太多 | ？ |
| 系統要好用 | ？ |

**兩人一組，挑兩句改寫成「前提／操作／預期」**

提示：筆電借 7 天、逾期每天 50 元；學生最多同時借 2 件

<!--
講者備註：參考答案：
- 借出後要顯示到期日 → 第 1 天借筆電，訊息結尾為「到期日 第8天」
- 逾期要罰錢 → 第 1 天借筆電、第 10 天還，罰金 100 元
- 不能借太多 → 學生已借 2 件、借第 3 件時拒絕，訊息為「拒絕：王小明 已達借用上限 2 件」
- 系統要好用 → 不是 AC，無法驗收
-->

---

<!-- _class: small -->

<div class="ex"><span>spec_精簡版_claude.md §4</span><span class="ai">AI_USAGE_精簡版_claude.md</span></div>

## 規格還要寫兩行，再請 AI 找漏洞

<div class="cols">
<div>

<div class="box green">

**輸入契約**
輸入保證在什麼範圍
例：天數是 1～365 的整數
範圍外不處理，但要**寫出來**

</div>

<div class="box red" style="margin-top:14px;">

**不做的事**
例：預約、登入、存檔、GUI
寫出來，AI 和組員才不會多做

</div>

</div>
<div>

**人先寫完第一版**，再請 AI 找漏洞：

```text
請只列出這份規格「沒有定義
清楚」的情況，不要寫程式，
也不要建議新增功能。
（貼上你們的規格）
```

範例 AI 找到：
- 到期日當天算不算逾期？→ **採納**
- 已借出又借滿，回報哪個？→ **採納**
- 建議用 `LocalDate` → **拒絕**：沒教過

逐條決定，記進 `AI_USAGE.md`

</div>
</div>

<!--
講者備註：範例的 AI 回覆是虛構示範。重點是每條建議都由組員決定、寫理由。
-->

---



## G1 規格審查：和另一組交換

☐ 3 個故事，每個都有負責人和 3 條 AC
☐ 每條 AC 的預期都有**具體的值或訊息**
☐ 每個故事至少 1 條**被拒絕**的情況
☐ 有輸入契約、不做的事
☐ 規格裡**沒有**寫類別名稱或方法名稱

**通過後才開始寫程式**

<!--
講者備註：請審查組在不合格的 AC 旁寫出「我照這句會寫出兩種不同程式」的例子。
-->

---

<!-- _class: small -->

<div class="ex"><span>spec_精簡版_claude.md §5</span><span class="dg">diagrams/class_diagram_claude.svg</span></div>

## ② 畫類別圖：從規格找多型

<div class="cols" style="grid-template-columns: 1fr 520px; gap: 22px;">
<div>

找這種句子：「**依種類不同**」「**依身分不同**」

| 規格裡的句子 | 設計 |
|---|---|
| 借期與罰金**依器材種類** | 抽象類別 `Equipment` ＋ 子類別覆寫 |
| 上限**依身分** | 介面 `Borrower` ＋ 實作 |
| 查詢全部／查詢某人 | `printLoans` **過載** |

**程式最低要求**
☐ 5 個以上類別，欄位 `private`
☐ 繼承，至少一個 `@Override`
☐ 抽象類別或介面，2 種以上實作，放進同一個 `ArrayList`
☐ 一組有意義的過載

</div>
<div>

![w:520](equipment-loan/diagrams/class_diagram_claude.svg)

</div>
</div>

<!--
講者備註：在 spec.md 最後畫類別圖，並用 2–3 句寫設計理由。類別圖在投影片上偏小，需要時開啟原圖。
-->

---

<!-- _class: small -->

## ③ 一次做一個故事：請 AI 時這樣給

```text
【約定】只用第 1–10 週語法……（貼上 spec.md 第 0 節）
【AC】  （只貼這個故事的 AC，例如 AC-1.1～AC-1.7）
【任務】只實作 LoanSystem.borrow，不要改其他類別，不要加規格沒有的功能。
```

<div class="cols">
<div class="box red">

**一次叫 AI 寫整個專題**

幾百行、看不懂
錯了不知道在哪
用了沒教過的語法

</div>
<div class="box green">

**一次一個故事**

每段程式小到可以**逐行讀懂**
做完馬上用那個故事的 AC 驗收
負責人能說明自己的程式

</div>
</div>

---

<!-- _class: small -->

<div class="ex"><span class="st">src/AcceptanceCheck.java</span></div>

## ③ 把每條 AC 寫成一個檢查方法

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

- AC 的**前提／操作／預期** = 程式的三段
- `check` 收到 `true` 印 **PASS**，`false` 印 **FAIL**；只用 `if` 和 `boolean`
- **每次 commit 前執行一次全部的 AC**

---

<!-- _class: small -->

<div class="ex"><span class="st">src/LoanSystem.java</span><span class="ai">AI_USAGE_精簡版_claude.md</span></div>

## AC 怎麼抓到 AI 的錯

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

語法全對，每一行看起來都合理

</div>
<div>

執行 `AcceptanceCheck`：

```text
FAIL AC-1.7 同時違反兩條規則時，
     依檢查順序回報「已借出」
```

規格規定：先檢查「**已借出**」，再檢查「上限」

**修正**：對調兩個 `if`，重跑全部 PASS

<div class="box red">

沒有這條 AC，這個錯誤**永遠不會被發現**

</div>
</div>
</div>

<!--
講者備註：教師模擬的 AI 錯誤，但實際放進範例程式執行過：只有 AC-1.7 失敗（16/17）。
-->

---

<!-- _class: small -->

<div class="ex"><span>spec_精簡版_claude.md US-4</span><span class="st">src/Projector.java</span></div>

## ④ 變更單：先改 AC，再改程式

> **變更單**：系上新買了投影機，借期 1 天，逾期每天 200 元

<div class="cols" style="grid-template-columns: 1fr 1fr;">
<div>

1. **先改 `spec.md`**：加 US-4、AC-4.1、AC-4.2
2. `AcceptanceCheck` 加 `ac41()`、`ac42()`
3. 新增 `Projector.java`
4. 執行**全部** AC：舊的仍 PASS、新的也 PASS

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

**`LoanSystem` 一行都沒改** → 用抽象類別的好處：新增一種器材只要多寫一個子類別

<!--
講者備註：投影片中的 Projector 省略建構子、getTypeName 與 @Override，完整版見 src/Projector.java。
-->

---



<div class="ex"><span class="st">src/Loan.java</span></div>

## 練習：用 AC 抓錯（課後或有時間時）

1. 在 `equipment-loan` 目錄編譯執行，確認 `通過 17 / 17 條`

```powershell
javac -encoding UTF-8 -d out src/*.java
java -cp out AcceptanceCheck
```

2. 在 `Loan.java` 把 `returnDay - dueDay` 改成 `returnDay - borrowDay`
3. **先預測**哪幾條 AC 會失敗，再執行比對
4. 改回來，確認全部 PASS

<!--
講者備註：答案：AC-2.1、2.2、2.3、4.2 失敗（13/17），四條都和逾期天數有關。投影機那條也失敗，因為它共用 Loan.daysLateOn。
-->

---



## 時程與繳交

| 次 | 課堂 | 繳交 |
|---|---|---|
| 1 | 說明、AC 練習、分組選題 | `spec.md`：3 個故事、約 9 條 AC → **G1** |
| 2 | 他組審查規格、畫類別圖、實作 | 程式與 `AcceptanceCheck` |
| 3 | 發變更單：先改 AC 再改程式 | **G2 展示**：全部 PASS、`AI_USAGE.md` |

G2 展示時，**每人說明自己負責的故事**：AC 是什麼、程式在哪、怎麼驗收

<div class="box red">

**記住：先寫 AC，再寫程式；用 AC 驗收；需求改了，先改 AC**

</div>

<!--
講者備註：題目建議：停車場計費（汽車、機車、電動車）、健身房會員、圖書借閱、餐廳點餐、寵物旅館，都要能在規格裡找到「依種類不同」。器材借用系統是範例，不建議直接沿用。
一組一個 GitHub repo，不要放在個人 115_1_Java 的日期資料夾裡；學生檔名不加 _claude 或「精簡版」。
-->
