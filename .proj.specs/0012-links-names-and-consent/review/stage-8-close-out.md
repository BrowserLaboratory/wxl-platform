# 第 8 階段：epic 結案驗收（CA12）

日期：2026-12-31，macOS，Node 24.22.3，pnpm 10.28.0。對象是 `main` 的 `ab336fdcf88fc89d206105eb3e5ff7efbfd64e2c`。表面：終端機（ADR-0010）。`traceability.md`「Stage 8」的 close-out 列：兩種建立靶場的方式，各走到 hook 接受的第一次 commit，與結束碼 0 的 `pnpm build`。腳本：[`stage-8-close-out.sh`](stage-8-close-out.sh)。

```bash
bash .proj.specs/0012-links-names-and-consent/review/stage-8-close-out.sh create-wxl "$PWD" ab336fdcf88fc89d206105eb3e5ff7efbfd64e2c <暫存資料夾>
```

```bash
bash .proj.specs/0012-links-names-and-consent/review/stage-8-close-out.sh fork-init "$PWD" ab336fdcf88fc89d206105eb3e5ff7efbfd64e2c <暫存資料夾>
```

**結果：兩條路都通過。**

- 設定：`--host github-pages --site-name 結案靶場 --primary-locale zh-TW`；commit 的內容是用 `pnpm create:challenge --backend flask` 新建的題目。
- 新題目的頁面有建置出來；首頁的標題是設定的名稱。

### 打包後的 create-wxl

```text
== 打包後的 create-wxl 建立靶場｜結束碼 0
工具做的 commit：1
== pnpm install｜結束碼 0
hook：-rwxr-xr-x@
== pnpm wasm:build｜結束碼 0
== create:challenge（flask）｜結束碼 0
stage 的檔案：5
== 第一次 git commit｜結束碼 0
[pre-commit] ✓ first-flask
commit 之後沒 commit 的檔案：0
== pnpm build｜結束碼 0
有 index.html
有 challenge/first-flask/index.html
有 en/index.html
<title>結案靶場
```

### repository 裡的 fork:init

```text
== pnpm install｜結束碼 0
== pnpm fork:init｜結束碼 0
hook：-rwxr-xr-x@
== pnpm wasm:build｜結束碼 0
== create:challenge（flask）｜結束碼 0
stage 的檔案：15
== 第一次 git commit｜結束碼 0
[pre-commit] ✓ first-flask
commit 之後沒 commit 的檔案：0
== pnpm build｜結束碼 0
有 index.html
有 challenge/first-flask/index.html
有 en/index.html
<title>結案靶場
```

**過程中看到的**：沒有先執行 `pnpm wasm:build`（或 `pnpm dev`、`pnpm build`）就建立題目時，`create:challenge` 以結束碼 3 結束：骨架已經寫好，訊息說要先執行 `pnpm wasm:build`，再執行哪兩個指令。照做就能繼續，所以沒有列候選。

**沒有涵蓋**：真的 GitHub 與 Cloudflare Pages；從 npm 下載的套件（用的是本機打包的檔案）；Windows、Linux；沒有用瀏覽器打開頁面，新 flask 題目在 Browser 面板的行為由 T-0096 的第 8 階段看過。
