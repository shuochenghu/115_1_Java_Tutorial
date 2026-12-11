# 第 13 週交接｜從報表程式到 JUnit

第 13 週教材已安排具名 `Runnable` 與 Lambda、`Predicate.test`、以 `Function.apply` 認識轉換、迴圈與 Stream 比對，以及 AI 臨界值反例。到第 14 週時，可以用短題檢查學生是否能把「至少三頁」轉成含等於條件，並寫出順序敏感的預期清單。

## 重用的程式契約

- 教師版 [PrintReport.java](teacher/PrintReport.java) 提供 public static `idsByLoop`、`idsByStream` 和 `totalApprovedPagesAtLeast`。這三個方法只接收來源與門檻、回傳結果。資料由 [PrintRequest.java](teacher/PrintRequest.java) 表示，欄位建構後保持原值。測試可自行建立輸入。
- 門檻為 1～5，僅受理且頁數大於等於門檻者保留。ID 保留順序與每筆出現，空結果是空清單或總頁數 `0L`。重複查詢產生相同結果且來源保持原樣。
- 固定六筆門檻 3 期待 `[P06, P02, P01]`、11 頁，門檻 5 期待 `[P02]`、5 頁。只含 P03 的清單雖有五頁，P03 已退件，門檻 1 仍期待空清單及 0。完整案例見[教師驗證工具](tools/README.md)。

## 第 14 週入口

教師可重新提供上述兩個檔案。先從一組已受理且等於門檻的資料建立「輸入、期望、實際」對照，再加入一組已退件但達門檻及一組空清單。比較清單內容與順序，而後獨立檢查總頁數。模擬候選的嚴格大於可以做初次失敗測試，修正後再跑同一案例。

第 13 週學生用 main 和人工核對驗證，教師另用 CLI 檢查工具。JUnit 版本、專案設定與斷言語法由第 14 週教材決定。第 13 週實測範圍見[驗證紀錄](verification.md)。
