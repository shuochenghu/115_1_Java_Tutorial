# 第 13 週教師維護工具

在 `week13/codex版本` 執行。需要 Python 3.9 以上與已安裝的 JDK，使用 Python 標準函式庫。所有編譯輸出、完成路徑及 AI 變體建立於新暫存目錄，工具結束後清理。

```powershell
python -X utf8 tools/verify.py
```

工具逐行比對三個短例（`PredicateFunctionDemo` 搭配 `starter/PrintRequest.java` 編譯）與起始提示，自起始碼依序填入 A1、A2、A3 並驗證每一階段，再補上作業方法。分開編譯教師解答，給兩份完成版同一份案例檢查 `ReportChecks.java`。涵蓋固定資料門檻 1、3、5，空來源、只有退件、低於門檻、重複查詢、來源保持與重複 ID。AI 原檔和修正版各在獨立目錄驗證。文件另檢查本機連結、程式區塊、檔名及投影片原稿與 HTML 頁數。

手動執行教師解答時，編譯成功再跑下一行：

```powershell
javac -encoding UTF-8 -Xlint:all -d out-teacher teacher/PrintRequest.java teacher/PrintReport.java
java -cp out-teacher PrintReport
```

## 投影片

沿用第 12 週 Marp CLI 4.5.1。若 npm 離線查詢失效，使用 Node 執行已快取的 `marp-cli.js`。

```powershell
npx --offline @marp-team/marp-cli@4.5.1 week13_slides_codex.md -o week13_slides_codex.html
```

分享 [HTML](../week13_slides_codex.html) 即可播放。版面維護可另產 `--template bare` 供 Chrome 檢查，沿用[第 8 週的版面工具](../../../week08/codex版本/tools/check_slides.cjs)。保存實際截圖與版面檢查結果。
