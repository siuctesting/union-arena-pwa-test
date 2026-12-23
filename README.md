# UNION ARENA PWA 試版 — GitHub Pages 部署包（v3）

已同步 MVP 最新狀態：十二副 yc-card 測試牌組（黃EMT、陳兔、雷姆&486 藍色、水門篇 綠色、
陽劍、貝蒂、大哥、神化、Goddamn、EVA 真嗣&綾波零、deku、轉生史萊姆 利姆路＆蒼影）
同最新對戰介面（場面佈置揀卡：前線／能源線照上下左右位置顯示卡圖、突襲兩步選擇、
每個選擇彈窗「看場面」唯讀檢視＋「返回選擇」、綾波零產生能源現值顯示、角落數字、
衝擊／傷害徽章）。緋焰騎士團／蒼潮術士團已移除。

離線檢查已修復：主頁「檢查離線狀態／重新快取／檢查更新」每個掣都會即時顯示
檢查中／就緒／未就緒／此環境不支援等結果，唔會再無反應。

成個包只有 UTF-8 文字檔：`index.html`、`cards-1.js` 至 `cards-4.js`（168 張卡圖
420px JPEG base64 內嵌）、`sw.js`、`manifest.webmanifest`、`icon.svg`、`.nojekyll`。
所有路徑都係相對路徑（`./`），喺 GitHub Pages 專案子路徑
`/union-arena-pwa-test/` 之下都行到。Service Worker 快取版本 `ua-pwa-gh-v3`，
已安裝舊版嘅裝置連線開一次就會更新（新 SW 會自動接管，下次開啟即新版）。

卡圖只作私人測試，請勿公開分享。
