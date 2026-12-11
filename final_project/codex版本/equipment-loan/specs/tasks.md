# 任務與驗收追溯｜器材借用系統

以下是四人組的分工示例。第一輪先做出一條成功借出的操作，次輪完成拒絕、歸還及查詢，再練需求變更。

| 任務 | 工作與實作位置 | 實作者／驗收者 | 依賴 | 驗收依據 |
|---|---|---|---|---|
| T1 | `Equipment`、`Laptop`、`Camera` | 甲／丙 | — | AC-1.1、AC-1.2、AC-2.2、AC-2.3 的借期或費率 |
| T2 | `Borrower`、`Student`、`Staff` | 乙／丁 | — | AC-1.4、AC-1.5 的兩種上限 |
| T3 | `Loan` 建立到期日、計算逾期與罰金 | 丙／甲 | T1、T2 | AC-1.1、AC-1.2、AC-2.1 至 AC-2.3 |
| T4 | `LoanDesk.borrow()`，先成功借出再加拒絕 | 甲／丁 | T1–T3 | AC-1.1 至 AC-1.7 |
| T5 | `LoanDesk.returnEquipment()` | 乙／丙 | T4 | AC-2.1 至 AC-2.4 |
| T6 | `LoanDesk.loanLines()` 兩個過載 | 丁／乙 | T4 | AC-3.1 至 AC-3.3 |
| T7 | `AcceptanceCheck` 與 `DemoScenario` | 全組交叉驗收 | T1–T6 的介面確定後可先寫案例 | v1.0 依 14 條 AC 和展示情境驗收 |
| T8 | v1.1 加入 `Projector`，更新展示與驗收 | 丙／甲 | T7 | AC-4.1 加上舊的 14 條 |

例如 T4 的檢查順序，有一條可直接追查的連線：**R05 → AC-1.7 → `LoanDesk.borrow()` → `AcceptanceCheck.checkRejectionPriority()`**。完成時留下可重跑的案例和 commit，例如 `T4 修正 AC-1.7 檢查順序`。
