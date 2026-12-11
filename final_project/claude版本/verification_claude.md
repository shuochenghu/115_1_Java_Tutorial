# 驗證紀錄｜期末專題 SDD 範例：器材借用系統

> 於 2026-12-09 實際執行。只列出本次確實做過的檢查。
> 本版為使用者要求的「全部重新生成」：重寫前的版本已另行備份，重寫後重新執行下列全部檢查。

## 環境

- `java -version`：openjdk version "22" 2024-03-19
- `javac -version`：javac 22
- Windows 11；Git Bash 執行指令。輸出用 `-Dstdout.encoding=UTF-8` 取得 UTF-8 文字；學生在 Windows 終端機執行不需要這個參數。

## 已完成

| 項目 | 方法 | 結果 |
|---|---|---|
| 編譯 | `javac -encoding UTF-8 -Xlint:all -d out src/*.java`（12 檔） | 成功，沒有警告 |
| 舊版相容 | `javac --release 11 -encoding UTF-8` | 成功 |
| 驗收 | `java -cp out AcceptanceCheck` | 17 條 PASS，`通過 17 / 17 條` |
| 展示劇本 | `java -cp out DemoScenario` | 與 `README_claude.md` 的預期輸出逐行相同，也與重寫前的輸出相同 |
| 模擬 AI 錯誤 1 | 在副本對調 `borrow` 的「已借出」與「上限」兩段檢查 | 只有 `FAIL AC-1.7`，16 / 17 |
| 模擬 AI 錯誤 2 | 在副本把 `Loan.daysLateOn` 改成 `returnDay - borrowDay` | `FAIL AC-2.1、2.2、2.3、4.2`，13 / 17（v1.0 時只有前三條，與 AI 使用紀錄、投影片一致） |
| 語法範圍 | 使用者要求「只能用到第 10 週」；搜尋程式中的 `null`、`toString`、`try`／`catch`、Lambda、Stream、JUnit | 都沒有出現。找不到器材用回傳 -1 的索引搜尋（第 4 週寫法），顯示文字用一般方法 `getLabel()` |
| 文件範圍 | 搜尋文件中的「第 11–18 週」、JUnit、Stream、Lambda、例外處理 | 都沒有出現；時程用檢核點 G1–G4 表示 |
| 類別圖 | PlantUML 1.2026.9（MIT jar，`-P layout=smetana`）產生 SVG，另輸出 PNG 目視檢查 | 文字清楚、沒有重疊；與程式的類別、方法一致（含 `getLabel()`） |
| 投影片 | `npx -y @marp-team/marp-cli@latest --no-stdin --html` 匯出 HTML；另以 `--images png` 輸出 33 頁 PNG 逐頁目視檢查 | 沒有文字溢出或與頁尾重疊 |

## 精簡版（同日追加）

| 項目 | 方法 | 結果 |
|---|---|---|
| 範例程式 | 精簡版沿用同一份 `src/`，未修改；重新編譯並執行 `AcceptanceCheck` | `通過 17 / 17 條` |
| 內容一致 | 核對 `spec_精簡版_claude.md` 的 AC 編號與訊息、說明與投影片中的 `ac14()` 程式碼、模擬錯誤的失敗結果 | 與 `src/` 和實測輸出一致 |
| 範圍 | 搜尋精簡版文件中的第 11–18 週、JUnit、Stream、Lambda、例外 | 沒有出現 |
| 投影片 | Marp 匯出 HTML，另輸出 15 頁 PNG 逐頁目視檢查 | 第 15 頁原本是深色背景，表格文字看不清，改為淺色版面後重新匯出；其餘頁面沒有溢出或重疊 |

## 未驗證

- 未在 IntelliJ IDEA GUI 實際開啟。
- 未在 GitHub 網頁上檢查 Markdown 與 SVG 的顯示。
- 投影片未在教室投影機上實際播放；類別圖頁字體偏小，詳細內容請對照 SVG 原圖。
- 未經學生試教；各段教學時間是估計值。
- `AI_USAGE_claude.md` 的 AI 對話為虛構示範，不是真實 AI 回覆。
