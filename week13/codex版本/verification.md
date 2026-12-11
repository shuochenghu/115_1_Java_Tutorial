# 第 13 週驗證紀錄（Codex 版本）

日期 2026/12/09。以下對應正式教材檔案。三節課的時間是備課估計。

## Java 編譯與輸出

在 Windows 使用 OpenJDK `22+36-2370`、`javac 22`、Python 3.14.0。在 `week13/codex版本` 執行：

```powershell
python -X utf8 tools/verify.py
```

範例、起始碼、各階段完成版、教師版、AI 原版與修正版皆以新的輸出目錄分開編譯。編譯使用 `-encoding UTF-8 -Xlint:all`，未限制 `--release`，結果無警告。執行時指定 UTF-8 擷取輸出，以下均逐行比對。

| 範圍 | 結果 |
|---|---|
| 兩個獨立示範 | 具名工作和 Lambda 依序印出兩次。短管線保留四頁與五頁，原清單總頁數 12 |
| 起始碼與 A1～A3 | 起始提示正常。依講義順序填入三段解答並啟用呼叫，每一步都可編譯執行。A3 結果與教師版課堂輸出相同 |
| 教師版與完成 starter 的作業版 | 固定六筆的門檻 1、3、5，空來源、只有退件、全部低於門檻、重複查詢與來源保存皆符合預期。另檢查同一 ID 的兩筆資料都保留。逐組檢查兩種 ID 清單及總頁數 |
| 模擬 AI | 候選門檻 3 為 `[P02]`、門檻 5 為 `[]`，空來源為 `[]`。實際在隔離副本僅改一個比較運算子後，同三組分別為 `[P06, P02, P01]`、`[P02]`、`[]` |

## 文件與投影片

- 檢查 Markdown 本機連結和標題定位、程式碼區塊、UTF-8、行尾與 Java 類別名稱。教材題號 A1～A4、輸出與作業方法已核對。
- 使用 Marp CLI 4.5.1／Marp Core 4.4.0 匯出 16:9 互動 HTML。原稿、HTML 均為 21 頁，各頁有講者備註。
- 用 Chrome 158 的獨立瀏覽器設定檔開啟 `--template bare` 檢查版，21 頁版面邊界與程式碼溢出檢查無異常。目視巡查全部縮圖，放大檢查第 9 頁的資料表、第 12 頁的完整管線與第 17 頁的 AI 反例。
- 在 Chrome 開啟正式互動 HTML，確認 21 頁與 21 份講者備註，使用鍵盤從第 1 頁移到第 2 頁，再跳到第 21 頁，未出現頁面執行錯誤。

## 待實際授課核對

學生試教、VS Code／IntelliJ GUI、學生的真實 GitHub 操作及真實 AI 對話尚未執行。第 14 週交接與方法契約見 [handoff](handoff.md)。

## claude 修改與重測（2026-12-09）

教師要求套用 claude 檢視建議後，由 Anthropic Claude（Claude Code）修改並重測。上方「兩個獨立示範」一列是修改前的 codex 結果，已由本節取代。

- `RunnableDemo` 兩個工作各印自己的名稱，輸出為「已準備兩個工作」「具名類別：準備報表」「Lambda：準備報表」「示範結束」。
- 新增 `examples/PredicateFunctionDemo.java`，與 `starter/PrintRequest.java` 一起編譯，輸出「已建立兩個 Lambda」「P04 已受理=true」「P03 已受理=false」「P03 頁數=5」。
- `StreamPipelineDemo` 資料改為 `5、1、4、2`、門檻放在變數 `minPages`，輸出 `標籤=[5 頁, 4 頁]`、`原清單總頁數=12`。
- `AI_USAGE_template.md` 的虛構示範改為「漏查受理狀態」與門檻 2、4，不再寫出 A4 的 `>` 反例；示範中的清單已用教師解答與只看頁數的副本實際執行核對。
- 8 個 Java 檔補上「類別／意義／作用」檔頭與成員說明，只改註解。
- `tools/verify.py` 同步新的預期輸出與編譯檔案。在 OpenJDK 22（build 22+36-2370）執行 `python -X utf8 tools/verify.py`，Java 與文件檢查全部通過；examples 另以 `javac --release 8` 編譯成功。
- `week13_slides_codex.md` 第 4、5、6、11、12 頁同步，HTML 以 Marp CLI 4.5.1（Marp Core 4.4.0）重新匯出，仍為 21 頁；第 4～13 頁已轉 PNG 目視檢查。
