# 任務（tasks）｜器材借用系統 v1.1

> 各組請改成自己的檔名 `specs/tasks.md`。
> 任務是從 `plan.md` 切出來的**小工作**：一個任務最好一次上課就能完成，而且做完能用 AC 驗證。下表的組員是虛構示範。

## 1. 任務清單

依「被依賴的先做」排序：沒有 `Equipment` 就寫不出 `Loan`，沒有 `Loan` 就寫不出 `LoanSystem`。

| 任務 | 內容 | 對應 AC | 負責人 | 依賴 | 驗證方式 | 狀態 | commit |
|---|---|---|---|---|---|---|---|
| T1 | `Equipment` 抽象類別、`Laptop`、`Camera` | 1.1、1.2、2.2、2.3 的單價與借期 | 甲 | — | 小程式印出兩種器材的借期與罰金 | 完成 | `[manual] T1 器材類別階層` |
| T2 | `Borrower` 介面、`Student`、`Staff` | 1.4、1.5 的上限 | 乙 | — | 小程式印出兩種身分的上限 | 完成 | `[manual] T2 借用人介面` |
| T3 | `Loan`：到期日、逾期天數 | 1.1、1.2、2.1–2.3 | 丙 | T1、T2 | 第 1 天借筆電，第 8／10 天還的逾期天數為 0／2 | 完成 | `[manual] T3 Loan 到期日計算` |
| T4 | `LoanResult` | 全部 | 丙 | — | 能編譯 | 完成 | `[manual] T4 LoanResult` |
| T5 | `LoanSystem.borrow`，含 R5 檢查順序 | 1.1–1.7 | 甲 | T1–T4 | `AcceptanceCheck` AC-1.x 全部 PASS | 完成 | `[AI] T5 borrow`、`[fix] T5 AC-1.7 檢查順序` |
| T6 | `LoanSystem.returnEquipment` | 2.1–2.5 | 乙 | T5 | AC-2.x 全部 PASS | 完成 | `[AI] T6 歸還與罰金`、`[fix] T6 AC-2.1 到期日當天` |
| T7 | `loanLines`、`printLoans` 過載 | 3.1–3.3 | 丁 | T5 | AC-3.x 全部 PASS | 完成 | `[manual] T7 查詢過載` |
| T8 | `AcceptanceCheck` 全部 AC | 全部 | 丁 | — | 每條 AC 都有一個檢查方法 | 完成 | `[manual] T8 驗收檢查` |
| T9 | `DemoScenario` 展示劇本 | 展示情境 | 全組 | T5–T7 | 輸出與 README 的預期輸出相同 | 完成 | `[manual] T9 展示情境` |
| T10 | **v1.1** `Projector` 子類別與 AC-4.x 檢查 | 4.1、4.2 | 丙 | T1、T8 | AC-4.x PASS，其他 AC 仍 PASS | 完成 | `[doc] spec v1.1`、`[manual] T10 投影機` |

說明：

- T8 由不寫 `LoanSystem` 的人負責，**寫檢查的人和寫程式的人分開**，比較容易抓到誤解規格的地方。
- T8 可以和 T1–T4 同時進行，因為 AC 在規格凍結時就已經確定。

## 2. AC 追溯表（驗收時填）

| AC | 實作位置 | 檢查方法 | 結果（G3 驗收） |
|---|---|---|---|
| AC-1.1 | `LoanSystem.borrow`、`Loan` 建構子、`Laptop.getLoanDays` | `AcceptanceCheck.ac11` | PASS |
| AC-1.2 | `Camera.getLoanDays` | `ac12` | PASS |
| AC-1.3 | `LoanSystem.borrow` 第 2 項檢查、`Equipment.isAvailable` | `ac13` | PASS |
| AC-1.4 | `LoanSystem.borrow` 第 3 項檢查、`Student.getMaxItems` | `ac14` | PASS |
| AC-1.5 | `Staff.getMaxItems` | `ac15` | PASS |
| AC-1.6 | `LoanSystem.borrow` 第 1 項檢查、`indexOfEquipment` | `ac16` | PASS |
| AC-1.7 | `LoanSystem.borrow` 的檢查順序 | `ac17` | PASS |
| AC-2.1 | `Loan.daysLateOn`、`Equipment.markReturned` | `ac21` | PASS |
| AC-2.2 | `Equipment.calculateLateFee`、`Laptop.getLateFeePerDay` | `ac22` | PASS |
| AC-2.3 | `Camera.getLateFeePerDay` | `ac23` | PASS |
| AC-2.4 | `LoanSystem.returnEquipment` 最後一段 | `ac24` | PASS |
| AC-2.5 | `LoanSystem.returnEquipment` 的 `hasEquipment` 檢查 | `ac25` | PASS |
| AC-3.1 | `loanLines()`、`formatLoan` | `ac31` | PASS |
| AC-3.2 | `loanLines(Borrower)` | `ac32` | PASS |
| AC-3.3 | `printLines` 空清單分支 | `ac33` | PASS |
| AC-4.1 | `Projector.getLoanDays` | `ac41` | PASS |
| AC-4.2 | `Projector.getLateFeePerDay` | `ac42` | PASS |

AC-3.3 的檢查只確認清單是空的；「目前沒有借用紀錄」這行文字由 `DemoScenario` 的最後兩段輸出人工核對。
