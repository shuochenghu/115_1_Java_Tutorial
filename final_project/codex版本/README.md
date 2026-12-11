# 期末專題 SDD 範例｜器材借用系統（Codex 版本）

適合已上完第 10 週的學生。小組先寫規格，再用同一份規格完成物件導向設計、分工、AI 協作與驗收。第一版做器材借出、歸還、查詢，第二版示範接到「新增投影機」的需求後如何更新規格與程式。

只有一節課時，可使用 [50 分鐘精簡版](equipment-loan-lite/README.md)。學生完成一項借用功能、三個驗收案例與一筆 AI 協作紀錄。

| 想做的事 | 開啟的檔案 |
|---|---|
| 跟著做一次 SDD，練習把流程搬到自己組 | [學生實作講義](student_lab.md) |
| 投影講授與帶領討論 | [授課投影片 HTML](SDD專題製作_slides_codex.html) · [Marp 原稿](SDD專題製作_slides_codex.md) |
| 約定角色、技術範圍和工作方式 | [團隊約定](equipment-loan/specs/constitution.md) |
| 查看完整規則與 15 條驗收案例 | [需求與驗收規格](equipment-loan/specs/spec.md) |
| 看規格怎麼轉成類別與 Java 方法 | [設計計畫](equipment-loan/specs/plan.md) |
| 看任務依賴、組員分工與規格對照 | [任務表](equipment-loan/specs/tasks.md) |
| 把實際 AI 互動與重測結果記下來 | [AI 使用紀錄範例](equipment-loan/AI_USAGE.md) |
| 教師核對本次檢查範圍 | [驗證紀錄](verification.md) |

## 執行程式

在 `equipment-loan` 目錄開終端機。使用本機已安裝的 JDK。也可以在 IntelliJ IDEA 開啟 `equipment-loan`，將 `src` 標記為來源根目錄，再執行對應類別的 `main`。

```powershell
javac -encoding UTF-8 -d out src/*.java
java -cp out AcceptanceCheck
java -cp out DemoScenario
```

`AcceptanceCheck` 每條都建立自己的初始資料，最後應印 `通過 15 / 15 條驗收`。`DemoScenario` 則讓你觀察同一個系統的狀態如何一路改變。完整預期輸出如下。

```text
第 1 天，王小明：NB-01 借出成功，第 8 天到期
第 1 天，王小明：CAM-01 借出成功，第 4 天到期
第 2 天，王小明：王小明 已達借用上限 2 件
第 2 天，陳老師：NB-01 已借出
第 3 天，陳老師：PJ-01 借出成功，第 4 天到期
【全部借用中】
NB-01 筆電一｜王小明｜第 1 天借出｜第 8 天到期
CAM-01 相機一｜王小明｜第 1 天借出｜第 4 天到期
PJ-01 投影機一｜陳老師｜第 3 天借出｜第 4 天到期
【王小明的借用】
NB-01 筆電一｜王小明｜第 1 天借出｜第 8 天到期
CAM-01 相機一｜王小明｜第 1 天借出｜第 4 天到期
第 5 天：PJ-01 歸還成功，逾期 1 天，罰金 200 元
第 6 天：CAM-01 歸還成功，逾期 2 天，罰金 200 元
第 8 天：NB-01 歸還成功，逾期 0 天，罰金 0 元
【全部借用中】
目前沒有借用紀錄
```

## 課堂使用

可用兩節各 50 分鐘。第一節用 10 分鐘講情境、15 分鐘寫案例、15 分鐘交換驗收、10 分鐘說明類別責任。第二節用 15 分鐘操作模擬 AI 版、15 分鐘修正重測、5 分鐘示範投影機需求、15 分鐘保存並寫出自己組的第一項任務。第 14 週教過 JUnit 後，可以讓各組把既有案例改寫成單元測試。
