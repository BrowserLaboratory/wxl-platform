# 四項發現的重現輸出

日期：2026-12-28。`main` 是 `fe51d93f8bfcc5aed4a247c53d8a41cbf75ae45b`，macOS，四個互不相干的拋棄式 clone，跑完已刪除。`node_modules` 與 `.vitepress/wasm` 從主 checkout 複製。輸出照錄，只把暫存路徑換成 `<scratch>`。hook 是直接用 `bash scripts/pre-commit.sh` 執行，不是經由 `git commit`。

## 1. 被 git 忽略的題目名稱（F2）

看最後三個指令：兩道題目建立與檢查都成功，`git add -A` 之後卻只有 `_redirects`，hook 也通過。

```text
$ git check-ignore -v --no-index platform/challenge/dist/challenge.yaml platform/challenge/audit-runs/challenge.yaml platform/challenge/coverage/challenge.yaml platform/challenge/graphify-out/challenge.yaml platform/challenge/logs/challenge.yaml platform/challenge/pkg/challenge.yaml platform/challenge/playwright-report/challenge.yaml platform/challenge/pyodide-cache/challenge.yaml platform/challenge/target/challenge.yaml platform/challenge/temp/challenge.yaml platform/challenge/test-results/challenge.yaml platform/challenge/tmp/challenge.yaml
.gitignore:9:dist/	platform/challenge/dist/challenge.yaml
.gitignore:103:audit-runs/	platform/challenge/audit-runs/challenge.yaml
.gitignore:60:coverage/	platform/challenge/coverage/challenge.yaml
.gitignore:151:graphify-out/	platform/challenge/graphify-out/challenge.yaml
.gitignore:26:logs/	platform/challenge/logs/challenge.yaml
.gitignore:68:pkg/	platform/challenge/pkg/challenge.yaml
.gitignore:123:playwright-report/	platform/challenge/playwright-report/challenge.yaml
.gitignore:81:pyodide-cache/	platform/challenge/pyodide-cache/challenge.yaml
.gitignore:66:target/	platform/challenge/target/challenge.yaml
.gitignore:96:temp/	platform/challenge/temp/challenge.yaml
.gitignore:122:test-results/	platform/challenge/test-results/challenge.yaml
.gitignore:95:tmp/	platform/challenge/tmp/challenge.yaml
[exit status 0]
$ pnpm -s create:challenge --name coverage --backend php --difficulty easy --title T
✓ Scaffold created:
  platform/zh-TW/challenge/coverage/index.md
  platform/challenge/coverage/challenge.yaml
  platform/challenge/coverage/src/index.php
  platform/challenge/coverage/src/flag.txt

Running challenge:keygen coverage …
[obfs]  wasm-mutate applied (seed=453616579)
[done]  coverage
        wasmModule: /challenge/coverage/runtime.wasm
        payload: 550 bytes, 2 entries
✓ Keygen complete.
✓ Regenerated platform/public/_redirects — challenge is ready.
[exit status 0]
$ pnpm -s challenge:validate coverage
Validating: coverage
  ✓ declaration: valid challenge.yaml with required keys
  ✓ number: number 11
  ✓ backend: php → index.php (PHP)
  ✓ app: src/index.php exists
  ✓ flag: src/flag.txt exists
  ✓ flag-length: flag is 23 characters
  ✓ flag-shape: flag is FLAG{...}/CTF{...} shaped
  ✓ tools: not specified (default: browser, network, repeater, code)
  ✓ .fsignore: not present (using defaults)
  ✓ structure: only src/ and challenge.yaml
  ✓ brief (zh-TW): platform/zh-TW/challenge/coverage/index.md
  All checks passed.

[exit status 0]
$ pnpm -s create:challenge --name logs --backend php --difficulty easy --title T
✓ Scaffold created:
  platform/zh-TW/challenge/logs/index.md
  platform/challenge/logs/challenge.yaml
  platform/challenge/logs/src/index.php
  platform/challenge/logs/src/flag.txt

Running challenge:keygen logs …
[obfs]  wasm-mutate applied (seed=311423896)
[done]  logs
        wasmModule: /challenge/logs/runtime.wasm
        payload: 538 bytes, 2 entries
✓ Keygen complete.
✓ Regenerated platform/public/_redirects — challenge is ready.
[exit status 0]
$ pnpm -s challenge:validate logs
Validating: logs
  ✓ declaration: valid challenge.yaml with required keys
  ✓ number: number 12
  ✓ backend: php → index.php (PHP)
  ✓ app: src/index.php exists
  ✓ flag: src/flag.txt exists
  ✓ flag-length: flag is 19 characters
  ✓ flag-shape: flag is FLAG{...}/CTF{...} shaped
  ✓ tools: not specified (default: browser, network, repeater, code)
  ✓ .fsignore: not present (using defaults)
  ✓ structure: only src/ and challenge.yaml
  ✓ brief (zh-TW): platform/zh-TW/challenge/logs/index.md
  All checks passed.

[exit status 0]
$ git add -A
[exit status 0]
$ git status --short
M  platform/public/_redirects
[exit status 0]
$ bash scripts/pre-commit.sh
[pre-commit] platform/public/_redirects: replaced your version with the one generated from the staged challenges. It is generated; do not edit it by hand.
[exit status 0]
```

