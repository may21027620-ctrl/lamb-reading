# 小羊讀經樂園

給兒童的讀經、背經網站，以及老師後台。

- `docs/`：網站本身（GitHub Pages 從這裡提供）。孩子用首頁，老師用 `teacher.html`。
- `source/app/`：孩子端的原始檔。執行 `python build.py` 產生 `art.js`、`data.js`、`index.html`、`kai.woff2`（需要 Python 套件 `pypinyin`、`fonttools`、`brotli`）。
- `source/site/`：老師後台、班級連線、資料庫規則與測試。`npm ci` 後執行 `node build.mjs 設定檔`，結果在 `public/`，再複製到 `docs/`。
- `source/site/設定說明.md`：資料庫的設定步驟。

孩子的資料不會放在這個空間裡。請不要把密碼、私密金鑰或孩子的資料放進來。

字型：芫荽 Iansui（SIL Open Font License 1.1）。
