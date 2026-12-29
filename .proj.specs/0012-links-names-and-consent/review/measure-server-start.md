# 量測：啟動伺服器的寫法在瀏覽器裡會不會弄壞題目

日期：2026-12-29。委員會決議 D7、同意事項 11 標為「待實測」的一項。spec 要靠它才寫得定，所以在 spec 階段先量。

**環境**：`c34205782ac967c6201c27da08e18debd69fe27a` 的拋棄式 clone，macOS，Playwright 的 headless Chromium，`vitepress dev`，Browser 面板是預設開著的那一個。每一題各量一次。`node_modules` 與 `.vitepress/wasm` 從主 checkout 複製。

## 結果

| 題目 | app 的內容 | 首頁的狀態碼 | Browser 面板 |
|---|---|---|---|
| `flask-before` | `create:challenge --backend flask` 的原樣（結尾 `if __name__ == '__main__': app.run(host='0.0.0.0', port=8000)`） | 503 | 空白 |
| `flask-after` | 同上，拿掉那個區塊 | 200 | 看得到題目頁 |
| `fastapi-one` | fastapi 樣板原樣 | 200 | 看得到題目頁 |
| `php-one` | php 樣板原樣 | 200 | 看得到題目頁 |
| `v-comment` | flask-after 加 `# app.run(host='0.0.0.0')` | 200 | 看得到題目頁 |
| `v-bare` | flask-after 加 `app.run()`，沒有 guard | 503 | 空白 |
| `v-otherguard` | flask-after 加 `if __name__ == 'nope': app.run()` | 200 | 看得到題目頁 |
| `v-localhost` | flask-after 加 `BLOCK = ['127.0.0.1', 'localhost', '0.0.0.0']` | 200 | 看得到題目頁 |
| `v-uvicorn` | fastapi 樣板加 `if __name__ == '__main__': import uvicorn; uvicorn.run(app, …)` | 503 | 空白 |

- **剛建好的 flask 題目現在就是壞的**，而 flask 是 `create:challenge` 的預設後端。werkzeug 開 socket 時得到 `OSError: [Errno 138] Not supported`，整個 app 起不來。樣板的 guard 擋不住（`flask-before` 與 `v-otherguard` 的差別），所以執行時 `__name__` 就是 `__main__`。
- `uvicorn.run(` 一樣會弄壞 fastapi 題目。console 裡沒有錯誤，只有 503；原因沒有再追。
- 只含 `localhost`、`127.0.0.1`、`0.0.0.0` 字串，或把那一行註解掉，都不影響。
- 截圖只看過 `flask-before`：面板停在「Enter a URL and press Go」。其他題的面板內容取自 iframe 的文字。
- **沒有量**：建置後的網站、其他瀏覽器、`app.run(` 寫在 app 以外的檔案。

## 量測腳本

這是第二批的版本；第一批只有題目清單不同（前四題）。

```js
import { chromium } from '@playwright/test'
const S=process.argv[2]
const b=await chromium.launch()
const one=async(slug)=>{
  const ctx=await b.newContext(); const p=await ctx.newPage(); const log=[]
  p.on('console',m=>{ if(m.type()!=='debug') log.push(m.type()+': '+m.text().slice(0,900)) }); p.on('pageerror',e=>log.push('pageerror: '+e.message.slice(0,900)))
  const t=Date.now(); await p.goto('http://localhost:5297/challenge/'+slug+'/')
  let ready=true
  try{ await p.waitForFunction(()=>typeof globalThis.__wxlDispatch==='function',null,{timeout:75000}) }catch{ ready=false }
  await p.waitForTimeout(3000)
  let r=null; if(ready) r=await p.evaluate(async s=>{const x=await globalThis.__wxlDispatch(new Request('https://challenge-'+s+'.localhost/'));return {status:x.status,body:(await x.text()).slice(0,200)}},slug).catch(e=>String(e).slice(0,300))
  const frames=[]; for(const f of p.frames().slice(1)) frames.push((await f.locator('body').innerText().catch(()=>'?')).slice(0,200))
  await p.screenshot({path:S+'/'+slug+'.png'})
  const text=(await p.locator('body').innerText()).replace(/\s+/g,' ').slice(0,600)
  return {slug,ready,ms:Date.now()-t,r,frames,text,log:log.slice(0,12)}
}
for(const x of await Promise.all(['v-comment','v-bare','v-otherguard','v-localhost','v-uvicorn'].map(one))) console.log(JSON.stringify(x,null,1))
await b.close()
```

## 原始輸出

console 只留前 12 行，每行最多 900 字元。