## 2. `fork:init` 用一般檔案取代連結（F3）

每個檔案先換成連到 clone 外的連結，再執行。外部檔案是原檔的副本加一行 `OUTSIDE-MARK`，只有 `package.json` 沒有加，所以那一次只證明連結變成一般檔案，沒有直接證明內容來自外部。`fork:init` 的輸出只留最後 12 行非空白行。

```text
### package.json
$ stat -f %HT package.json
Symbolic Link
[exit status 0]
fork:init done — 8 file(s) changed
Changed files:
  .vitepress/config.mts
  platform/en/index.md
  platform/zh-TW/index.md
  package.json
  README.md
  README.en.md
  CONTRIBUTE.md
  .github/workflows/deploy.yml
[i] .github/workflows/deploy.yml deploys on a `v*` tag push. GitHub's `github-pages` environment authorises only the default branch by default, so add a Tag rule `v*` under Settings > Environments > github-pages > "Deployment branches and tags" (keep the existing `main` rule — workflow_dispatch needs it) before cutting a release.
[exit status 0]
$ stat -f %HT package.json
Regular File
[exit status 0]
$ grep -c OUTSIDE-MARK package.json
0
[exit status 1]
### README.md
$ stat -f %HT README.md
Symbolic Link
[exit status 0]
fork:init done — 8 file(s) changed
Changed files:
  .vitepress/config.mts
  platform/en/index.md
  platform/zh-TW/index.md
  package.json
  README.md
  README.en.md
  CONTRIBUTE.md
  .github/workflows/deploy.yml
[i] .github/workflows/deploy.yml deploys on a `v*` tag push. GitHub's `github-pages` environment authorises only the default branch by default, so add a Tag rule `v*` under Settings > Environments > github-pages > "Deployment branches and tags" (keep the existing `main` rule — workflow_dispatch needs it) before cutting a release.
[exit status 0]
$ stat -f %HT README.md
Regular File
[exit status 0]
$ grep -c OUTSIDE-MARK README.md
1
[exit status 0]
### .vitepress/config.mts
$ stat -f %HT .vitepress/config.mts
Symbolic Link
[exit status 0]
fork:init done — 8 file(s) changed
Changed files:
  .vitepress/config.mts
  platform/en/index.md
  platform/zh-TW/index.md
  package.json
  README.md
  README.en.md
  CONTRIBUTE.md
  .github/workflows/deploy.yml
[i] .github/workflows/deploy.yml deploys on a `v*` tag push. GitHub's `github-pages` environment authorises only the default branch by default, so add a Tag rule `v*` under Settings > Environments > github-pages > "Deployment branches and tags" (keep the existing `main` rule — workflow_dispatch needs it) before cutting a release.
[exit status 0]
$ stat -f %HT .vitepress/config.mts
Regular File
[exit status 0]
$ grep -c OUTSIDE-MARK .vitepress/config.mts
1
[exit status 0]
### platform/en/index.md
$ stat -f %HT platform/en/index.md
Symbolic Link
[exit status 0]
fork:init done — 8 file(s) changed
Changed files:
  .vitepress/config.mts
  platform/en/index.md
  platform/zh-TW/index.md
  package.json
  README.md
  README.en.md
  CONTRIBUTE.md
  .github/workflows/deploy.yml
[i] .github/workflows/deploy.yml deploys on a `v*` tag push. GitHub's `github-pages` environment authorises only the default branch by default, so add a Tag rule `v*` under Settings > Environments > github-pages > "Deployment branches and tags" (keep the existing `main` rule — workflow_dispatch needs it) before cutting a release.
[exit status 0]
$ stat -f %HT platform/en/index.md
Regular File
[exit status 0]
$ grep -c OUTSIDE-MARK platform/en/index.md
1
[exit status 0]
```

