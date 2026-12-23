# UNION ARENA PWA 試版（GitHub Pages）

私人測試用 PWA：黃EMT／陳兔兩副測試牌組連原創示範牌組，打 Lv.1／Lv.2 Bot，Ver1.1 規則。
戰績同設定存喺裝置本機（localStorage）。

## 安裝（iPhone／iPad）
1. 用 Safari 打開 https://siuctesting.github.io/union-arena-pwa-test/
2. 等遊戲入面「離線快取」變成 ✅、「Service Worker」顯示已控制此頁。
3. Safari 分享 → 加入主畫面 → 加入。
4. 開飛行模式，由主畫面圖示開遊戲打一局 Bot，入到同打得完即係離線成功。

全部檔案都係文字檔：28 張卡圖以 base64 內嵌喺 `cards.js`，圖示內嵌喺
`manifest.webmanifest`／`index.html`（另有 `icon.svg`）。所有路徑都係相對路徑，
喺 GitHub Pages 專案子路徑之下都行到。卡圖只作私人測試，請勿公開分享。
