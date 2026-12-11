---
marp: true
theme: default
size: 16:9
paginate: true
lang: zh-TW
title: 第十三週｜Lambda 運算式與 Stream API（Codex 教材・claude 投影片）
author: 胡碩誠
description: 115 學年度第 1 學期｜物件導向程式設計（與 AI 協作）第 13 週投影片；依 codex版本 教材由 Claude 製作
footer: '物件導向程式設計｜Week 13｜Codex 教材・claude 投影片'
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
  /* 生成來源標註：右上角徽章。by-claude = 本頁由 Claude 製作 */
  section.by-claude::before {
    content: "claude"; background: #c96442; color: #fff;
    position: absolute; top: 14px; right: 20px;
    font-size: 14px; font-weight: bold; letter-spacing: 0.05em;
    padding: 2px 10px; border-radius: 10px;
  }
  /* 對應檔案：左上角標籤；路徑以 week13/codex版本 為起點。藍=examples、綠=starter、紫=ai、灰=teacher、橘=diagrams */
  section .ex {
    position: absolute; top: 14px; left: 20px; right: 120px;
    font-size: 15px; color: #fff; line-height: 1.3;
  }
  section .ex span { background: #2b5d7d; padding: 2px 9px; border-radius: 9px; margin-right: 6px; }
  section .ex span.st { background: #3b7a4a; }
  section .ex span.ai { background: #6b4c9a; }
  section .ex span.tc { background: #7a8796; }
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
  .cols > div { min-width: 0; }
  .cols.l2 { grid-template-columns: 2fr 1fr; gap: 18px; }
  .cols.l3 { grid-template-columns: 3fr 2fr; gap: 18px; }
  .cols.r2 { grid-template-columns: 1fr 1.25fr; gap: 18px; }
  .tag { display: inline-block; background: #c96442; color: #fff; border-radius: 6px; padding: 0 10px; font-size: 0.8em; }
  .tag.blue { background: #2b5d7d; }
  .tag.green { background: #3b7a4a; }
  .tag.purple { background: #6b4c9a; }
  .tag.gray { background: #7a8796; }
  .tag.brown { background: #a5672f; }
  .note { font-size: 0.82em; color: #5b6573; }
  .box { border: 2px solid #d9cfc2; border-radius: 10px; padding: 10px 18px; background: #fff; }
  .box.blue { border-color: #2b5d7d; }
  .box.green { border-color: #3b7a4a; }
  .box.red { border-color: #c0392b; }
  img { background: #fff; }
  .cols img { max-width: 100%; height: auto; }
---

<!-- _class: lead by-claude -->

# 第十三週｜Lambda 運算式與 Stream API

## 同一批列印申請：誰該留下？先用迴圈，再寫成一條管線

AI 協作函式設計練習：**找出漏掉「剛好等於門檻」的建議**

物件導向程式設計（與 AI 協作）｜115 學年度第 1 學期
資訊管理學系 二年級｜授課教師：胡碩誠

<!--
講者備註：本份投影片依 week13/codex版本 的 README、student_lab、assignment、examples、starter、ai、teacher、teacher_notes、handoff、verification 製作，由 Claude 撰寫；codex 原投影片 week13_slides_codex.md 保留不動，可擇一使用。
本份分三部分：第一部分只講 examples/ 的 RunnableDemo 與 StreamPipelineDemo，把「Lambda 是什麼、何時執行、管線每段留下什麼」講完；第二部分才進 starter/ 的 A1～A3；第三部分是 ai/ 的 A4、作業與保存。teacher/ 的答案只出現在附錄。
-->

---

<!-- _class: by-claude small -->

## 關於這份投影片

- 每頁右上角 <span class="tag">claude</span>：本投影片由 Anthropic Claude（Claude Code）依 **codex版本教材** 製作，教師審閱後使用。
- 程式、講義題號（A1～A4）、TODO、預期輸出全部沿用 `week13/codex版本/`；投影片**不新增**學生作業。
- 左上角標籤是該頁對應的檔案（路徑以 `week13/codex版本/` 為起點）：

| 標籤 | 資料夾 | 在本投影片的角色 |
|---|---|---|
| <span class="tag blue">examples/…</span> | `examples/` | **第一部分：範例教學**——`RunnableDemo`、`PredicateFunctionDemo`、`StreamPipelineDemo` |
| <span class="tag green">starter/…</span> | `starter/` | **第二部分：實作說明**——`PrintReport` 的 TODO A1、A2、A3 |
| <span class="tag purple">ai/…</span> | `ai/` | **第三部分**：教師撰寫的**模擬 AI 建議**（A4） |
| <span class="tag brown">diagrams/…</span> | `diagrams/` | 本份新繪的 `*_claude` UML 圖，說明**與第 12 週的演進** |
| <span class="tag gray">teacher/…</span> | `teacher/` | **附錄：教師用**——完整答案、作業參考、常見錯誤 |

<!--
講者備註：講義的活動順序是 A1（含 RunnableDemo、PredicateFunctionDemo）→ A2 → A3（含 StreamPipelineDemo）→ A4。本份依教師要求，先把兩個 examples 一次講完，再進 starter。因此講義 A1 第 1、2 題與 A3 開頭「先跑 StreamPipelineDemo」會在第一部分完成；第二部分直接從講義 A1 第 3 題開始。帶課以講義題號為準。
-->

---

<!-- _class: by-claude small -->

<div class="ex"><span class="dg">diagrams/start_w12_claude.svg</span></div>

## 上週留下的問題：只為了一行工作，也要寫一整個類別？

<div class="cols l3">
<div>

![w:640](diagrams/start_w12_claude.svg)

</div>
<div>

第 12 週，我們把「列印講義」寫成 `PrintTask implements Runnable`，交給 `Thread` 去執行。

真正有用的只有 **`run()` 裡面那幾行**，卻要：

1. 新增一個類別
2. 寫 `implements Runnable`
3. 寫 `@Override public void run()`
4. 再 `new` 一個物件

**本週第一個問題：能不能只交出「要做的內容」？**

</div>
</div>

<!--
講者備註：第 12 週 handoff 的第 13 週入口：「可重新提供 PrintTask 最小完成版，從具名 Runnable 對照 Lambda，學生不必先完成本週作業」。本頁只回顧 PrintTask 的形狀，不要求學生打開第 12 週的程式。Lambda 是答案：把 run() 的內容直接寫成 () -> ...。
-->

---

<!-- _class: by-claude small -->

## 本週延續什麼、換掉什麼？

<div class="cols">
<div>

**延續第 12 週**

- 同一個**校園列印**情境
- 同一個 JDK 介面 **`Runnable`**：上週用類別實作，本週改用 Lambda
- 用 `List`、增強型 `for`、`if` 逐筆處理

**本週換掉**

- 不再扣額度、不再 `throw`／`catch`
- 不再開新執行緒：本週的 `run()` 都在 `main` 直接呼叫
- 資料改成「**已審核完畢**」的申請清單，只讀不改

</div>
<div class="box green">

**你不需要**

- 第 12 週作業是否完成
- 第 12 週的 `PrintQuota`、`ThreadStartDemo`

**你需要**（前幾週已會）

- 方法、參數、回傳值
- 類別、`private` 欄位、getter
- 介面與「類別實作介面」（第 9 週）
- `List<T>` 泛型容器（第 11 週）
- 增強型 `for`、`&&`、`>=`

</div>
</div>

<!--
講者備註：README：「第 12 週的 Runnable 有獨立重建的示範，各活動自帶資料」。所有資料由教師提供，學生從新的 java-13 開始。延續的是情境與 Runnable 介面；換掉的是額度狀態與執行緒。演進圖在第三部分最後一頁。
-->

---

<!-- _class: by-claude small -->

## 本週流程：先看兩個範例，再寫報表

| 部分 | 內容 | 講義 | 時間（備課估計） |
|---|---|---|---|
| 暖身 | WinForms 事件、`run()` 何時執行、兩個條件怎麼寫 | 開場口答 | 第 1 節 8 分 |
| **第一部分** <span class="tag blue">examples/</span> | `RunnableDemo`：具名類別 vs Lambda，**宣告**和**執行**分開 | A1 第 1 題 | 第 1 節 15 分 |
| | `PredicateFunctionDemo`：有參數的 Lambda，`test`、`apply` | A1 第 2 題 | 第 1 節 10 分 |
| | `StreamPipelineDemo`：`filter → map → collect`，再看加總 | A3 開頭 | 第 1 節 17 分 |
| **第二部分** <span class="tag green">starter/</span> | `reviewRule()`：寫出第一個判斷 Lambda | A1 第 3 題 | 第 2 節 12 分 |
| | 手算六筆 → `idsByLoop` 用迴圈完成 | A2 | 第 2 節 20 分 |
| | `idsByStream` 用 Stream 完成，比對三個案例 | A3 | 第 2 節 18 分 |
| **第三部分** <span class="tag purple">ai/</span> | 模擬 AI 漏掉「等於門檻」→ 最小修正 → 同案例重測 | A4 | 第 3 節 20 分 |
| | 作業引導、交給第 14 週、保存與取回 | 作業 | 第 3 節 30 分 |

**每段都先寫預測，再編譯、執行、比對。**

<!--
講者備註：三節各 50 分鐘為未試教的備課估計。codex 教師筆記的原節奏把 StreamPipelineDemo 放在第 2 節 A2 之後（8 分鐘）；本份改到第 1 節，讓 examples 一次講完，第 2 節學生可以連續寫 A1→A2→A3。若第 2 節落後，依 codex 教師筆記：給學生 requests.stream() 與 collect 的骨架，保留學生自己寫 filter 與 map。
-->

---

<!-- _class: by-claude small -->

## 本週學習目標與範圍

<div class="cols">
<div class="box green">

**本週要會**

1. 從介面讀出 Lambda 的**形狀**：幾個參數、回傳什麼、用哪個方法呼叫（`run`／`test`／`apply`）
2. 說出 Lambda **何時執行**：建立時不執行，被呼叫時才執行
3. 先用 `for` 迴圈、再用 `filter → map → collect` 寫出**同一份**報表，並說出每一段的元素型別
4. 用「剛好等於門檻」的案例審查 AI 建議：重現 → 最小修正 → 同案例重測

</div>
<div class="box">

**本週不做**（延伸）

- 方法參考 `Request::getId`（延伸閱讀）
- `parallelStream()`、執行緒共享資料
- `sorted`、`groupingBy`、複雜 `reduce`
- 自己定義功能介面
- JUnit（第 14 週）

</div>
</div>

<!--
講者備註：範圍依 codex 教材生成規劃「以順序 Stream 為教學範圍」。Deitel《Java How to Program, Early Objects》11e 第 17 章：Lambda 與篩選、轉換 §17.2～17.5；功能介面與 Lambda 細節 §17.8～17.9；物件串流 §17.12；方法參考 §17.6 列為延伸閱讀。
-->

---

<!-- _class: by-claude small -->

## 從 C# 對照：你其實已經看過 Lambda

<div class="cols">
<div>

**C#（LINQ）**

```csharp
// r => ... 是 C# 的 Lambda
List<string> ids = requests
    .Where(r => r.Approved && r.Pages >= 3)
    .Select(r => r.Id)
    .ToList();

button1.Click += (s, e) => MessageBox.Show("按了");
```

</div>
<div>

**Java（本週）**

```java
// request -> ... 是 Java 的 Lambda
List<String> ids = requests.stream()
    .filter(request -> ...)
    .map(request -> ...)
    .collect(Collectors.toList());

Runnable task = () -> System.out.println("準備報表");
```

</div>
</div>

| C# | Java | 意思 |
|---|---|---|
| `=>` | `->` | 左邊是參數，右邊是要做的事 |
| `Where` / `Select` / `ToList` | `filter` / `map` / `collect` | 篩選 / 轉換 / 收成清單 |
| `Func<T, bool>`、`Predicate<T>` | `Predicate<T>` | 收一筆、回布林 |

<!--
講者備註：這是情境對照，不假設學生用過 LINQ；沒用過也沒關係。Java 右側的 filter、map 內容故意留空，那是 A3 要學生自己寫的部分。C# 的 Lambda 用 =>，Java 用 ->；Java 多了一步 requests.stream() 才能開始管線。
-->

---

<!-- _class: by-claude small -->

## 今天的資料夾（在既有 `115_1_Java` repo 裡）

```text
115_1_Java/YYYY_MM_DD/          ← 日期換成實際上課日
  LAB_REPORT.md                 從 student_lab.md 另存
  AI_USAGE.md                   從 AI_USAGE_template.md 另存
  java-13/
    examples/                   複製 examples/ 的 3 個 .java   ← 第一部分
    src/                        複製 starter/ 的 2 個 .java    ← 第二部分 A1～A3
    ai-check/                   A4 才建立：AiCandidate.java ＋ PrintRequest.java 副本
```

- `examples/` 三個檔各有 `main`；`PredicateFunctionDemo` 要和 `src/PrintRequest.java` 一起編譯。`src/` 兩個檔**一起編譯**。
- 每次活動最多兩個 Java 檔 → 用 **VS Code** 即可，IntelliJ IDEA 選用。
- 下載 `teacher/` 解答時**另開資料夾**：它和 starter 有同名類別。
- 先記下自己的 `java -version`、`javac -version`（Lambda、Stream 從 Java 8 開始就有）。

<!--
講者備註：README「開始操作」。學生要先把 starter 兩檔放進 src，才能編譯 PredicateFunctionDemo。ai-check 與 src 都有 PrintRequest，分開編譯到不同 out 目錄。本週活動都是兩檔以內，依共用技能「多檔（三檔以上）才加入 IDEA」，不排雙 IDE 重做。
-->

---

<!-- _class: lead by-claude -->

<div class="ex"><span>examples/</span></div>

# 第一部分｜範例教學

## `RunnableDemo`：Lambda 是什麼、何時執行？
## `PredicateFunctionDemo`：有參數的 Lambda 怎麼呼叫？
## `StreamPipelineDemo`：一條管線每一段留下什麼？

<!--
講者備註：第一部分只用 examples/ 的三個檔，學生只讀、執行、預測，不改 starter。目標：能說出 Lambda 的參數與回傳由介面決定、建立時不執行；能說出 filter、map、collect 各自留下什麼。
-->

---

<!-- _class: by-claude small -->

<div class="ex"><span>examples/RunnableDemo.java</span><span>examples/PredicateFunctionDemo.java</span><span>examples/StreamPipelineDemo.java</span></div>

## 範例檔案與執行入口

| 檔案 | 示範什麼 | 預期輸出 |
|---|---|---|
| `RunnableDemo.java` | 同一個「印準備報表」工作：具名類別寫一次、Lambda 寫一次，各印自己的名稱 | 4 行 |
| `PredicateFunctionDemo.java` | 收一筆申請的 Lambda：`test` 判斷是否受理、`apply` 取出頁數 | 4 行 |
| `StreamPipelineDemo.java` | 頁數清單 `5、1、4、2`：篩選 ≥ `minPages`、轉成文字；再另開一條管線加總 | 2 行 |

在 `java-13/` 執行（編譯成功再跑下一行）：

```powershell
javac -encoding UTF-8 -d out-examples examples/RunnableDemo.java examples/StreamPipelineDemo.java
java -cp out-examples RunnableDemo
javac -encoding UTF-8 -d out-examples examples/PredicateFunctionDemo.java src/PrintRequest.java
java -cp out-examples PredicateFunctionDemo
java -cp out-examples StreamPipelineDemo
```

<!--
講者備註：README 的命令。PredicateFunctionDemo 用到課堂的 PrintRequest，所以第二行 javac 要把 src/PrintRequest.java 一起編譯；每次 javac 最多兩個檔，維持 VS Code 即可操作。若 Windows 終端機中文亂碼，可在 java 後加 -Dstdout.encoding=UTF-8（JDK 18 以上）。本頁先只讓學生編譯，先不要執行：下一頁要先預測。
-->

---

<!-- _class: by-claude small -->

## 暖身｜先口答三題

<div class="cols">
<div>

**1. WinForms 的按鈕事件**

你寫好 `button1_Click` 的內容之後，那段程式**什麼時候**才會執行？

**2. 第 12 週的 `PrintTask`**

- 哪裡描述了「工作內容」？
- 哪個動作才**真正執行**工作？

</div>
<div>

**3. 一筆列印申請**

有「頁數」與「是否已受理」兩個欄位。

「**已受理，且至少三頁**」用 Java 怎麼寫成一個條件？

```java
if ( ________________________ ) {
    ...
}
```

</div>
</div>

<!--
講者備註：codex 教師筆記第 1 節 8 分鐘診斷。答案：1. 寫好不會執行，按鈕被點才觸發；2. 內容寫在 run()，上週由 Thread.start() 在新執行緒呼叫 run()；3. request.isApproved() && request.getPages() >= 3——注意「至少」包含等於，要用 >=。第 3 題的答案先不寫在黑板上，第二部分 A1 要學生自己寫成 Lambda。
-->

---

<!-- _class: by-claude small -->

<div class="ex"><span>examples/RunnableDemo.java</span></div>

## 讀 `RunnableDemo`：同一個工作，兩種寫法（省略註解）

<div class="cols r2">
<div>

```java
public class RunnableDemo {
  private static class PrintBanner
          implements Runnable {
    @Override
    public void run() {
      System.out.println("具名類別：準備報表");
    }
  }
  public static void main(String[] args) {
    Runnable namedTask = new PrintBanner();
    Runnable lambdaTask =
        () -> System.out.println("Lambda：準備報表");
    System.out.println("已準備兩個工作");
    namedTask.run();
    lambdaTask.run();
    System.out.println("示範結束");
  }
}
```

</div>
<div>

**寫法一：具名類別 `PrintBanner`**

- 和上週 `PrintTask` 一樣：`implements Runnable`、寫出 `run()`。
- 它寫在 `RunnableDemo` **裡面**（巢狀類別），只是為了讓範例只有一個檔。用法和獨立一個檔的類別相同。

**寫法二：Lambda**

- `() -> System.out.println("Lambda：準備報表")`
- 沒有類別名稱、沒有 `run` 這個字，**只有工作內容**。
- 變數型別是 `Runnable`，所以這段內容就是它的 `run()`。

</div>
</div>

<!--
講者備註：private static class 是巢狀類別，前幾週沒教（檔案中 PrintBanner 上方已有註解說明）；只需告訴學生「為了範例一個檔，類別寫在另一個類別裡」，本週不深入。重點是兩個變數的型別都寫 Runnable，所以 main 後面都能呼叫 .run()。
-->

---

<!-- _class: by-claude small -->

<div class="ex"><span>examples/RunnableDemo.java</span></div>

## 把 Lambda 拆開來看

```java
Runnable lambdaTask = () -> System.out.println("Lambda：準備報表");
//   ①                  ②  ③  ④
```

| 位置 | 是什麼 | 從哪裡決定 |
|---|---|---|
| ① `Runnable` | **目標型別**：這個 Lambda 要扮演誰 | 變數宣告 |
| ② `()` | 參數列：**沒有參數** | `run()` 沒有參數 |
| ③ `->` | 分隔「參數」與「內容」（C# 是 `=>`） | 固定語法 |
| ④ `System.out.println(...)` | **內容**：被呼叫時要做的事；不回傳值 | `run()` 回傳 `void` |

> Lambda 自己沒寫方法名稱。編譯器看「目標型別 `Runnable`」，知道這段內容就是 `run()` 的內容。

<!--
講者備註：codex 投影片的提示：「示範時指出 target type 提供參數與回傳要求」。這裡把它拆成四個位置。若學生問「Lambda 是物件嗎？」：可以說它會產生一個實作 Runnable 的物件，所以能存在 Runnable 變數、能呼叫 run()。不深入編譯器如何產生。
-->

---

<!-- _class: by-claude small -->

<div class="ex"><span>examples/RunnableDemo.java</span></div>

## 講義 A1 第 1 題｜先預測，再執行

```java
Runnable namedTask = new PrintBanner();                            // 第 23 行
Runnable lambdaTask = () -> System.out.println("Lambda：準備報表");  // 第 24 行

System.out.println("已準備兩個工作");                              // 第 27 行
namedTask.run();                                                   // 第 28 行
lambdaTask.run();                                                  // 第 29 行
System.out.println("示範結束");                                    // 第 30 行
```

寫在 `LAB_REPORT.md`：

1. 第一行輸出是什麼？兩行「準備報表」的**先後**？
2. 第 23、24 行執行時，會印出「準備報表」嗎？
3. 具名類別與 Lambda 分別在**第幾行**被呼叫？

<!--
講者備註：行號對應 examples/RunnableDemo.java 實際行號（第 25 行空白、第 26 行是註解；檔頭與各成員前有說明註解）。先讓學生寫，不要提示。常見錯誤預測：以為第 24 行建立 Lambda 時就會印出「準備報表」。
-->

---

<!-- _class: by-claude small -->

<div class="ex"><span>examples/RunnableDemo.java</span></div>

## A1 第 1 題｜執行結果（JDK 22 實測）

<div class="cols">
<div>

```text
已準備兩個工作
具名類別：準備報表
Lambda：準備報表
示範結束
```

</div>
<div>

| 行 | 做了什麼 | 有輸出嗎？ |
|---|---|---|
| 23 | **建立**具名工作 | 沒有 |
| 24 | **建立** Lambda 工作 | 沒有 |
| 27 | 印提示 | 已準備兩個工作 |
| 28 | **呼叫** `namedTask.run()` | 具名類別：準備報表 |
| 29 | **呼叫** `lambdaTask.run()` | Lambda：準備報表 |
| 30 | 印結尾 | 示範結束 |

</div>
</div>

**建立 Lambda ≠ 執行 Lambda。** 就像寫好 `button1_Click` 不會自己執行，要等「被呼叫」。

<!--
講者備註：codex 教師筆記：兩段工作都在 main 執行緒執行；建立具名實例與指定 Lambda 只是提供工作內容，呼叫 run() 才執行。對照第 12 週：交給 Thread.start() 是另外一步，會在新執行緒呼叫 run()。講義的小實驗：把第 28 或 29 行暫時註解，就少掉對應名稱的那一行，證明是 run() 觸發輸出。做完恢復原檔。
-->

---

<!-- _class: by-claude small -->

<div class="ex"><span class="dg">diagrams/runnable_lambda_claude.svg</span></div>

## UML｜兩種寫法都「實作」同一個 `Runnable`

<div class="cols l2">
<div>

![h:520](diagrams/runnable_lambda_claude.svg)

</div>
<div>

- 具名類別：**你**寫 `implements Runnable`。
- Lambda：**編譯器**依變數型別 `Runnable` 幫你產生實作。
- 兩者都能放進 `Runnable` 變數，都用 `.run()` 呼叫。

**什麼時候用哪個？**

- 工作只有幾行、只用一次 → Lambda
- 工作要欄位（如上週的 `label`）、要重複使用、內容很長 → 具名類別

</div>
</div>

<!--
講者備註：上週 PrintTask 有 label 欄位與建構子，所以寫成具名類別很合理；本週的「準備報表」沒有任何狀態，Lambda 比較簡潔。不要讓學生誤以為 Lambda 一定比較好。
-->

---

<!-- _class: by-claude small -->

<div class="ex"><span class="dg">diagrams/functional_if_claude.svg</span></div>

## 功能介面：只有一個要實作的方法

![h:400](diagrams/functional_if_claude.svg)

**功能介面**＝只有一個抽象方法的介面；「參數幾個、回傳什麼」由介面決定。

<!--
講者備註：Runnable 在 java.lang（上週用過）；Predicate、Function 在 java.util.function，要 import。本週只用這三個，不延伸介面繼承細節或 default 方法。Predicate、Function 的 <T>、<T, R> 就是第 11 週學過的泛型型別參數。
-->

---

<!-- _class: by-claude small -->

<div class="ex"><span>examples/PredicateFunctionDemo.java</span></div>

## 講義 A1 第 2 題｜`PredicateFunctionDemo`：有參數的 Lambda

| 介面 | 呼叫方法 | 參數 | 回傳 | 本週用在哪 |
|---|---|---|---|---|
| `Runnable` | `run()` | 無 | `void` | `RunnableDemo` |
| `Predicate<PrintRequest>` | `test(request)` | 一筆申請 | `boolean` | A1、`filter` |
| `Function<PrintRequest, String>` | `apply(request)` | 一筆申請 | `String` | `map` |

<div class="cols l3">
<div>

```java
PrintRequest p04 = new PrintRequest("P04", 2, true);
PrintRequest p03 = new PrintRequest("P03", 5, false);
Predicate<PrintRequest> isApproved = request -> request.isApproved();
Function<PrintRequest, Integer> toPages = request -> request.getPages();
System.out.println("已建立兩個 Lambda");
System.out.println("P04 已受理=" + isApproved.test(p04));
System.out.println("P03 已受理=" + isApproved.test(p03));
System.out.println("P03 頁數=" + toPages.apply(p03));
```

</div>
<div>

先預測，再執行（JDK 22 實測）：

```text
已建立兩個 Lambda
P04 已受理=true
P03 已受理=false
P03 頁數=5
```

</div>
</div>

`request` 是參數名稱（自己取），**型別由 `<PrintRequest>` 決定**；`test(p03)` 時 `request` 就是 `p03`。

<!--
講者備註：examples/PredicateFunctionDemo.java（2026-12-09 依教師要求新增）。只用單一條件與取頁數，刻意不和 A1 的兩個條件、A3 的取 ID 重複。表格中 Function<PrintRequest, String> 是 A3 map 會用到的形狀。講義第 2 題的答案：Predicate 用 test、Function 用 apply；參數 request 的值就是呼叫時放進括號的那一筆。
-->

---

<!-- _class: by-claude small -->

<div class="ex"><span>examples/StreamPipelineDemo.java</span></div>

## 讀 `StreamPipelineDemo`：把「篩選＋轉換」寫成一條管線

```java
List<Integer> pages = Arrays.asList(5, 1, 4, 2);
int minPages = 4;                               // 門檻放在變數裡
List<String> labels = pages.stream()            // ① 來源：從清單開始
        .filter(value -> value >= minPages)    // ② 篩選：只留下 >= 門檻的
        .map(value -> value + " 頁")           // ③ 轉換：數字 → 文字
        .collect(Collectors.toList());         // ④ 收集：結果放進新清單
System.out.println("標籤=" + labels);

long total = pages.stream()                     // 再從原清單開一條新管線
        .mapToLong(value -> value)
        .sum();
System.out.println("原清單總頁數=" + total);
```

- `filter` 裡的 Lambda 回傳 **`boolean`**（它是一個 `Predicate`）。
- `map` 裡的 Lambda 回傳 **新的值**（它是一個 `Function`）。

<!--
講者備註：這就是講義 A3 開頭的教師示範。先只講 labels 那一段；total 那段第 3 部分作業才用到，這裡先讓學生知道「同一個清單可以開第二條管線」。value 是參數名稱，型別 Integer 由 List<Integer> 決定。minPages 宣告後沒再被賦值，所以 Lambda 可以讀它（A3 的 minPages 參數也是一樣）。資料 5、1、4、2 刻意不是由小到大。
-->

---

<!-- _class: by-claude small -->

<div class="ex"><span>examples/StreamPipelineDemo.java</span></div>

## 先預測：每一段之後剩下什麼？

| 階段 | 作用 | 這一段之後的內容 | 元素型別 |
|---|---|---|---|
| ① `pages.stream()` | 從清單建立管線 | 5、1、4、2 | `Integer` |
| ② `.filter(value -> value >= minPages)` | 保留**判斷為 true** 的 | ＿＿＿＿ | ＿＿＿＿ |
| ③ `.map(value -> value + " 頁")` | 每一筆**換成新值** | ＿＿＿＿ | ＿＿＿＿ |
| ④ `.collect(Collectors.toList())` | 收成一個清單 | ＿＿＿＿ | ＿＿＿＿ |

最後兩行輸出會是什麼？

```text
標籤=________
原清單總頁數=________
```

<!--
講者備註：讓學生填完再執行。特別問：結果是 4、5 還是 5、4？提醒：filter 不改變元素型別，只決定留或不留；map 可以改變元素型別。
-->

---

<!-- _class: by-claude small -->

<div class="ex"><span>examples/StreamPipelineDemo.java</span></div>

## 答案（JDK 22 實測）

| 階段 | 這一段之後的內容 | 元素型別 |
|---|---|---|
| ① `pages.stream()` | 5、1、4、2 | `Stream<Integer>` |
| ② `.filter(value -> value >= minPages)` | 5、4（1、2 被濾掉；**順序不變，不會排序**） | `Stream<Integer>` |
| ③ `.map(value -> value + " 頁")` | "5 頁"、"4 頁" | `Stream<String>` |
| ④ `.collect(Collectors.toList())` | `[5 頁, 4 頁]` | `List<String>` |

```text
標籤=[5 頁, 4 頁]
原清單總頁數=12
```

- 第二行是 5＋1＋4＋2＝12：**原清單沒有被第一條管線改掉**。
- `filter`、`map` 是**中間操作**；`collect`、`sum` 是**終端操作**，它要結果時資料才真正被處理。

<!--
講者備註：codex 教師筆記：先印 標籤=[5 頁, 4 頁]，再印 原清單總頁數=12；第二行來自以原資料重新建立的數值管線。Stream 不會修改來源清單，這也是報表契約「原清單保持原樣」能成立的原因。
-->

---

<!-- _class: by-claude small -->

## 選讀｜中間操作「等到終端操作才做」

<div class="cols">
<div>

教師隔離實驗（不在 codex 檔案中）：在 `filter`、`map` 的 Lambda 裡加印一行。

```java
Stream<String> pipeline = pages.stream()
    .filter(v -> { System.out.println("filter 檢查 " + v);
                   return v >= 4; })
    .map(v -> { System.out.println("map 轉換 " + v);
                return v + " 頁"; });
System.out.println("管線已建立，還沒有終端操作");
List<String> labels =
    pipeline.collect(Collectors.toList());
```

</div>
<div>

JDK 22 實測輸出：

```text
管線已建立，還沒有終端操作
filter 檢查 5
map 轉換 5
filter 檢查 1
filter 檢查 4
map 轉換 4
filter 檢查 2
結果=[5 頁, 4 頁]
```

- 建立管線時**一行都沒印**。
- `collect` 開始後才逐筆處理。

</div>
</div>

<!--
講者備註：選讀，時間不足可跳過。這段用 { ... return ...; } 的「區塊主體」才能在 Lambda 裡寫兩個敘述。實測顯示資料是一筆一筆通過 filter 再進 map，但教材不要求學生記這個處理時序（codex 投影片：「每筆資料的實際處理時序可交給 API」），只要記住「沒有終端操作就不會處理」。這呼應 RunnableDemo：建立 ≠ 執行。
-->

---

<!-- _class: by-claude small -->

## 一條 Stream 只能走一次

教師隔離實驗（不在 codex 檔案中）：同一個 `Stream` 變數用兩次。

```java
Stream<Integer> s = pages.stream();
System.out.println(s.filter(v -> v >= 4).collect(Collectors.toList()));
System.out.println(s.filter(v -> v >= 2).collect(Collectors.toList()));
```

JDK 22 實測：

```text
[5, 4]
Exception in thread "main" java.lang.IllegalStateException: stream has already been operated upon or closed
```

**每次查詢都從來源清單重新呼叫 `.stream()`**——`StreamPipelineDemo` 算總頁數時就是這樣做的。

<!--
講者備註：codex 教師筆記常見現象「第二次查詢失敗：檢查是否重用已完成終端操作的 Stream」。清單 List 可以重複使用；Stream 像一次性的輸送帶。講義 A3 最後一題「為什麼每次查詢從來源建立新 Stream」的答案就在這頁。報表方法每次被呼叫都會執行 requests.stream()，所以不會遇到這個錯誤。
-->

---

<!-- _class: by-claude small -->

## 第一部分小結 → 帶到列印報表

<div class="cols">
<div class="box blue">

**`RunnableDemo` 教會我們**

- Lambda＝把方法的**內容**直接交出去
- 形狀由**目標型別**決定：`Runnable` 無參數、回 `void`
- **建立不執行**；呼叫 `run()`／`test()`／`apply()` 才執行

</div>
<div class="box blue">

**`StreamPipelineDemo` 教會我們**

- `filter`：給它一個 `Predicate`，決定留不留
- `map`：給它一個 `Function`，決定換成什麼
- `collect`：終端操作，收成清單
- 來源不變；Stream 用一次就要重開

</div>
</div>

**接下來：把頁數清單換成「列印申請」，自己寫出判斷、迴圈和管線。**

| 範例裡 | starter 裡 |
|---|---|
| `List<Integer>`：只有頁數 | `List<PrintRequest>`：ID、頁數、是否受理 |
| `value >= minPages` | 已受理 **且** 頁數至少為門檻 `minPages` |
| `value + " 頁"` | 取出這筆申請的 **ID** |

<!--
講者備註：第一節結束點。第二節開始時用這頁的下表銜接：範例中所有東西在 starter 都有對應，只是元素從 Integer 變成 PrintRequest。
-->

---

<!-- _class: lead part2 by-claude -->

<div class="ex"><span class="st">starter/</span></div>

# 第二部分｜starter 實作

## `PrintReport`：A1 判斷 → A2 迴圈 → A3 Stream

<!--
講者備註：第二部分學生把 starter/ 的兩個檔放進 java-13/src/。三題都在 PrintReport.java，PrintRequest.java 已完成、不需要修改。
-->

---

<!-- _class: by-claude small -->

<div class="ex"><span class="st">starter/PrintRequest.java</span><span class="st">starter/PrintReport.java</span><span class="dg">diagrams/starter_todo_w13_claude.svg</span></div>

## starter 的檔案與 TODO 位置

![w:1100](diagrams/starter_todo_w13_claude.svg)

<!--
講者備註：PrintReport 的四個方法都是 static，從 main 直接呼叫。三個 TODO 方法起始都是 throw new UnsupportedOperationException("請先完成 Ax")：這是暫時佔位，完成時要把那一行換掉。main 裡對應的呼叫先被註解，所以起始版可以編譯、執行時只印提示，不會碰到 throw。
-->

---

<!-- _class: by-claude small -->

<div class="ex"><span class="st">starter/PrintRequest.java</span></div>

## `PrintRequest`：一筆「已經審核完」的申請

<div class="cols">
<div>

```java
public final class PrintRequest {
    private final String id;
    private final int pages;
    private final boolean approved;

    public PrintRequest(String id, int pages,
                        boolean approved) { ... }

    public String getId() { ... }
    public int getPages() { ... }
    public boolean isApproved() { ... }
}
```

</div>
<div>

- 三個欄位都是 `private final`：**建立後不再改變**。
- 只有 getter、沒有 setter：報表**只讀不改**。
- `boolean` 的 getter 慣例叫 `isApproved()`，不是 `getApproved()`。

**輸入契約**（講義 A2）

- 來源清單有順序，允許**空清單**；清單、元素、ID 都不是 `null`
- 頁數 1～5；門檻 `minPages` 取 1～5
- 只保留**已受理且頁數 ≥ 門檻**，依來源順序回傳 ID

</div>
</div>

<!--
講者備註：和第 12 週 PrintQuota 的差別：PrintQuota 的 remaining 會被 reserve 改動；PrintRequest 的審核結果已確定，報表只負責讀。這讓 Stream 的「不改來源」很自然。
-->

---

<!-- _class: by-claude small -->

<div class="ex"><span class="st">starter/PrintReport.java</span></div>

## `main`：呼叫先註解好，每完成一題就打開一段

```java
List<PrintRequest> requests = sampleRequests();      // 固定六筆

// A1 先核對 P06（恰好三頁）及 P03（退件）。
// Predicate<PrintRequest> rule = reviewRule();
// System.out.println("A1 P06=" + rule.test(requests.get(1)));
// System.out.println("A1 P03=" + rule.test(requests.get(2)));

// A2 先用迴圈核對門檻三。
// System.out.println("迴圈 3 頁=" + idsByLoop(requests, 3));

// A3 再完成 Stream，核對相同門檻、門檻上界及空來源。
// System.out.println("Stream 3 頁=" + idsByStream(requests, 3));
// System.out.println("Stream 5 頁=" + idsByStream(requests, 5));
// System.out.println("Stream 空來源=" + idsByStream(Collections.emptyList(), 3));

System.out.println("尚未完成。請依講義完成 A1～A3，再啟用對應輸出。");
```

起始版執行只印最後一行。**A3 完成後才刪掉這行提示**。

<!--
講者備註：requests.get(1) 是第二筆 P06、requests.get(2) 是第三筆 P03（索引從 0 開始）。Collections.emptyList() 產生一個空清單，用來測「空來源」。編譯指令：javac -encoding UTF-8 -d out-report src/PrintRequest.java src/PrintReport.java，執行：java -cp out-report PrintReport。
-->

---

<!-- _class: by-claude small -->

<div class="ex"><span class="st">starter/PrintReport.java</span></div>

## A1｜寫出第一個判斷 Lambda（講義 A1 第 3 題）

```java
static Predicate<PrintRequest> reviewRule() {
    // BEGIN A1
    // TODO A1 寫出判斷是否受理且至少三頁的 Lambda。
    throw new UnsupportedOperationException("請先完成 A1");
    // END A1
}
```

**步驟**

1. 回傳型別是 `Predicate<PrintRequest>` → 你要 `return` 一個「收一筆申請、回 `boolean`」的 Lambda。
2. 條件：**已受理，且至少三頁**（暖身第 3 題）。用前一部分的 `request -> ...` 形狀。
3. 刪掉 `throw` 那一行；在 `main` 取消 A1 三行的註解。
4. 重新編譯、執行，比對 P06 與 P03。

<!--
講者備註：codex 教師筆記第 2 節前 12 分鐘（原排在第 1 節 15 分 + 同儕說明 5 分）。卡住時先請學生口述兩個布林條件，再請他對照 RunnableDemo 的 Lambda 形狀。注意：reviewRule() 只「建立並回傳」判斷，真正執行是 main 呼叫 rule.test(...) 時。
-->

---

<!-- _class: by-claude small -->

## A1｜先預測，再執行

| 問題 | 預測／理由 |
|---|---|
| 呼叫 `reviewRule()` 那一行，會執行判斷嗎？ | ＿＿ |
| P06（**已受理、剛好 3 頁**）`test` 回傳？ | ＿＿ |
| P03（**未受理、5 頁**）`test` 回傳？ | ＿＿ |
| 兩筆之中，哪一筆驗證了「**含等於**」？ | ＿＿ |

<div class="box">

**如果你寫成區塊形式**：`request -> { ... }`，大括號裡要自己寫 `return`。
建議先用不加大括號的**單一運算式**寫法。

</div>

<!--
講者備註：答案在下一頁。最後一題是 codex 投影片的提問：P06 剛好三頁，只有它能分辨 >= 與 >。
-->

---

<!-- _class: by-claude small -->

## A1｜答案與常見錯誤

<div class="cols">
<div>

**完成後的輸出**

```text
A1 P06=true
A1 P03=false
尚未完成。請依講義完成 A1～A3，再啟用對應輸出。
```

- 呼叫 `reviewRule()` 只是**拿到**判斷；`rule.test(...)` 時才執行。
- P06 是 `true`：剛好 3 頁也算「至少三頁」→ 驗證了 **含等於**。
- P03 是 `false`：頁數夠，但**未受理**。

</div>
<div>

**錯誤：大括號裡沒寫 `return`**

```java
return request -> {
    request.isApproved() && request.getPages() >= 3;
};
```

JDK 22 實測：

```text
error: not a statement
```

大括號裡的每一行都要是完整敘述；要回傳布林值就寫 `return ...;`。

</div>
</div>

<!--
講者備註：錯誤訊息為教師隔離實驗，用 javac 22 實際編譯（行號依實驗檔，不列出）。提示行還在是正常的：A3 完成後才移除。若 P03 是 true，檢查有沒有 isApproved()、是不是用 &&；若 P06 是 false，檢查是不是寫成 > 3。
-->

---

<!-- _class: by-claude small -->

## A2｜先手算：門檻 3，誰該留下？

| 順序 | ID | 頁數 | 已受理 | 門檻 3 時收入嗎？理由 |
|---:|---|---:|---|---|
| 1 | P04 | 2 | 是 | ＿＿ |
| 2 | P06 | 3 | 是 | ＿＿ |
| 3 | P03 | 5 | 否 | ＿＿ |
| 4 | P02 | 5 | 是 | ＿＿ |
| 5 | P05 | 1 | 是 | ＿＿ |
| 6 | P01 | 3 | 是 | ＿＿ |

**完整預測清單（依來源順序）**：＿＿＿＿＿＿

<!--
講者備註：codex 教師筆記第 2 節 10 分鐘手算。來源順序特意不是 ID 排序（P04 在 P01 前）。請學生把每筆判定寫入講義，尤其 P03：頁數夠但退件。
-->

---

<!-- _class: by-claude small -->

## A2｜手算答案

| 順序 | ID | 頁數 | 已受理 | 門檻 3 |
|---:|---|---:|---|---|
| 1 | P04 | 2 | 是 | 排除：2 < 3 |
| 2 | P06 | 3 | 是 | **保留**：剛好 3（含等於） |
| 3 | P03 | 5 | 否 | 排除：**未受理**（頁數夠也不行） |
| 4 | P02 | 5 | 是 | **保留** |
| 5 | P05 | 1 | 是 | 排除：1 < 3 |
| 6 | P01 | 3 | 是 | **保留**：剛好 3（含等於） |

**預期**：`[P06, P02, P01]`——順序跟來源一樣，**不是** P01、P02、P06。

<!--
講者備註：codex 教師筆記：判定依序為排除、保留、排除、保留、排除、保留。完整清單與順序都要對，不能只比筆數。
-->

---

<!-- _class: by-claude small -->

<div class="ex"><span class="st">starter/PrintReport.java</span></div>

## A2｜用 `for` 迴圈完成 `idsByLoop`

```java
public static List<String> idsByLoop(List<PrintRequest> requests, int minPages) {
    // BEGIN A2
    // TODO A2 自建結果清單、用迴圈判斷並依來源順序加入編號。
    throw new UnsupportedOperationException("請先完成 A2");
    // END A2
}
```

| 步驟 | 要寫的事 | 用前幾週學過的 |
|---|---|---|
| 1 | 建立一個**空的** ID 結果清單 | `new ArrayList<>()`（第 11 週） |
| 2 | 逐筆走過 `requests` | 增強型 `for` |
| 3 | 符合「已受理 **且** 頁數 ≥ `minPages`」才處理 | `if`、`&&`、`>=` |
| 4 | 把這筆的 **ID** 加進結果清單 | `add(...)`、`getId()` |
| 5 | 迴圈結束後回傳結果清單 | `return` |

門檻用參數 **`minPages`**，不要寫死成 3。完成後取消 `main` 的 A2 註解。

<!--
講者備註：codex 教師筆記 12 分鐘。檢查兩條條件用 AND、每筆只加一次、以遍歷順序加入。starter 已 import ArrayList。先讓學生自己寫，不要在投影片給程式碼（參考答案在附錄）。
-->

---

<!-- _class: by-claude small -->

## A2｜執行並核對

完成 A1、A2 並取消對應註解後的輸出（JDK 22 實測：把教師解答的 A1、A2 段落填入 starter）：

```text
A1 P06=true
A1 P03=false
迴圈 3 頁=[P06, P02, P01]
尚未完成。請依講義完成 A1～A3，再啟用對應輸出。
```

**不一樣？先找第一個不同的地方**

| 現象 | 先檢查 |
|---|---|
| 出現 P03 | 有沒有檢查 `isApproved()`？兩個條件是不是用 `&&`？ |
| 少了 P06 或 P01 | 是不是寫成 `>`？ |
| 順序不同 | 有沒有排序、或改用了其他集合？ |
| 永遠是 `[P06, P02, P01]` 不論門檻 | 是不是寫死 `3` 而沒用 `minPages`？ |

<!--
講者備註：前三列來自 codex 教師筆記的常見現象表；第四列是 claude 補充，A3 的門檻 5 測試會抓出來。
-->

---

<!-- _class: by-claude small -->

<div class="ex"><span class="st">starter/PrintReport.java</span></div>

## A3｜把同一份報表改寫成 Stream

```java
public static List<String> idsByStream(List<PrintRequest> requests, int minPages) {
    // BEGIN A3
    // TODO A3 從來源建立管線，篩選後轉為編號，最後取回清單。
    throw new UnsupportedOperationException("請先完成 A3");
    // END A3
}
```

| 階段 | 你要決定的事 | 對照 `StreamPipelineDemo` |
|---|---|---|
| 來源 | 從 `requests.stream()` 開始 | `pages.stream()` |
| `filter` | 什麼時候**保留**一筆申請？ | `value -> value >= minPages` |
| `map` | 從這筆申請**取出**哪個值？ | `value -> value + " 頁"` |
| `collect` | 收成哪種清單？ | `Collectors.toList()` |

最後 `return` 管線的結果。完成後取消 A3 三行註解，**刪掉起始提示**。

<!--
講者備註：codex 教師筆記 15 分鐘。不要在投影片給出 A3 完整答案。提示：門檻透過參數 minPages 傳入，Lambda 裡可以直接讀 minPages。
-->

---

<!-- _class: by-claude small -->

## A3｜迴圈的每一部分，對應管線的哪一段？

| A2 迴圈版 | A3 Stream 版 |
|---|---|
| 逐筆走過 `requests` 的 `for` | `requests.stream()` |
| `if (...)` 裡的條件 | `.filter(request -> ...)` 裡的條件 |
| `add(...)` 時取出 `getId()` | `.map(request -> ...)` |
| 自己 `new` 的結果清單＋最後 `return` | `.collect(Collectors.toList())` |

**兩個版本的條件應該一模一樣**——差別只是寫在 `if` 裡，還是寫在 Lambda 裡。

<div class="box">

**練習先寫出型別**（講義 A3 表格）：`filter` 之後元素型別＿＿；`map` 之後元素型別＿＿；`collect` 得到＿＿。

</div>

<!--
講者備註：型別答案：filter 之後仍是 PrintRequest（Stream<PrintRequest>），map 之後是 String（Stream<String>），collect 得到 List<String>。這張表讓學生把 A2 的成果直接轉成 A3。
-->

---

<!-- _class: by-claude small -->

## A3｜三個案例：先預測完整清單

| 驗證 | 預測（完整順序） | 本人輸出 |
|---|---|---|
| 固定六筆，門檻 3 | ＿＿ | ＿＿ |
| 固定六筆，門檻 5 | ＿＿ | ＿＿ |
| 空清單，門檻 3 | ＿＿ | ＿＿ |

- 門檻 3：要和 A2 迴圈的結果**逐筆**一樣。
- 門檻 5：**剛好 5 頁**的申請有沒有留下？
- 空清單：沒有資料時回傳什麼？會不會出錯？

<!--
講者備註：codex 教師筆記：最後 5 分鐘核對順序與空清單。
-->

---

<!-- _class: by-claude small -->

## A3｜完成後的完整輸出（JDK 22 實測）

<div class="cols">
<div>

```text
A1 P06=true
A1 P03=false
迴圈 3 頁=[P06, P02, P01]
Stream 3 頁=[P06, P02, P01]
Stream 5 頁=[P02]
Stream 空來源=[]
```

起始提示已刪除，共 **6 行**。

</div>
<div>

- 門檻 3：迴圈與 Stream **完全相同**。
- 門檻 5：P02 剛好 5 頁 → 留下；P03 也 5 頁但未受理 → 排除。
- 空清單：回傳空清單 `[]`，不會出錯。
- 每次呼叫 `idsByStream` 都重新 `requests.stream()`，所以連查三次沒問題，`requests` 也沒被改。

</div>
</div>

<!--
講者備註：與 codex 教師筆記「按講義完成 A1～A3 時」的輸出逐行相同（以 teacher/PrintReport.java 前六行實測）。教師解答另外多三行作業總頁數。
-->

---

<!-- _class: by-claude small -->

<div class="ex"><span class="dg">diagrams/pipeline_claude.svg</span></div>

## 對照：報表管線每一段的元素型別

<div class="cols l3">
<div>

![h:540](diagrams/pipeline_claude.svg)

</div>
<div>

- `filter` **不改型別**，只減少筆數：六筆 → 三筆 `PrintRequest`。
- `map` **改型別**：`PrintRequest` → `String`。
- 順序全程保持來源順序。

**為什麼 `filter` 要放在 `map` 前面？**

`map` 之後每個元素只剩 ID 字串，已經讀不到頁數和受理狀態了。

</div>
</div>

<!--
講者備註：本圖在學生完成 A3 之後才放，用來核對，避免變成答案提示。圖中的資料是門檻 3。
-->

---

<!-- _class: by-claude small -->

## A3｜三個常見的編譯錯誤（JDK 22 實測）

| 寫法 | 編譯器說 | 原因與修正 |
|---|---|---|
| 先 `.map(request -> request.getId())`，再 `.filter(id -> id.getPages() >= minPages)` | `cannot find symbol`<br>`symbol: method getPages()`<br>`location: variable id of type String` | `map` 之後元素是 `String`，沒有 `getPages()`。**先篩選、再轉換** |
| 少了 `.collect(...)`，直接 `return` 到 `.map(...)` 為止 | `incompatible types: no instance(s) of type variable(s) R exist so that Stream<R> conforms to List<String>` | 方法要回傳 `List<String>`，`map` 之後還是 `Stream`。**加上 `collect`** |
| 在方法裡先改了 `minPages`（例如 `minPages = minPages + 0;`），再在 Lambda 用它 | `local variables referenced from a lambda expression must be final or effectively final` | Lambda 只能讀**沒有被重新賦值**的區域變數。**不要改 `minPages`** |

<!--
講者備註：三個都是教師隔離實驗，在 JDK 22 用 javac 實際編譯取得訊息（行號依實驗檔，所以不列）。第一、二列對應 codex 教師筆記常見現象「map 後嘗試呼叫 getPages()」、「回傳資料型別不合」。第三列對應 codex 教師筆記「minPages 未再賦值，可由 Lambda 讀取」。effectively final：沒寫 final，但從頭到尾沒被重新賦值。
-->

---

<!-- _class: lead part3 by-claude -->

<div class="ex"><span class="ai">ai/</span></div>

# 第三部分｜審查 AI 建議與作業

## 報表看起來正確，邊界真的過了嗎？

<!--
講者備註：第三節開始前 5 分鐘：先保存 A1～A3 的人工版（例如先做一次本機 commit），並在看候選程式前讓學生說出四條規則。
-->

---

<!-- _class: by-claude small -->

## A4｜先把需求寫成可以檢查的四條

| # | 需求 | 用哪個案例檢查？ |
|---|---|---|
| 1 | 只收**已受理**的申請 | P03（5 頁、未受理）不能出現 |
| 2 | 頁數**至少**為門檻：**剛好相等也要收** | 門檻 3 的 P06、P01；門檻 5 的 P02 |
| 3 | 保留來源**順序** | `[P06, P02, P01]`，不是排序後的 |
| 4 | 空來源回傳**空清單** | `[]` |

**看 AI 程式之前**，先在 `AI_USAGE.md` 寫下門檻 3、門檻 5、空來源的預期清單。

<!--
講者備註：四條需求與講義、AI 紀錄範本對齊。先寫預期，才能判斷 AI 的輸出對不對；不能用 AI 的輸出當預期。
-->

---

<!-- _class: by-claude small -->

<div class="ex"><span class="ai">ai/AiCandidate.java</span></div>

## A4｜模擬 AI 候選：哪裡不一樣？

```java
// 類別：AiCandidate（模擬 AI 建議，供 A4 審查）……（檔頭說明省略）
static List<String> idsByStream(List<PrintRequest> requests, int minPages) {
    return requests.stream()
            .filter(request -> request.isApproved() && request.getPages() > minPages)
            .map(request -> request.getId())
            .collect(Collectors.toList());
}
```

把 `ai/AiCandidate.java` 與 `src/PrintRequest.java` 的**副本**放進 `java-13/ai-check/`，在 `java-13/` 執行：

```powershell
javac -encoding UTF-8 -d out-ai ai-check/PrintRequest.java ai-check/AiCandidate.java
java -cp out-ai AiCandidate
```

**先預測**：門檻 3 會漏掉哪兩筆？門檻 5 會剩下什麼？

<!--
講者備註：這是教師撰寫的模擬素材，不是真實 AI 對話。AiCandidate 自帶 main 與同樣的六筆資料。在 ai-check 單獨操作，不改自己 src 裡的人工版。
-->

---

<!-- _class: by-claude small -->

<div class="ex"><span class="ai">ai/AiCandidate.java</span><span class="dg">diagrams/ai_boundary_claude.svg</span></div>

## A4｜實際輸出（JDK 22 實測）與原因

<div class="cols r2">
<div>

```text
候選 3 頁=[P02]
候選 5 頁=[]
候選 空來源=[]
```

| 案例 | 預期 | 候選 |
|---|---|---|
| 門檻 3 | `[P06, P02, P01]` | `[P02]`　**漏** |
| 門檻 5 | `[P02]` | `[]`　**漏** |
| 空來源 | `[]` | `[]` |

</div>
<div>

![w:640](diagrams/ai_boundary_claude.svg)

</div>
</div>

漏掉的**全部**是「剛好等於門檻」的申請：`>` 不包含等於。

<!--
講者備註：codex 教師筆記：AiCandidate 原始輸出為 候選 3 頁=[P02]、候選 5 頁=[]、候選 空來源=[]。空資料案例本來就會通過，適合讓學生解釋「單一通過案例能證明的範圍」。
-->

---

<!-- _class: by-claude small -->

## A4｜最小修正、同案例重測

1. 在 `ai-check/` 的**副本**裡，只改造成差異的那一個比較運算子。
2. 重新編譯，用**同樣三個案例**重跑。
3. 修正後應得：

```text
候選 3 頁=[P06, P02, P01]
候選 5 頁=[P02]
候選 空來源=[]
```

4. 在 `AI_USAGE.md` 記下：錯誤行、證據（實際輸出）、採納／修改的理由、修正後結果。

> **反思**：如果測試資料每一筆都**大於**門檻（例如只有 4、5 頁），你能發現這個錯誤嗎？哪一條需求還沒被驗證？

<!--
講者備註：答案：不能；需求 2「剛好相等也要收」沒有被驗證。相等案例就是能抓出 > 與 >= 差異的最小反例。修正後輸出依 codex 驗證紀錄（隔離副本只改一個運算子）。第 14 週會把這些案例寫成 JUnit 測試，模擬候選的 > 可以當「第一次失敗的測試」。
-->

---

<!-- _class: by-claude small -->

## 作業｜同一條篩選規則，這次加總頁數

新增方法（保留課堂的 ID 報表）：

```java
public static long totalApprovedPagesAtLeast(List<PrintRequest> requests, int minPages)
```

| 管線目標 | 篩選 | 轉換 | 終端操作 |
|---|---|---|---|
| ID 清單（課堂） | 已受理且 ≥ 門檻 | `map` → `String` | `collect(...)` |
| 頁數總和（作業） | **同上** | `mapToLong` → `long` | `sum()` |

- `mapToLong` 也是「每一筆換成新值」，但換成數字，之後可以直接 `sum()`。
- 先回去看 `StreamPipelineDemo` 的第二條管線（總頁數 12）。
- 空清單或沒有符合項目時，`sum()` 回傳 **0**。

<!--
講者備註：assignment.md 預估 20～30 分鐘。只示範 StreamPipelineDemo 的 pages.stream().mapToLong(value -> value).sum()；報表版的篩選、取值由學生自己寫。mapToLong 產生 LongStream，sum() 回傳 long。
-->

---

<!-- _class: by-claude small -->

## 作業｜案例、選做與驗收

<div class="cols">
<div>

| 案例 | 預期 ID | 預期頁數 |
|---|---|---:|
| 固定六筆，門檻 3 | `[P06, P02, P01]` | 11 |
| 固定六筆，門檻 5 | `[P02]` | 5 |
| 空清單，門檻 3 | `[]` | 0 |
| **自選**至少兩筆 | 先寫預期 | 先手算 |

自選資料**至少一筆達門檻但未受理**，並寫出排除原因。

**選做**：用迴圈算同一個自選案例的總頁數，比較兩種版本可以在哪裡設中斷點、檢查單筆。

</div>
<div>

| 面向 | 比例 |
|---|---:|
| Lambda 與階段說明 | 20% |
| 報表正確性（迴圈＝Stream、順序、門檻、空資料） | 35% |
| AI 審查與重測 | 25% |
| 加總與保存 | 20% |

繳交：`src/PrintRequest.java`、`src/PrintReport.java`、`LAB_REPORT.md`、`AI_USAGE.md`。

</div>
</div>

<!--
講者備註：門檻 3：3＋5＋3＝11；門檻 5：5；空來源 0。四組預期、實測與差異修正附在 LAB_REPORT.md。在課堂成果的 commit 之後再提交作業變更。
-->

---

<!-- _class: by-claude small -->

## 把案例交給第 14 週

| 測試需要 | 本週已經有的證據 |
|---|---|
| **輸入** | 固定六筆＋門檻 3、5；空清單；自選資料 |
| **預期** | 你手算的完整 ID 清單或總頁數 |
| **實際** | `idsByLoop`、`idsByStream`、`totalApprovedPagesAtLeast` 的回傳值 |

- 本週用 `main` 印出、用眼睛比對；下週用 **JUnit** 讓電腦比對「預期 vs 實際」。
- 方法**只收資料、回傳結果**、不自己印東西 → 下週可以直接拿來測。
- 下週會從三種案例開始：**剛好等於門檻**、**達門檻但未受理**、**空清單**。

<!--
講者備註：codex handoff：第 14 週先從一組已受理且等於門檻的資料建立「輸入、期望、實際」對照，再加入已退件但達門檻及空清單；模擬候選的嚴格大於可以做初次失敗測試。今日不設定 JUnit。
-->

---

<!-- _class: by-claude small -->

## 最後 15 分鐘｜保存與取回

1. GitHub Desktop 檢查 **Changes**：只勾 `src/` 的兩個 Java 檔、`LAB_REPORT.md`、`AI_USAGE.md`。
2. **排除** `out-*/`、`.class`、`ai-check/`（AI 錯誤副本留在本機）。
3. Commit → **Push origin** → 到 GitHub 網頁核對檔案與 commit。
4. 在另一個本機位置取回 repo，重新編譯執行：

```powershell
javac -encoding UTF-8 -d out-report src/PrintRequest.java src/PrintReport.java
java -cp out-report PrintReport
```

**這次的結果裡，哪一筆最能證明你檢查過門檻邊界？**

<!--
講者備註：講義「保存成果」。學生多時先安排同儕核對，再由教師看遠端證據。最後一題的答案：P06 或 P01（門檻 3），或 P02（門檻 5）——剛好等於門檻的那幾筆。
-->

---

<!-- _class: by-claude small -->

<div class="ex"><span class="dg">diagrams/evolution_w13_claude.svg</span></div>

## 演進一覽：第 12 週 → 第 13 週（UML）

![h:560](diagrams/evolution_w13_claude.svg)

<!--
講者備註：灰色虛線是「觀念的延續」，不是程式的相依。第 13 週沒有使用第 12 週的任何類別；PrintRequest 是新寫的資料類別。下一步第 14 週：PrintReport 的三個方法 → JUnit 測試。
-->

---

<!-- _class: by-claude small -->

## 演進一覽：第 12 週 → 第 13 週（對照表）

| 面向 | 第 12 週 | 第 13 週 |
|---|---|---|
| 交出一段工作 | `PrintTask implements Runnable`（具名類別） | `() -> ...`（Lambda，只交內容） |
| 資料 | `PrintQuota`：額度會被 `reserve` 改動 | `PrintRequest`：`final` 欄位，只讀不改 |
| 逐筆處理 | `for` 迴圈逐筆 `reserve` | `for` 迴圈 **或** `filter → map → collect` |
| 用到的 JDK 介面 | `Runnable`（`run`） | 再加 `Predicate`（`test`）、`Function`（`apply`）、`Stream` |
| 失敗怎麼表示 | `throw`／`catch` | 不需要：資料已審核完，報表只篩選 |
| 驗證方式 | 逐筆追蹤額度、AI「先扣再檢查」反例 | 完整清單比對、AI「`>` 漏等於」反例 |
| 下一步 | → 第 13 週：Lambda 取代具名小類別 | → 第 14 週：用 JUnit 自動比對預期與實際 |

<!--
講者備註：第 12、13 週程式沒有互相使用；延續的是情境、Runnable 介面和「先寫預期、再用反例檢查 AI」的驗證習慣。
-->

---

<!-- _class: by-claude small -->

## 本週小結

<div class="cols">
<div class="box blue">

**Lambda**

- `參數 -> 內容`，形狀由**功能介面**決定
- `Runnable`：`() -> ...`，用 `run()` 呼叫
- `Predicate<T>`：收一筆回 `boolean`，用 `test()`
- `Function<T, R>`：收一筆回 `R`，用 `apply()`
- **建立不執行**，被呼叫才執行

</div>
<div class="box green">

**Stream**

- `來源.stream() → filter → map → collect`
- `filter` 減少筆數、不改型別；`map` 改型別
- 先篩選、再轉換
- 不改來源；每次查詢重新 `.stream()`
- 用「**剛好等於門檻**」的案例驗證 `>=`

</div>
</div>

<!--
講者備註：可用這頁做最後口頭複習，請學生各舉一個本週的例子。
-->

---

<!-- _class: lead by-claude -->

<div class="ex"><span class="tc">teacher/</span></div>

# 附錄｜教師用

## `teacher/` 完整答案、作業參考、常見錯誤

<!--
講者備註：以下各頁含完整答案，上課時不要播放給學生。teacher 與 starter 有同名類別，另開資料夾編譯。
-->

---

<!-- _class: by-claude small -->

<div class="ex"><span class="tc">teacher/PrintReport.java</span></div>

## A1～A3 參考答案

<div class="cols">
<div>

```java
static Predicate<PrintRequest> reviewRule() {
    // BEGIN A1
    return request -> request.isApproved()
            && request.getPages() >= 3;
    // END A1
}

public static List<String> idsByLoop(
        List<PrintRequest> requests, int minPages) {
    // BEGIN A2
    List<String> ids = new ArrayList<>();
    for (PrintRequest request : requests) {
        if (request.isApproved()
                && request.getPages() >= minPages) {
            ids.add(request.getId());
        }
    }
    return ids;
    // END A2
}
```

</div>
<div>

```java
public static List<String> idsByStream(
        List<PrintRequest> requests, int minPages) {
    // BEGIN A3
    return requests.stream()
            .filter(request -> request.isApproved()
                    && request.getPages() >= minPages)
            .map(request -> request.getId())
            .collect(Collectors.toList());
    // END A3
}
```

- A1 的門檻固定為 3（講義要求）；A2、A3 用參數 `minPages`。
- A2 與 A3 的條件**完全相同**。
- `Collectors.toList()` 依來源順序收集；教材不依賴回傳清單是否可修改。

</div>
</div>

<!--
講者備註：與 teacher/PrintReport.java 的 BEGIN/END 區塊內容相同（排版為投影片換行）。codex verify.py 會把這三段依序填入 starter 驗證每一步都能編譯執行。
-->

---

<!-- _class: by-claude small -->

<div class="ex"><span class="tc">teacher/PrintReport.java</span></div>

## 作業參考解與教師版完整輸出

<div class="cols">
<div>

```java
public static long totalApprovedPagesAtLeast(
        List<PrintRequest> requests, int minPages) {
    return requests.stream()
            .filter(request -> request.isApproved()
                    && request.getPages() >= minPages)
            .mapToLong(request -> request.getPages())
            .sum();
}
```

可請學生把自選的退件資料設成 5 頁，確認它**沒有**貢獻頁數。

</div>
<div>

教師版 `main` 的 9 行輸出（JDK 22 實測）：

```text
A1 P06=true
A1 P03=false
迴圈 3 頁=[P06, P02, P01]
Stream 3 頁=[P06, P02, P01]
Stream 5 頁=[P02]
Stream 空來源=[]
總頁數 3 頁=11
總頁數 5 頁=5
總頁數 空來源=0
```

</div>
</div>

<!--
講者備註：編譯：javac -encoding UTF-8 -Xlint:all -d out-teacher teacher/PrintRequest.java teacher/PrintReport.java，執行：java -cp out-teacher PrintReport。-Xlint:all 無警告。
-->

---

<!-- _class: by-claude small -->

## 常見現象與診斷（codex 教師筆記＋claude 補充）

| 常見現象 | 診斷 |
|---|---|
| P03 出現在輸出 | 有無考慮 `isApproved()`，兩條件是否用 `&&` |
| P06 或 P01 消失 | 比較 `>=` 與 `>` |
| `map` 後呼叫 `getPages()` 編譯失敗 | 元素已是 `String`；把篩選放在轉換前 |
| 回傳型別不合 | 有沒有 `collect` 成清單，而非直接回傳 `Stream<String>` |
| 清單順序對不上 | 檢查排序、改寫來源或使用 `Set` 的位置 |
| 第二次查詢失敗（`IllegalStateException`） | 是否重用已完成終端操作的 Stream |
| 區塊 Lambda `not a statement` | 大括號內要寫 `return ...;` |
| `effectively final` 編譯錯誤 | Lambda 讀的區域變數被重新賦值 |
| 門檻改了結果卻不變 | 條件寫死 `3`，沒用 `minPages` |
| 仍印起始提示 | `main` 的呼叫是否已啟用；A3 完成後才移除提示 |

<!--
講者備註：前六列與最後一列出自 codex teacher_notes.md；第七～九列為 claude 依 JDK 22 隔離實驗補充。
-->

---

<!-- _class: by-claude small -->

## 教師工具、驗證與來源

- **codex 驗證工具**：在 `week13/codex版本` 執行 `python -X utf8 tools/verify.py`；2026-12-09 以 OpenJDK 22（build 22+36-2370）重跑，輸出「Java 範例、A1～A3 完成路徑、教師案例、作業與 AI 重測通過。文件檢查通過。投影片 21 頁。」
- **claude 本次另行實測**（JDK 22，乾淨暫存目錄，examples／starter／teacher／ai 分開編譯）：所有輸出與本投影片一致；「選讀延遲執行」「Stream 重用」「三個編譯錯誤」「區塊 Lambda」為教師隔離實驗，不在 codex 檔案中。
- **2026-12-09 依教師要求修改 codex 教材**：`RunnableDemo` 兩個工作各印自己的名稱；新增 `PredicateFunctionDemo`；`StreamPipelineDemo` 資料改為 `5、1、4、2` 並用 `minPages` 變數；AI 紀錄範本的虛構示範改成另一種錯誤（漏查受理）與門檻 2、4，不再預告 A4 答案。講義、教師筆記、README、`verify.py`、codex 投影片同步，`verify.py` 全部通過。
- **尚未驗證**：學生試教、VS Code／IntelliJ GUI、真實 GitHub 操作、真實 AI 對話。
- **教科書**：Deitel《Java How to Program, Early Objects》11e 第 17 章 §17.2～17.5、§17.8～17.9、§17.12；方法參考 §17.6 延伸。
- **官方文件**：[Predicate](https://docs.oracle.com/javase/8/docs/api/java/util/function/Predicate.html)、[Function](https://docs.oracle.com/javase/8/docs/api/java/util/function/Function.html)、[Stream](https://docs.oracle.com/javase/8/docs/api/java/util/stream/Stream.html)、[Collectors.toList](https://docs.oracle.com/javase/8/docs/api/java/util/stream/Collectors.html#toList--)、[LongStream.sum](https://docs.oracle.com/javase/8/docs/api/java/util/stream/LongStream.html#sum--)

<!--
講者備註：教科書章節與官方連結沿用 codex 教材生成規劃的查核結果。本份投影片與 7 張 diagrams/*_claude 圖由 Claude 製作；codex 的 week13_slides_codex.md／.html 未修改。
-->
