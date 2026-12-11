# 第 13 週實作講義｜校園列印申請報表

姓名＿＿＿＿　日期＿＿＿＿　JDK／javac 版本＿＿＿＿

先從[教材首頁](README.md)準備檔案與編譯命令。每題先填預測，再執行並寫下實際結果。最後將本講義另存為 `LAB_REPORT.md`。

## A1｜從 Runnable 到判斷函式（第 1 節）

1. 開啟 `examples/RunnableDemo.java`。先預測「已準備兩個工作」「具名類別：準備報表」「Lambda：準備報表」「示範結束」的先後，再執行。指出具名類別與 Lambda 分別在哪一行被建立、哪一行被呼叫。
2. 開啟 `examples/PredicateFunctionDemo.java`，依[教材首頁](README.md)的命令與 `src/PrintRequest.java` 一起編譯。它用 `Predicate<PrintRequest>` 判斷一筆申請是否已受理（回傳布林值），用 `Function<PrintRequest, Integer>` 取出一筆申請的頁數（回傳整數）。先預測四行輸出再執行。兩者各用什麼方法呼叫？參數 `request` 的值從哪裡來？
3. 開啟 `src/PrintReport.java`。在 `reviewRule()` 的 A1 區塊，用 Lambda 回傳一個「已受理且至少三頁」的判斷，取代暫用的 `throw`。取消 `main` 的三行 A1 程式註解，重新編譯執行。

| 問題 | 預測／理由 | 本人執行或觀察 |
|---|---|---|
| 宣告工作後，哪一行最先印出？ | ＿＿ | ＿＿ |
| 呼叫哪個方法才執行工作？ | ＿＿ | ＿＿ |
| 已受理且剛好三頁的 P06，`test` 回傳什麼？ | ＿＿ | ＿＿ |
| 五頁但未受理的 P03，`test` 回傳什麼？ | ＿＿ | ＿＿ |
| `PredicateFunctionDemo` 中，P03 的 `isApproved.test(p03)` 回傳什麼？ | ＿＿ | ＿＿ |
| `Function` 以何方法取回結果？ | ＿＿ | ＿＿ |

## A2｜先用迴圈產生可核對的結果（第 2 節）

情境：三頁以上的申請要排入人工裝訂，承辦人想先拿到名單；剛好達到門檻的申請也要排入。

來源是有順序的 `List<PrintRequest>`。每筆已完成審核，頁數 1～5。來源清單、元素與 ID 皆非 `null`，允許空清單。門檻 `minPages` 取 1～5。只保留**已受理且頁數至少為門檻**的申請，依來源順序回傳每筆符合的 ID。原清單及物件需保持原樣；沒有符合的申請時回傳空清單。

| 順序 | ID | 頁數 | 已受理 | 門檻 3 時是否收入／理由 |
|---:|---|---:|---|---|
| 1 | P04 | 2 | 是 | ＿＿ |
| 2 | P06 | 3 | 是 | ＿＿ |
| 3 | P03 | 5 | 否 | ＿＿ |
| 4 | P02 | 5 | 是 | ＿＿ |
| 5 | P05 | 1 | 是 | ＿＿ |
| 6 | P01 | 3 | 是 | ＿＿ |

在 `idsByLoop` 的 A2 區塊建立自己的結果清單，用增強型 `for` 把符合規則的 ID 加入，再回傳清單。移除暫用的 `throw`，取消 `main` 的 A2 輸出註解，重新編譯。

- 先寫下門檻 3 的完整預測 ID 清單＿＿＿＿。
- 執行後寫下完整結果＿＿＿＿。若不同，說明第一個差異與修改＿＿＿＿。

## A3｜把篩選與轉換寫成 Stream（第 2 節）

先跑 `examples/StreamPipelineDemo.java` 的教師示範。它用頁數清單 `5、1、4、2` 演示篩選、文字標籤與總頁數，門檻寫在變數 `minPages`。執行前先預測標籤清單的順序。報表的來源元素則是 `PrintRequest`。

回到 `PrintReport.java`，在 `idsByStream` 的 A3 區塊自行寫出以下各階段的內容。來源從 `requests.stream()` 取得；`filter` 要提供布林判斷，`map` 要指定留下的單筆值，最後用 `collect(Collectors.toList())` 取得清單。從方法回傳結果。完成後取消 `main` 的三行 A3 輸出註解，移除最下方的起始提示，重新編譯。

| 階段 | 我提供什麼／結果型別 |
|---|---|
| `filter` | 判斷條件＿＿；留下的元素型別＿＿ |
| `map` | 轉換結果＿＿；轉換後的元素型別＿＿ |
| `collect` | 取得的清單型別＿＿ |

| 驗證 | 預測清單（完整順序） | 本人輸出 |
|---|---|---|
| 固定六筆，門檻 3 | ＿＿ | ＿＿ |
| 固定六筆，門檻 5 | ＿＿ | ＿＿ |
| 空清單，門檻 3 | ＿＿ | ＿＿ |

比較門檻 3 的迴圈與 Stream 輸出，逐筆核對編號與順序。若兩個版本都與預測不同，回到 A2 的規則重新算一次。最後說明為什麼應為每次查詢從來源建立新 Stream＿＿＿＿。

## A4｜審查 AI 建議的門檻條件（第 3 節）

保留自己的 A1～A3 初版，例如先做一次本機 commit。先把「受理狀態、門檻含等於、原順序、空清單」四條需求寫入 [AI 紀錄](AI_USAGE_template.md)。再取用教師給的 `AiCandidate.java`。它是模擬 AI 建議，用來練習檢查邊界。

將 `ai/AiCandidate.java` 與 `src/PrintRequest.java` 的副本放進 `java-13/ai-check/`。在 `java-13/` 執行：

```powershell
javac -encoding UTF-8 -d out-ai ai-check/PrintRequest.java ai-check/AiCandidate.java
java -cp out-ai AiCandidate
```

| 案例 | 我的預期 | 候選實際結果 | 修改後結果 |
|---|---|---|---|
| 固定六筆，門檻 3 | ＿＿ | ＿＿ | ＿＿ |
| 固定六筆，門檻 5 | ＿＿ | ＿＿ | ＿＿ |
| 空清單，門檻 3 | ＿＿ | ＿＿ | ＿＿ |

圈出候選漏掉的資料。找出造成差異的判斷，在獨立副本做最小修正，重新編譯並用同三個案例重測。把錯誤行、證據、採納／修改理由和修後結果填入 `AI_USAGE.md`。反思＿＿＿＿（若只測大於門檻的資料，哪一項需求還沒有被驗證？）

## 保存成果

最後 15 分鐘，在 GitHub Desktop 檢查 Changes，確認提交兩份完成的 Java 原始檔、`LAB_REPORT.md` 與 `AI_USAGE.md`。排除 `out-*/`、`.class` 和 `ai-check/`。先 commit，按 Push origin 後從遠端核對檔案或 commit，再在另一個本機位置取回 repo，以[教材首頁](README.md)的報表指令重新編譯執行。

- commit 識別與遠端核對結果＿＿＿＿。
- 取回重編譯的結果＿＿＿＿。
- 想在第 14 週轉成測試的案例（輸入、門檻及預期結果）＿＿＿＿。