## 3. `challenge:verify` 與 hook 不一致（F6）

L2 通過，hook 以內容分析的警告拒絕同一份檔案。L3 失敗是因為還沒寫攻擊測試，和這裡無關。

```text
$ pnpm -s create:challenge --name flaskone --backend flask --difficulty easy --title T
✓ Scaffold created:
  platform/zh-TW/challenge/flaskone/index.md
  platform/challenge/flaskone/challenge.yaml
  platform/challenge/flaskone/src/app.py
  platform/challenge/flaskone/src/flag.txt

Running challenge:keygen flaskone …
There are not applicable mutations for the input Wasm module.
[warn]  wasm-mutate failed (seed=3320699046), continuing without mutation
[done]  flaskone
        wasmModule: /challenge/flaskone/runtime.wasm
        payload: 919 bytes, 2 entries
✓ Keygen complete.
✓ Regenerated platform/public/_redirects — challenge is ready.
[exit status 0]
$ pnpm -s challenge:verify flaskone
✓ L1 passed
✓ L2 passed
✗ L3 failed: spec not found: tests/challenges/flaskone.spec.ts
failed: flaskone at L3
[exit status 1]
$ git add -A
[exit status 0]
$ bash scripts/pre-commit.sh
[pre-commit] ✗ flaskone
  - Hardcoded localhost reference in app.py
[exit status 1]
```

## 4. repository 名稱含 `my-range`（T-0092）

vitest 的輸出只留失敗的案例、斷言與總數。

```text
$ pnpm -s fork:init --author Ada --repo ada/my-range --host github-pages
fork:init done — 6 file(s) changed

Changed files:
  .vitepress/challenge/shortLink.ts
  package.json
  README.md
  README.en.md
  CONTRIBUTE.md
  .github/workflows/deploy.yml

[i] .github/workflows/deploy.yml deploys on a `v*` tag push. GitHub's `github-pages` environment authorises only the default branch by default, so add a Tag rule `v*` under Settings > Environments > github-pages > "Deployment branches and tags" (keep the existing `main` rule — workflow_dispatch needs it) before cutting a release.
[exit status 0]
$ npx vitest run tests/unit/components/MergedNav.test.ts
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 4 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/unit/components/MergedNav.test.ts > MergedNav in page mode with a non-root base (N04) > copies the en page URL from both controls
AssertionError: expected 'https://ada.github.io/my-range/challe…' not to contain '/my-range'
 FAIL  tests/unit/components/MergedNav.test.ts > MergedNav in page mode with a non-root base (N04) > copies the zh-TW page URL from both controls
AssertionError: expected 'https://ada.github.io/my-range/zh-TW/…' not to contain '/my-range'
 FAIL  tests/unit/components/MergedNav.test.ts > MergedNav copy controls under P = zh-TW, localeIndex root (S55, D68) > shows and copies the page URL under a non-root base, the base not in the copied value
AssertionError: expected 'https://ada.github.io/my-range/challe…' not to contain '/my-range'
 FAIL  tests/unit/components/MergedNav.test.ts > MergedNav copy controls under P = zh-TW, localeIndex en (S55, D68) > shows and copies the page URL under a non-root base, the base not in the copied value
AssertionError: expected 'https://ada.github.io/my-range/en/cha…' not to contain '/my-range'
      Tests  4 failed | 70 passed (74)
[exit status 1]
```