```text
{
 "slug": "flask-before",
 "ready": true,
 "ms": 14277,
 "r": {
  "status": 503,
  "body": "{\"error\":\"Traceback (most recent call last):\\n  File \\\"/lib/python3.13/site-packages/werkzeug/serving.py\\\", line 764, in __init__\\n    self.server_activate()\\n    ~~~~~~~~~~~~~~~~~~~~^^\\n  File \\\"/lib"
 },
 "frames": [],
 "text": "WXL | ← 題目列表 | T easy web wxl.browserlab.online/challenge/flask-before/ 筆記 ◀ T ​ TODO：在這裡寫說明頁內文。 這一題的攻擊紀錄 送出旗標 下載攻擊紀錄 Browser Network Repeater Code ← → ↻ 🔒 … Enter a URL and press Go",
 "log": [
  "log: Loading sqlite3",
  "log: Loaded sqlite3",
  "log: Loading micropip",
  "log: Loaded micropip",
  "log: Loading Jinja2, MarkupSafe, click",
  "log: Loaded Jinja2, MarkupSafe, click",
  "log:  * Serving Flask app '__main__'",
  "log:  * Debug mode: off",
  "warning: Not supported",
  "pageerror: Traceback (most recent call last):\n  File \"/lib/python3.13/site-packages/werkzeug/serving.py\", line 764, in __init__\n    self.server_activate()\n    ~~~~~~~~~~~~~~~~~~~~^^\n  File \"/lib/python313.zip/socketserver.py\", line 487, in server_activate\n    self.socket.listen(self.request_queue_size)\n    ~~~~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^\nOSError: [Errno 138] Not supported\n\nDuring handling of the above exception, another exception occurred:\n\nTraceback (most recent call last):\n  File \"/lib/python313.zip/pyodide/webloop.py\", line 453, in run_handle\n    h._run()\n    ~~~~~~^^\n  File \"/lib/python313.zip/asyncio/events.py\", line 89, in _run\n    self._context.run(self._callback, *self._args)\n    ~~~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^\n  File \"/lib/python313.zip/_pyodide/_base.py\", line 597, in eval_code_async\n    await CodeRunner(\n    ...<9 lines>...\n    .run_async(globals, locals)\n  Fil"
 ]
}
{
 "slug": "flask-after",
 "ready": true,
 "ms": 14758,
 "r": {
  "status": 200,
  "body": "<!DOCTYPE html>\n<html>\n  <head><title>Challenge</title></head>\n  <body>\n    <h1>Challenge</h1>\n    <p>FLAG{flask-after_77dbc1d7}</p>\n  </body>\n</html>"
 },
 "frames": [
  "Challenge\n\nFLAG{flask-after_77dbc1d7}"
 ],
 "text": "WXL | ← 題目列表 | T easy web wxl.browserlab.online/challenge/flask-after/ 筆記 ◀ T ​ TODO：在這裡寫說明頁內文。 這一題的攻擊紀錄 送出旗標 下載攻擊紀錄 Browser Network Repeater Code ← → ↻ 🔒 Go",
 "log": [
  "log: Loading sqlite3",
  "log: Loaded sqlite3",
  "log: Loading micropip",
  "log: Loaded micropip",
  "log: Loading Jinja2, MarkupSafe, click",
  "log: Loaded Jinja2, MarkupSafe, click",
  "log: micropip already loaded from default channel",
  "log: No new packages to load",
  "log: Loading certifi, charset-normalizer, idna, requests, urllib3",
  "log: Loaded certifi, charset-normalizer, idna, requests, urllib3"
 ]
}
{
 "slug": "fastapi-one",
 "ready": true,
 "ms": 12029,
 "r": {
  "status": 200,
  "body": "<!DOCTYPE html>\n<html>\n  <head><title>Challenge</title></head>\n  <body>\n    <h1>Challenge</h1>\n    <p>FLAG{fastapi-one_a6b64ce4}</p>\n  </body>\n</html>"
 },
 "frames": [
  "Challenge\n\nFLAG{fastapi-one_a6b64ce4}"
 ],
 "text": "WXL | ← 題目列表 | T easy web wxl.browserlab.online/challenge/fastapi-one/ 筆記 ◀ T ​ TODO：在這裡寫說明頁內文。 這一題的攻擊紀錄 送出旗標 下載攻擊紀錄 Browser Network Repeater Code ← → ↻ 🔒 Go",
 "log": [
  "log: Loading sqlite3",
  "log: Loaded sqlite3",
  "log: Loading micropip",
  "log: Loaded micropip",
  "log: Loading Jinja2, MarkupSafe, annotated-types, anyio, fastapi, httpx, libopenssl, pydantic, pydantic_core, sniffio, ssl, starlette, typing-extensions, typing-inspection",
  "log: Loaded Jinja2, MarkupSafe, annotated-types, anyio, fastapi, httpx, libopenssl, pydantic, pydantic_core, sniffio, ssl, starlette, typing-extensions, typing-inspection",
  "log: micropip already loaded from default channel",
  "log: No new packages to load",
  "log: Loading certifi, charset-normalizer, idna, requests, urllib3",
  "log: Loaded certifi, charset-normalizer, idna, requests, urllib3"
 ]
}
{
 "slug": "php-one",
 "ready": true,
 "ms": 5249,
 "r": {
  "status": 200,
  "body": "<!DOCTYPE html>\n<html>\n  <head><title>Challenge</title></head>\n  <body>\n    <h1>Challenge</h1>\n    <p>FLAG{php-one_5ad8ee51}</p>\n  </body>\n</html>\n"
 },
 "frames": [
  "Challenge\n\nFLAG{php-one_5ad8ee51}"
 ],
 "text": "WXL | ← 題目列表 | T easy web wxl.browserlab.online/challenge/php-one/ 筆記 ◀ T ​ TODO：在這裡寫說明頁內文。 這一題的攻擊紀錄 送出旗標 下載攻擊紀錄 Browser Network Repeater Code ← → ↻ 🔒 Go",
 "log": []
}
{
 "slug": "v-comment",
 "ready": true,
 "ms": 13296,
 "r": {
  "status": 200,
  "body": "<!DOCTYPE html>\n<html>\n  <head><title>Challenge</title></head>\n  <body>\n    <h1>Challenge</h1>\n    <p>FLAG{v-comment_17f3d1c0}</p>\n  </body>\n</html>"
 },
 "frames": [
  "Challenge\n\nFLAG{v-comment_17f3d1c0}"
 ],
 "text": "WXL | ← 題目列表 | T easy web wxl.browserlab.online/challenge/v-comment/ 筆記 ◀ T ​ TODO：在這裡寫說明頁內文。 這一題的攻擊紀錄 送出旗標 下載攻擊紀錄 Browser Network Repeater Code ← → ↻ 🔒 Go",
 "log": [
  "log: Loading sqlite3",
  "log: Loaded sqlite3",
  "log: Loading micropip",
  "log: Loaded micropip",
  "log: Loading Jinja2, MarkupSafe, click",
  "log: Loaded Jinja2, MarkupSafe, click",
  "log: micropip already loaded from default channel",
  "log: No new packages to load",
  "log: Loading certifi, charset-normalizer, idna, requests, urllib3",
  "log: Loaded certifi, charset-normalizer, idna, requests, urllib3"
 ]
}
{
 "slug": "v-bare",
 "ready": true,
 "ms": 15547,
 "r": {
  "status": 503,
  "body": "{\"error\":\"Traceback (most recent call last):\\n  File \\\"/lib/python3.13/site-packages/werkzeug/serving.py\\\", line 764, in __init__\\n    self.server_activate()\\n    ~~~~~~~~~~~~~~~~~~~~^^\\n  File \\\"/lib"
 },
 "frames": [],
 "text": "WXL | ← 題目列表 | T easy web wxl.browserlab.online/challenge/v-bare/ 筆記 ◀ T ​ TODO：在這裡寫說明頁內文。 這一題的攻擊紀錄 送出旗標 下載攻擊紀錄 Browser Network Repeater Code ← → ↻ 🔒 … Enter a URL and press Go",
 "log": [
  "log: Loading sqlite3",
  "log: Loaded sqlite3",
  "log: Loading micropip",
  "log: Loaded micropip",
  "log: Loading Jinja2, MarkupSafe, click",
  "log: Loaded Jinja2, MarkupSafe, click",
  "log:  * Serving Flask app '__main__'",
  "log:  * Debug mode: off",
  "warning: Not supported",
  "pageerror: Traceback (most recent call last):\n  File \"/lib/python3.13/site-packages/werkzeug/serving.py\", line 764, in __init__\n    self.server_activate()\n    ~~~~~~~~~~~~~~~~~~~~^^\n  File \"/lib/python313.zip/socketserver.py\", line 487, in server_activate\n    self.socket.listen(self.request_queue_size)\n    ~~~~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^\nOSError: [Errno 138] Not supported\n\nDuring handling of the above exception, another exception occurred:\n\nTraceback (most recent call last):\n  File \"/lib/python313.zip/pyodide/webloop.py\", line 453, in run_handle\n    h._run()\n    ~~~~~~^^\n  File \"/lib/python313.zip/asyncio/events.py\", line 89, in _run\n    self._context.run(self._callback, *self._args)\n    ~~~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^\n  File \"/lib/python313.zip/_pyodide/_base.py\", line 597, in eval_code_async\n    await CodeRunner(\n    ...<9 lines>...\n    .run_async(globals, locals)\n  Fil"
 ]
}
{
 "slug": "v-otherguard",
 "ready": true,
 "ms": 14241,
 "r": {
  "status": 200,
  "body": "<!DOCTYPE html>\n<html>\n  <head><title>Challenge</title></head>\n  <body>\n    <h1>Challenge</h1>\n    <p>FLAG{v-otherguard_c48011db}</p>\n  </body>\n</html>"
 },
 "frames": [
  "Challenge\n\nFLAG{v-otherguard_c48011db}"
 ],
 "text": "WXL | ← 題目列表 | T easy web wxl.browserlab.online/challenge/v-otherguard/ 筆記 ◀ T ​ TODO：在這裡寫說明頁內文。 這一題的攻擊紀錄 送出旗標 下載攻擊紀錄 Browser Network Repeater Code ← → ↻ 🔒 Go",
 "log": [
  "log: Loading sqlite3",
  "log: Loaded sqlite3",
  "log: Loading micropip",
  "log: Loaded micropip",
  "log: Loading Jinja2, MarkupSafe, click",
  "log: Loaded Jinja2, MarkupSafe, click",
  "log: micropip already loaded from default channel",
  "log: No new packages to load",
  "log: Loading certifi, charset-normalizer, idna, requests, urllib3",
  "log: Loaded certifi, charset-normalizer, idna, requests, urllib3"
 ]
}
{
 "slug": "v-localhost",
 "ready": true,
 "ms": 13419,
 "r": {
  "status": 200,
  "body": "<!DOCTYPE html>\n<html>\n  <head><title>Challenge</title></head>\n  <body>\n    <h1>Challenge</h1>\n    <p>FLAG{v-localhost_83e8eb37}</p>\n  </body>\n</html>"
 },
 "frames": [
  "Challenge\n\nFLAG{v-localhost_83e8eb37}"
 ],
 "text": "WXL | ← 題目列表 | T easy web wxl.browserlab.online/challenge/v-localhost/ 筆記 ◀ T ​ TODO：在這裡寫說明頁內文。 這一題的攻擊紀錄 送出旗標 下載攻擊紀錄 Browser Network Repeater Code ← → ↻ 🔒 Go",
 "log": [
  "log: Loading sqlite3",
  "log: Loaded sqlite3",
  "log: Loading micropip",
  "log: Loaded micropip",
  "log: Loading Jinja2, MarkupSafe, click",
  "log: Loaded Jinja2, MarkupSafe, click",
  "log: micropip already loaded from default channel",
  "log: No new packages to load",
  "log: Loading certifi, charset-normalizer, idna, requests, urllib3",
  "log: Loaded certifi, charset-normalizer, idna, requests, urllib3"
 ]
}
{
 "slug": "v-uvicorn",
 "ready": true,
 "ms": 12805,
 "r": {
  "status": 503,
  "body": "{\"error\":\"Traceback (most recent call last):\\n  File \\\"/lib/python313.zip/_pyodide/_base.py\\\", line 597, in eval_code_async\\n    await CodeRunner(\\n    ...<9 lines>...\\n    .run_async(globals, locals)"
 },
 "frames": [],
 "text": "WXL | ← 題目列表 | T easy web wxl.browserlab.online/challenge/v-uvicorn/ 筆記 ◀ T ​ TODO：在這裡寫說明頁內文。 這一題的攻擊紀錄 送出旗標 下載攻擊紀錄 Browser Network Repeater Code ← → ↻ 🔒 … Enter a URL and press Go",
 "log": [
  "log: Loading sqlite3",
  "log: Loaded sqlite3",
  "log: Loading micropip",
  "log: Loaded micropip",
  "log: Loading Jinja2, MarkupSafe, annotated-types, anyio, fastapi, httpx, libopenssl, pydantic, pydantic_core, sniffio, ssl, starlette, typing-extensions, typing-inspection",
  "log: Loaded Jinja2, MarkupSafe, annotated-types, anyio, fastapi, httpx, libopenssl, pydantic, pydantic_core, sniffio, ssl, starlette, typing-extensions, typing-inspection"
 ]
}
```
