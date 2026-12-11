# 設計計畫｜器材借用系統

| 元件 | 資料與責任 | 來自哪些規則 |
|---|---|---|
| `Equipment` | 抽象類別保存器材編號和名稱，`Laptop`、`Camera`、`Projector` 覆寫借期和費率 | R01、R03、R08 |
| `Borrower` | 介面定義編號、姓名與借用上限，`Student`、`Staff` 實作 | R02 |
| `Loan` | 保存器材、借用人、借出日與到期日，提供逾期天數、罰金與顯示內容 | R03、R04、R07 |
| `LoanDesk` | 管理器材清單和借用中清單，執行借出、歸還與查詢 | R01–R07 |
| `AcceptanceCheck` | 以獨立初始資料跑每條驗收條件 | AC-1.1 至 AC-4.1 |
| `DemoScenario` | 以同一套狀態執行完整主控台展示 | 見 [README 預期輸出](../../README.md#執行程式) |

## 一筆借用資料如何流動

1. 櫃台以 `Borrower`、器材編號和日期呼叫 `LoanDesk.borrow()`。
2. `LoanDesk` 依 R05 檢查。通過後將 `Equipment` 與 `Borrower` 交給 `Loan` 建立到期日，再將紀錄加入借用中清單。
3. `LoanDesk.returnEquipment()` 找出 `Loan`，取得逾期天數與費用，再移除借用紀錄。
4. `loanLines()` 或 `loanLines(Borrower)` 從借用中清單建立報表。傳入借用人時以編號篩選。

可借狀態與借用件數都由借用中清單推得。新增或移除一筆紀錄時，同時反映在器材可借狀態和借用名額。投影機只需要一個新的 `Equipment` 子類別，再由展示與驗收程式登記。
