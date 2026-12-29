# 我的知識筆記

## 新增手寫筆記
1. 把 PDF 放到 `public/pdf/<科目>/notes/`（題目放 `problems/`，計算紙放 `scratch/`）。
2. 推上 GitHub，網站建置時會自動把 PDF 轉成逐頁圖片並建立頁面。
3. （建議）在 `src/content/docs/` 的相同路徑新增同名 `.md`，寫標題、摘要和標籤。手寫內容搜尋不到，搜尋靠的是這些文字。

例如 `public/pdf/calculus/notes/limits.pdf`
對應 `src/content/docs/calculus/notes/limits.md`。

| 科目 | 資料夾 |
|---|---|
| 微積分 | `calculus` |
| 工程數學 | `engineering-mathematics` |
| 熱力學 | `thermodynamics` |
| 電路學 | `circuits` |
| 材料力學 | `mechanics-of-materials` |
| 應用力學 | `applied-mechanics` |
| 電子一 | `electronics-1` |
| 電子二 | `electronics-2` |
| 流體力學 | `fluid-mechanics` |
| 控制系統一 | `control-systems-1` |
| 電磁學 | `electromagnetism` |
| 系統動態 | `system-dynamics` |
| 數學解釋或證明 | `math-explanations-and-proofs` |

- 長筆記可以在 `.md` 開頭加章節目錄，`page` 是 PDF 頁碼（中英文各寫一份）：
  ```yaml
  outline:
    - { page: 2, title: "第 1 章　應力與應變" }
    - { page: 4, title: "第 2 章　熱應力" }
  ```
- 想讓別的說法也搜尋得到，加上 `aliases: ["戴維寧", "諾頓"]`；這些字不會顯示在頁面上。
- 單一 PDF 上限 25 MiB。
- 下載檔名自動產生：中文是「科目名稱筆記／題目／計算紙」，英文是 `Subject Name note`／`problems`／`scratch paper`；同一科同一類有好幾份時，改用各篇標題。
- 題目的手寫稿會自動收合；原始 PDF 可以被任何人下載。
- 科目名稱與簡介在 `src/content/docs/<科目>/index.md`。

## 英文版
英文頁面在 `/en/`，文字放在 `src/content/docs/en/`，路徑和中文版相同，例如
`src/content/docs/en/calculus/notes/limits.md`。PDF 兩種語言共用，不用重複放。
還沒翻譯的頁面會先顯示中文並附上提示。

## 主頁
- 網站名稱、綠色大字和簡介：`site.config.mjs`。
- 目次和篇數自動產生；科目順序用 `src/content/docs/<科目>/index.md` 的 `sidebar.order` 調整，數字小的在前。
- 在筆記的 `.md` 加上 `date: 2026-12-23`，就會出現在「最近更新」（最多 3 篇）。

## 留言
到 https://giscus.app 產生設定後，填入 `site.config.mjs`。

## 本機預覽
`npm install` 之後執行 `npm run dev`。

## Cloudflare Pages 設定
- Build command：`npm run build`
- Build output directory：`dist`
