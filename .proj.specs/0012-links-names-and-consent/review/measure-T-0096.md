# 量測：flask 樣板的修法、規則與現況（T-0096，第 5 階段之前）

日期：2026-12-29。在 `0c064f3` 的拋棄式 clone 上做，macOS、Node 22、Playwright 的 headless Chromium；`node_modules` 與 `.vitepress/wasm` 從既有的 checkout 複製，沒有重建 WASM。腳本是 [`measure-T-0096.mjs`](measure-T-0096.mjs)，它自己開關伺服器。產品程式與測試沒有改動。

## 1. 真的頁面，Browser 面板開著

`flask-fixed` 是原樣板拿掉最後的 `if __name__ == '__main__':` 與 `app.run(…)`（D23），其他三題是 `create:challenge` 的原樣輸出。

| 題目 | `vitepress dev` | 建置後的網站（`vitepress build` 加 `preview`） |
|---|---|---|
| `new-flask`（原樣） | 面板空白，`/` 回 503，`SystemExit: 1`；Network 面板列出 `GET /` 503（**更正**：那一筆是量測腳本自己送的，見 `stage-8-T-0096.md`） | 面板空白，`SystemExit: 1` |
| `flask-fixed` | 面板看得到題目頁，200 | 面板看得到題目頁 |
| `new-fastapi` | 面板看得到題目頁，200 | 面板看得到題目頁（見下） |
| `new-php` | 面板看得到題目頁，200 | 面板看得到題目頁 |

- 每格量一次。截圖看過 `flask-fixed` 的 Browser 面板與 `new-flask` 的 Network 面板；其他格取自 iframe 的文字。
- **建置後的網站沒有狀態碼**：量測用的 `__wxlDispatch` 在那裡讀不到，只看面板與頁面錯誤。
- **第 8 階段要注意的假 503**：Pyodide 從 CDN 載入，這次要 38 到 53 秒。載入中就送請求會得到逾時的 503，和題目壞掉的 503 一樣。第一版腳本只等 4 秒，把修好的 flask 與 fastapi 也量成 503，那次作廢。`new-fastapi` 在建置後的網站第一次量到 52.8 秒的上限時還沒載完，單獨重量才得到上表的結果。判定要看面板的內容或錯誤的最後一行，不能只看狀態碼。
- 沒有量：其他瀏覽器、Cloudflare 上的網站。

## 2. 新建的題目遇到現在的 hook

`create:challenge` 之後 `git add`，直接執行 `scripts/pre-commit.sh`。

| backend | 結束碼 | 訊息 |
|---|---|---|
| flask | 1 | `Hardcoded localhost reference in app.py` |
| fastapi | 0 | `✓` |
| php | 0 | `✓` |

## 3. 「Server start」的式子

V1–V4、V20、V24 列出的每一種寫法結果都和 spec 相同（含 CRLF、單獨的 CR、BOM 的行號）。十萬個片段的長行最多 2.7 毫秒，沒有指數成長。

spec 沒有寫到的：

| 一行 | 結果 | 實際執行 |
|---|---|---|
| `if __name__ == '__main__': print("; app.run(")` | 中 | 不會啟動伺服器，**誤擋** |
| `if __name__ == '__main__': print('#'); app.run()` | 沒中 | 會啟動，漏掉 |
| `if (__name__ == '__main__'): app.run()`、`if '__main__' == __name__: app.run()` | 沒中 | 會啟動，漏掉 |
| `import uvicorn; uvicorn.run(app)`、`x = 1; app.run()` | 沒中 | 會啟動，漏掉 |

「實際執行」一欄是讀 Python 語法推論的，沒有執行。後三列都屬於 spec 已列的限制「同一行在其他程式碼之後的呼叫」。

## 4. 內容分析現在讀哪些檔案

- `challenge:analyze` 不看 `src/.fsignore`：排除掉的檔案仍列在 `Files in src/`、算進 `Est. WASM payload`，也會有 `localhost` 的警告。keygen 不打包它們。
- `src/` 裡的連結會被跟過去：指到 `src/` 之外、內容有 `localhost` 的檔案會有警告。L1 與 hook 的第一步先擋下這種題目，所以只有 `challenge:analyze` 與 `--layers L2` 走得到。
- `app` 指到 `src/` 之外時 L1、L2 都通過（N45；T-0099 會改成拒絕）。
- `.fsignore` 解析不了時，L1 的 `.fsignore` 檢查不通過；`challenge:analyze` 照跑。
- 不是文字的檔案裡的 `localhost` 找得到。
- 上游四道題目裡沒有 `localhost`、`127.0.0.1`、`0.0.0.0`、`app.run`、`uvicorn`（`grep -rE`，V15）。
