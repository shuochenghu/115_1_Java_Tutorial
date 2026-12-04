# 課堂點名網站（Netlify 版）

- 學生入口：https://oop-ai-attendance-f4dab3.netlify.app/
- 教師管理：https://oop-ai-attendance-f4dab3.netlify.app/teacher.html（密碼在本資料夾 `.secrets.txt`，不進 git）

## 上課流程

1. 教師頁按「開始點名」，投影畫面上的 4 位數代碼與 QR code。
2. 學生開網址（或掃 QR）→ 輸入代碼登入 → 輸入學號 → 確認姓名 → 確定。超過設定分鐘數記為「遲到」。同一台裝置每場只能點一位學生。
3. 請假：在「登記請假」選場次、輸入學號（可多位），選病假或事假。已點名的學生也會被改成請假。個別學生的狀態也可以在場次名單的下拉選單修改。
4. 按「結束點名」後學生就不能再登入。
5. 「下載更新後的 Excel」會以上傳的原始匯出檔為基礎：明細表新增場次欄（新的在左），統計表的全部／準時／遲到／未到／請假次數同步累加。

## 維護

- 資料存在 Netlify Blobs（store `attendance`），程式在 `netlify/functions/api.mjs`。
- 重新部署：在本資料夾執行 `netlify deploy --prod --dir public`。
- 改密碼：`netlify env:set TEACHER_PASSWORD 新密碼 --secret --context production deploy-preview branch-deploy`，再重新部署，並更新 `.secrets.txt`。
