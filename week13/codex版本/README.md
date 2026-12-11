# 第 13 週｜Lambda 運算式與 Stream API（Codex 版本）

從校園列印申請整理報表：三頁以上的申請要排入人工裝訂，承辦人想先拿到「已受理且至少三頁」的名單。先用 `Runnable` 認識 Lambda，再把迴圈裡的判斷與轉換寫成 Stream 管線。最後用邊界案例檢查模擬 AI 建議。三節各 50 分鐘，休息另計。

先備為方法、類別、介面、`List<T>`、增強型 `for` 和布林條件。第 12 週的 `Runnable` 有獨立重建的示範，各活動自帶資料。第 13 週只處理已有結果的申請清單，案例規則見[學生講義](student_lab.md)。

| 使用時機 | 檔案 |
|---|---|
| 上課 | [投影片 HTML](week13_slides_codex.html)、[Marp 原稿](week13_slides_codex.md)、[學生講義](student_lab.md) |
| 短示範 | [RunnableDemo.java](examples/RunnableDemo.java)、[PredicateFunctionDemo.java](examples/PredicateFunctionDemo.java)、[StreamPipelineDemo.java](examples/StreamPipelineDemo.java) |
| A1～A3 | [PrintRequest.java](starter/PrintRequest.java)、[PrintReport.java](starter/PrintReport.java) |
| A4 與作業 | [模擬 AI 候選程式](ai/AiCandidate.java)、[AI 紀錄範本](AI_USAGE_template.md)、[作業說明](assignment.md) |
| 教師備課 | [教師筆記](teacher_notes.md)、[報表解答](teacher/PrintReport.java)、[資料類別](teacher/PrintRequest.java)、[教師驗證工具](tools/README.md) |
| 交接 | [教材規劃](week13_教材生成規劃.md)、[第 14 週交接](handoff.md)、[驗證紀錄](verification.md) |

## 開始操作

以 VS Code 開啟既有 `115_1_Java` repo 的當日資料夾。每項活動最多兩個 Java 檔。使用 IntelliJ IDEA 的同學可沿用已設好的 JDK 與同一組檔案，選擇相對應的 `main` 執行。一套 IDE 即可完成。

```text
115_1_Java/YYYY_MM_DD/
  LAB_REPORT.md    由學生講義另存
  AI_USAGE.md      由 AI 紀錄範本另存
  java-13/
    src/          starter 的 PrintRequest.java、PrintReport.java
    examples/     教師示範用的三個檔案；PredicateFunctionDemo 要搭配 src/PrintRequest.java 編譯
    ai-check/     A4 才建立，放 AiCandidate.java 與 PrintRequest.java 的副本
```

日期改成實際上課日。下載 teacher 解答時另開工作資料夾，避免將同名類別混入自己的 `src/`。本週 API 自 Java 8 提供，以自己的 JDK 編譯執行。記下 `java -version` 與 `javac -version`。

以下命令從學生的 `java-13/` 執行。每次確認編譯成功再跑下一行；編譯失敗時先修正再重新編譯，避免執行舊的輸出檔。

```powershell
javac -encoding UTF-8 -d out-examples examples/RunnableDemo.java examples/StreamPipelineDemo.java
java -cp out-examples RunnableDemo
javac -encoding UTF-8 -d out-examples examples/PredicateFunctionDemo.java src/PrintRequest.java
java -cp out-examples PredicateFunctionDemo
java -cp out-examples StreamPipelineDemo

javac -encoding UTF-8 -d out-report src/PrintRequest.java src/PrintReport.java
java -cp out-report PrintReport
```

起始報表會提示完成 A1～A3 後啟用輸出。各題先修改對應方法，再取消 `main` 中該題呼叫的註解。[學生講義](student_lab.md)包含 A4 指令及[保存流程](student_lab.md#保存成果)。
