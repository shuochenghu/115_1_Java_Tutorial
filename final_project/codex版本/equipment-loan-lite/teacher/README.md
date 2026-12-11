# 教師參考｜借出器材精簡版

在 `equipment-loan-lite` 執行。參考解答與學生骨架各有一個 `LoanDesk`，講解時採用獨立的輸出路徑。

```powershell
javac -encoding UTF-8 -d out-teacher src/*.java teacher/*.java
java -cp out-teacher Main
```

| 案例 | 預期回傳值 | S01 件數 | 目標器材 |
|---|---|---|---|
| AC1 | `true` | 2 | S01 |
| AC2 | `false` | 2 | 可借 |
| AC3 | `false` | 0 | S02 |

可用一行模擬 AI 候選錯誤。將參考解答複製到 `ai-check/LoanDesk.java`，把 `countLoans(studentId) >= 2` 改為 `countLoans(studentId) > 2`。請學生先預測哪一條會失敗、主控台會顯示什麼，再編譯該副本及共用的 `src/`。這時 AC2 會錯誤接受第 3 件，件數變成 3、目標器材由 S01 借用。恢復 `>=` 並重跑同一批案例後，AC1、AC2、AC3 皆應通過。

本機驗證使用 OpenJDK 22 與 `javac 22`。學生骨架可編譯，AC1 如預期失敗，通過 2／3。參考解答通過 3／3。模擬副本只有 AC2 失敗，恢復比較條件後通過 3／3。課堂配時為估計。
