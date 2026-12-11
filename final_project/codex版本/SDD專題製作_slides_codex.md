---
marp: true
theme: default
size: 16:9
paginate: true
lang: zh-TW
title: 期末專題｜器材借用系統
footer: '物件導向程式設計與 AI 協作｜期末專題'
style: |
  section { font-family: "Microsoft JhengHei", "Noto Sans TC", sans-serif; font-size: 27px; line-height: 1.4; color: #18283c; background: #f6f8fa; padding: 46px 70px 60px; }
  section h1 { color: #10364b; font-size: 51px; line-height: 1.14; }
  section h2 { color: #10364b; font-size: 38px; line-height: 1.2; margin-bottom: 20px; }
  section strong { color: #075b5b; }
  section pre { font-size: 21px; line-height: 1.33; background: #e8f0f4; }
  section table { font-size: 23px; width: 100%; }
  section th { background: #dce9ed; }
  section td, section th { padding: 8px 13px; }
  section blockquote { background: #e5efee; margin-left: 0; padding: 10px 25px; border-left: 5px solid #166d6b; color: #18283c; font-size: 26px; }
  section footer, section::after { color: #496073; font-size: 17px; }
  section.lead { background: #10334a; color: #edf7f7; border-left: 12px solid #38ad9e; }
  section.lead h1 { color: #ffffff; }
  section.lead strong, section.lead footer, section.lead::after { color: #81dccf; }
  section.lab { background: #eef6f3; border-top: 9px solid #248273; }
---

<!-- _class: lead -->
# 用 SDD 做器材借用系統

從系辦的一句需求，到小組可以實作、驗收與展示的 Java 專題。

**規格 → 設計 → 分工 → 實作 → 驗收 → 改版**

<!-- 發學生講義。請學生想一個曾經借用過的物品。 -->

---
## 先聽系辦怎麼說

> 老師和學生都能借器材。我想知道器材在誰手上、何時要還。

- 學生最多借幾件？老師呢？
- 筆電和相機要在幾天內歸還？
- 尚未到期與到期當天歸還，有什麼差別？

**活動｜用 2 分鐘列出 AI 可能會自行替你決定的一條規則。**

<!-- 可從「第 1 天借 7 天」追問第 7 天或第 8 天到期，由規格決定。 -->

---
## 第一版做到哪裡

| 功能 | 櫃台要看見的結果 |
|---|---|
| 借出 | 到期日，或明確的拒絕原因 |
| 歸還 | 逾期天數、罰金，器材可再次借用 |
| 查詢 | 列出全部或指定借用人的借用中紀錄 |

第一版用 Java 主控台與固定資料。借期用「第 N 天」推算。

<!-- 工具操作依 README。提醒資料是虛構的，第一版先完成三項核心功能。 -->

---
## 三句話寫一條驗收案例

**AC-1.1｜學生借出筆電**

| 前提 | 操作 | 預期 |
|---|---|---|
| 王小明未借器材，NB-01 可借 | 第 1 天借 NB-01 | 成功，第 8 天到期，器材不可再借，借用件數為 1 |

**預期要含操作結果和資料變化。**

<!-- 讓學生以 AC-1.1 對照規格的 R01 與 R03。 -->

---
<!-- _class: lab -->
## 換你把規格補完整

同一台筆電第 8 天到期。第 8 天歸還會怎樣？第 10 天呢？

1. 寫出兩條「前提／操作／預期」。
2. 指出哪一條是邊界案例。
3. 和另一組交換，請他們只看文字就推算結果。

<!-- 答案等學生先填。第 8 天逾期 0 天、0 元。第 10 天逾期 2 天、100 元。歸還成功後都要可借。 -->

---
## 讓規格決定類別責任

| 規格的變化 | Java 設計 |
|---|---|
| 筆電和相機借期、費率不同 | `Equipment` 的子類別覆寫規則 |
| 學生與教職員上限不同 | `Borrower` 介面的兩種實作 |
| 每筆借用有借出日和到期日 | `Loan` 保存資料並計算逾期 |
| 查全部或只查一人 | `loanLines()`、`loanLines(Borrower)` 過載 |

<!-- 連回第 9 週介面與第 10 週覆寫、過載。請學生說出為何 loanLines 的兩個版本由參數決定。 -->

---
## 小組從哪一項任務開始

1. 先做器材、借用人和一筆借用資料。
2. 接通 AC-1.1，讓學生借出筆電並顯示到期日。
3. 再加拒絕、歸還和兩種查詢。
4. 每個任務寫下負責人、驗收者與對應 AC。

**第一個里程碑是能跑通的一條借出流程。**

<!-- 翻任務表，指出 T4 依賴 T1～T3，案例可先寫。請各組提出自己題目的第一條完整流程。 -->

---
## 一次請 AI 協助一個方法

> 請只檢查 LoanDesk.borrow()。先確認器材存在，再查是否已借出，最後查借用上限。第一個不通過的條件決定回覆。請逐步推演 AC-1.7。

一併提供規格、案例和相關程式。小組先寫出預測，將候選程式放入 `ai-check/`，再執行驗收。

<!-- 以書面 Prompt 為例。下一張是教師模擬候選錯誤。 -->

---
<!-- _class: lab -->
## AC-1.7｜兩個條件同時失敗

李小華已借滿兩件。她想借的 NB-01 又已在別人手上。

- 規格要求優先回報哪一個原因？
- 如果先判斷借用上限，程式會回報什麼？
- 就算兩種寫法都拒絕借出，為什麼驗收結果會不同？

<!-- 在 ai-check 副本互換兩段 if。請學生先寫預測，再執行 AcceptanceCheck。 -->

---
## 對照規格修正，重跑原案例

| 階段 | AC-1.7 實際回覆 | 驗收 |
|---|---|---|
| 模擬 AI 版 | 李小華已達借用上限 | 14／15 |
| 依規格恢復順序 | NB-01 已借出 | 15／15 |

在 `AI_USAGE.md` 記下 Prompt、原本預測、失敗案例、修改與重跑證據。

<!-- 解答：只改分支順序。讓另一位組員重跑，並確認其他案例同樣通過。 -->

---
## v1.1｜系辦要新增投影機

**先改規格。** 借期 1 天，逾期每天 200 元。

| 前提 | 操作 | 預期 |
|---|---|---|
| 投影機可借 | 第 3 天借，第 5 天還 | 第 4 天到期，逾期 1 天，罰金 200 元 |

新增 `Projector` 子類別，登記器材，再重跑新增案例和原有 14 條。

<!-- 請學生說明 LoanDesk 如何透過 Equipment 讀到新規則，以及何時會釋出借用名額。 -->

---
## 實際執行器材借用範例

在 `equipment-loan` 開終端機。

```powershell
javac -encoding UTF-8 -d out src/*.java
java -cp out AcceptanceCheck
java -cp out DemoScenario
```

`AcceptanceCheck` 應通過 15 條。展示劇本用同一套借用狀態一路跑完借出、拒絕、歸還與清空清單。

<!-- 有使用 IntelliJ IDEA 時，開啟 equipment-loan，將 src 標為來源根目錄，再從對應類別的 main 執行。 -->

---
<!-- _class: lab -->
## 把做法帶回你們組

1. 現在寫出一條自己的 AC，請組員依文字重述預期。
2. 認領一個小任務，約好由誰重跑。
3. 期末展示時，用該 AC 指出程式位置並跑出結果。

提交規格、設計、任務表、Java 程式、驗收方式和 AI 使用紀錄。

<!-- 保留最後 15 分鐘整理、GitHub Desktop 檢查差異與保存。別組讀完能獨立推算結果，才完成今日的規格檢查。 -->
