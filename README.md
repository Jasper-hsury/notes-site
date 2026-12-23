# 我的知識筆記

## 新增手寫筆記
1. 把 PDF 放到 `public/pdf/<科目>/notes/`（題目放 `public/pdf/<科目>/problems/`）。
2. 推上 GitHub，網站建置時會自動把 PDF 轉成逐頁圖片並建立頁面。
3. （建議）在 `src/content/docs/` 的相同路徑新增同名 `.md`，寫標題、摘要和標籤。手寫內容搜尋不到，搜尋靠的是這些文字。

例如 `public/pdf/linear-algebra/notes/eigenvalues.pdf`
對應 `src/content/docs/linear-algebra/notes/eigenvalues.md`。

- 單一 PDF 上限 25 MiB。
- 題目的手寫稿會自動收合；原始 PDF 可以被任何人下載。
- 科目名稱與簡介在 `src/content/docs/<科目>/index.md`。

## 留言
到 https://giscus.app 產生設定後，填入 `site.config.mjs`。

## 本機預覽
`npm install` 之後執行 `npm run dev`。

## Cloudflare Pages 設定
- Build command：`npm run build`
- Build output directory：`dist`
