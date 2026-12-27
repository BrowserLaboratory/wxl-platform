# T-0090 第 8 階段

**表面**：終端機，在拋棄式 clone 裡執行真正的 `pnpm create:translation`，macOS、一般使用者。沒有頁面改變，所以沒有瀏覽器表面。Linux 只有 PR 的 CI（票的 RP0 (c)）；Windows 沒有驗證。

準備：從 GitHub clone 分支、`node_modules` 用 `cp -Rc`，路徑以 `<clone>` 代替。順序是 準備、B6、B1～B5，然後 `git checkout -- platform/en`，最後是 A。

HEAD `c0ced082c438454a2f4384eca0f35dcd907db0d7`；macOS-27.2.1-arm64-arm-64bit-Mach-O；Node v24.22.3；pnpm 10.28.0；uid 501。

## 準備：做出 `dist` 題目

```text
$ pnpm create:challenge --name dist --backend flask --difficulty easy --title Dist
exit 0
stdout: > wxl@4.0.0 create:challenge <clone>
> node --experimental-strip-types scripts/create-challenge.ts --name dist --backend flask --difficulty easy --title Dist

✓ Scaffold created:
  platform/zh-TW/challenge/dist/index.md
  platform/challenge/dist/challenge.yaml
  platform/challenge/dist/src/app.py
  platform/challenge/dist/src/flag.txt

Running challenge:keygen dist …

> wxl@4.0.0 challenge:keygen <clone>
> node --experimental-strip-types scripts/challenge-keygen.ts dist

[done]  dist
        wasmModule: /challenge/dist/runtime.wasm
        payload: 907 bytes, 2 entries
✓ Keygen complete.
✓ Regenerated platform/public/_redirects — challenge is ready.
stderr: There are not applicable mutations for the input Wasm module.
[warn]  wasm-mutate failed (seed=369405628), continuing without mutation
```

預期：結束碼 0。**相符**。

## B6：原樣的 `platform/en/`（還有 `guide/` 等資料夾），沒有 `challenge/`，0444

```text
$ pnpm --silent create:translation --name staff-only --locale en
exit 1
stdout: (empty)
stderr: Error: EACCES: permission denied, scandir '<clone>/platform/en/guide'
```

預期：結束碼 1，訊息含 `EACCES: permission denied, scandir`。**相符**。

## B1：0444，`dist` 已有翻譯

```text
$ pnpm --silent create:translation --name dist --locale en
exit 1
stdout: (empty)
stderr: Error: Could not check for an existing translation (EACCES): platform/en/challenge/dist. Fix the cause, such as a missing permission on it or on the folders above it, then run the command again.
```

預期：結束碼 1，訊息含 `Could not check for an existing translation (EACCES)`。**相符**。

## B2：權限恢復成 0755

```text
$ pnpm --silent create:translation --name dist --locale en
exit 1
stdout: (empty)
stderr: Error: Translation already exists: platform/en/challenge/dist
```

預期：結束碼 1，訊息含 `Translation already exists`。**相符**。

翻譯的內容：B1 之後是 `'mine\n'`，B2 之後是 `'mine\n'`（原本是 `'mine\n'`）。

## B3：0444，沒有東西

```text
$ pnpm --silent create:translation --name staff-only --locale en
exit 1
stdout: (empty)
stderr: Error: Could not check for an existing translation (EACCES): platform/en/challenge/staff-only. Fix the cause, such as a missing permission on it or on the folders above it, then run the command again.
```

預期：結束碼 1，訊息含 `Could not check for an existing translation (EACCES)`。**相符**。

之後 `platform/en/challenge/` 的內容：[]。

## B4：權限恢復成 0755

```text
$ pnpm --silent create:translation --name staff-only --locale en
exit 0
stdout: ✓ Translation skeleton created:
  platform/en/challenge/staff-only/index.md
Translate it, then delete its TODO paragraph. Links and images are copied as written: a relative one with no counterpart in platform/en/ fails the build, and an absolute one still opens the primary locale's page.
✓ Regenerated platform/public/_redirects.
stderr: (empty)
```

預期：結束碼 0，訊息含 `Translation skeleton created`。**相符**。

## B4：建立的骨架通過檢查

```text
$ pnpm --silent challenge:validate staff-only
exit 0
stdout: Validating: staff-only
  ✓ declaration: valid challenge.yaml with required keys
  ✓ number: number 2
  ✓ backend: flask → app.py (Python)
  ✓ app: src/app.py exists
  ✓ flag: src/flag.txt exists
  ✓ flag-length: flag is 25 characters
  ✓ flag-shape: flag is FLAG{...}/CTF{...} shaped
  ✓ tools: all enabled
  ✓ .fsignore: not present (using defaults)
  ✓ structure: only src/ and challenge.yaml
  ✓ brief (zh-TW): platform/zh-TW/challenge/staff-only/index.md
  ✓ brief (en): platform/en/challenge/staff-only/index.md
  All checks passed.
stderr: (empty)
```

預期：結束碼 0。**相符**。

## B5：再執行一次

```text
$ pnpm --silent create:translation --name staff-only --locale en
exit 1
stdout: (empty)
stderr: Error: Translation already exists: platform/en/challenge/staff-only
```

預期：結束碼 1，訊息含 `Translation already exists`。**相符**。

## A：57 種組合

指令（從 repository 根目錄）：

```text
$ node --experimental-strip-types .proj.specs/0011-choosing-the-primary-locale/review/probe-T-0090.mjs --clone <clone>
exit 0
```

`platform/` 一欄同時包含連結指向的內容。最後五格之前，腳本刪掉了 `platform/en/` 底下的其他資料夾；原樣的結果是 B6。

| slug | closed folder and mode | target | status | text | platform/ | |
|---|---|---|---|---|---|---|
| staff-only | platform/en/challenge no folder | nothing | 0 | created | changed | ok |
| staff-only | platform/en/challenge 0755 | nothing | 0 | created | changed | ok |
| staff-only | platform/en/challenge 0755 | folder | 1 | exists | unchanged | ok |
| staff-only | platform/en/challenge 0755 | file | 1 | exists | unchanged | ok |
| staff-only | platform/en/challenge 0755 | link | 1 | PL-E07 | unchanged | ok |
| staff-only | platform/en/challenge 0755 | dangling link | 1 | PL-E07 | unchanged | ok |
| staff-only | platform/en/challenge 0555 | nothing | 3 | not written | unchanged | ok |
| staff-only | platform/en/challenge 0555 | folder | 1 | exists | unchanged | ok |
| staff-only | platform/en/challenge 0555 | file | 1 | exists | unchanged | ok |
| staff-only | platform/en/challenge 0555 | link | 1 | PL-E07 | unchanged | ok |
| staff-only | platform/en/challenge 0555 | dangling link | 1 | PL-E07 | unchanged | ok |
| staff-only | platform/en/challenge 0444 | nothing | 1 | cannot tell | unchanged | ok |
| staff-only | platform/en/challenge 0444 | folder | 1 | reason 4 | unchanged | ok |
| staff-only | platform/en/challenge 0444 | file | 1 | cannot tell | unchanged | ok |
| staff-only | platform/en/challenge 0444 | link | 1 | PL-E07 | unchanged | ok |
| staff-only | platform/en/challenge 0444 | dangling link | 1 | PL-E07 | unchanged | ok |
| staff-only | platform/en/challenge 0111 | nothing | 1 | reason 4 | unchanged | ok |
| staff-only | platform/en/challenge 0111 | folder | 1 | reason 4 | unchanged | ok |
| staff-only | platform/en/challenge 0111 | file | 1 | reason 4 | unchanged | ok |
| staff-only | platform/en/challenge 0111 | link | 1 | reason 4 | unchanged | ok |
| staff-only | platform/en/challenge 0111 | dangling link | 1 | reason 4 | unchanged | ok |
| staff-only | platform/en/challenge 0000 | nothing | 1 | reason 4 | unchanged | ok |
| staff-only | platform/en/challenge 0000 | folder | 1 | reason 4 | unchanged | ok |
| staff-only | platform/en/challenge 0000 | file | 1 | reason 4 | unchanged | ok |
| staff-only | platform/en/challenge 0000 | link | 1 | reason 4 | unchanged | ok |
| staff-only | platform/en/challenge 0000 | dangling link | 1 | reason 4 | unchanged | ok |
| dist | platform/en/challenge no folder | nothing | 0 | created | changed | ok |
| dist | platform/en/challenge 0755 | nothing | 0 | created | changed | ok |
| dist | platform/en/challenge 0755 | folder | 1 | exists | unchanged | ok |
| dist | platform/en/challenge 0755 | file | 1 | exists | unchanged | ok |
| dist | platform/en/challenge 0755 | link | 1 | exists | unchanged | ok |
| dist | platform/en/challenge 0755 | dangling link | 1 | exists | unchanged | ok |
| dist | platform/en/challenge 0555 | nothing | 3 | not written | unchanged | ok |
| dist | platform/en/challenge 0555 | folder | 1 | exists | unchanged | ok |
| dist | platform/en/challenge 0555 | file | 1 | exists | unchanged | ok |
| dist | platform/en/challenge 0555 | link | 1 | exists | unchanged | ok |
| dist | platform/en/challenge 0555 | dangling link | 1 | exists | unchanged | ok |
| dist | platform/en/challenge 0444 | nothing | 1 | cannot tell | unchanged | ok |
| dist | platform/en/challenge 0444 | folder | 1 | cannot tell | unchanged | ok |
| dist | platform/en/challenge 0444 | file | 1 | cannot tell | unchanged | ok |
| dist | platform/en/challenge 0444 | link | 1 | cannot tell | unchanged | ok |
| dist | platform/en/challenge 0444 | dangling link | 1 | cannot tell | unchanged | ok |
| dist | platform/en/challenge 0111 | nothing | 1 | reason 4 | unchanged | ok |
| dist | platform/en/challenge 0111 | folder | 1 | reason 4 | unchanged | ok |
| dist | platform/en/challenge 0111 | file | 1 | reason 4 | unchanged | ok |
| dist | platform/en/challenge 0111 | link | 1 | reason 4 | unchanged | ok |
| dist | platform/en/challenge 0111 | dangling link | 1 | reason 4 | unchanged | ok |
| dist | platform/en/challenge 0000 | nothing | 1 | reason 4 | unchanged | ok |
| dist | platform/en/challenge 0000 | folder | 1 | reason 4 | unchanged | ok |
| dist | platform/en/challenge 0000 | file | 1 | reason 4 | unchanged | ok |
| dist | platform/en/challenge 0000 | link | 1 | reason 4 | unchanged | ok |
| dist | platform/en/challenge 0000 | dangling link | 1 | reason 4 | unchanged | ok |
| staff-only | platform/en 0755 | nothing | 0 | created | changed | ok |
| staff-only | platform/en 0555 | nothing | 3 | not written | unchanged | ok |
| staff-only | platform/en 0444 | nothing | 1 | cannot tell | unchanged | ok |
| staff-only | platform/en 0111 | nothing | 1 | reason 4 | unchanged | ok |
| staff-only | platform/en 0000 | nothing | 1 | reason 4 | unchanged | ok |

57 cells, 0 not ok

### 每一次執行的原文

```text
Node v24.22.3, darwin, uid 501, pnpm in a clone

# platform/en/challenge no folder, target: nothing
$ pnpm --silent create:translation --name staff-only --locale en
exit 0
stdout: ✓ Translation skeleton created:
  platform/en/challenge/staff-only/index.md
Translate it, then delete its TODO paragraph. Links and images are copied as written: a relative one with no counterpart in platform/en/ fails the build, and an absolute one still opens the primary locale's page.
✓ Regenerated platform/public/_redirects.
stderr: (empty)
platform/ and the links' target: changed

# platform/en/challenge 0755, target: nothing
$ pnpm --silent create:translation --name staff-only --locale en
exit 0
stdout: ✓ Translation skeleton created:
  platform/en/challenge/staff-only/index.md
Translate it, then delete its TODO paragraph. Links and images are copied as written: a relative one with no counterpart in platform/en/ fails the build, and an absolute one still opens the primary locale's page.
✓ Regenerated platform/public/_redirects.
stderr: (empty)
platform/ and the links' target: changed

# platform/en/challenge 0755, target: folder
$ pnpm --silent create:translation --name staff-only --locale en
exit 1
stdout: (empty)
stderr: Error: Translation already exists: platform/en/challenge/staff-only
platform/ and the links' target: unchanged

# platform/en/challenge 0755, target: file
$ pnpm --silent create:translation --name staff-only --locale en
exit 1
stdout: (empty)
stderr: Error: Translation already exists: platform/en/challenge/staff-only
platform/ and the links' target: unchanged

# platform/en/challenge 0755, target: link
$ pnpm --silent create:translation --name staff-only --locale en
exit 1
stdout: (empty)
stderr: PL-E07: these paths are symbolic links where the build looks for pages; replace each with the file or folder itself:
  "platform/en/challenge/staff-only"
platform/ and the links' target: unchanged

# platform/en/challenge 0755, target: dangling link
$ pnpm --silent create:translation --name staff-only --locale en
exit 1
stdout: (empty)
stderr: PL-E07: these paths are symbolic links where the build looks for pages; replace each with the file or folder itself:
  "platform/en/challenge/staff-only"
platform/ and the links' target: unchanged

# platform/en/challenge 0555, target: nothing
$ pnpm --silent create:translation --name staff-only --locale en
exit 3
stdout: (empty)
stderr: Error: platform/en/challenge/staff-only/index.md could not be written (EACCES). If platform/en/challenge/staff-only/ exists now, this run made it: delete it, fix the cause and run the command again.
platform/ and the links' target: unchanged

# platform/en/challenge 0555, target: folder
$ pnpm --silent create:translation --name staff-only --locale en
exit 1
stdout: (empty)
stderr: Error: Translation already exists: platform/en/challenge/staff-only
platform/ and the links' target: unchanged

# platform/en/challenge 0555, target: file
$ pnpm --silent create:translation --name staff-only --locale en
exit 1
stdout: (empty)
stderr: Error: Translation already exists: platform/en/challenge/staff-only
platform/ and the links' target: unchanged

# platform/en/challenge 0555, target: link
$ pnpm --silent create:translation --name staff-only --locale en
exit 1
stdout: (empty)
stderr: PL-E07: these paths are symbolic links where the build looks for pages; replace each with the file or folder itself:
  "platform/en/challenge/staff-only"
platform/ and the links' target: unchanged

# platform/en/challenge 0555, target: dangling link
$ pnpm --silent create:translation --name staff-only --locale en
exit 1
stdout: (empty)
stderr: PL-E07: these paths are symbolic links where the build looks for pages; replace each with the file or folder itself:
  "platform/en/challenge/staff-only"
platform/ and the links' target: unchanged

# platform/en/challenge 0444, target: nothing
$ pnpm --silent create:translation --name staff-only --locale en
exit 1
stdout: (empty)
stderr: Error: Could not check for an existing translation (EACCES): platform/en/challenge/staff-only. Fix the cause, such as a missing permission on it or on the folders above it, then run the command again.
platform/ and the links' target: unchanged

# platform/en/challenge 0444, target: folder
$ pnpm --silent create:translation --name staff-only --locale en
exit 1
stdout: (empty)
stderr: Error: EACCES: permission denied, scandir '<clone>/platform/en/challenge/staff-only'
platform/ and the links' target: unchanged

# platform/en/challenge 0444, target: file
$ pnpm --silent create:translation --name staff-only --locale en
exit 1
stdout: (empty)
stderr: Error: Could not check for an existing translation (EACCES): platform/en/challenge/staff-only. Fix the cause, such as a missing permission on it or on the folders above it, then run the command again.
platform/ and the links' target: unchanged

# platform/en/challenge 0444, target: link
$ pnpm --silent create:translation --name staff-only --locale en
exit 1
stdout: (empty)
stderr: PL-E07: these paths are symbolic links where the build looks for pages; replace each with the file or folder itself:
  "platform/en/challenge/staff-only"
platform/ and the links' target: unchanged

# platform/en/challenge 0444, target: dangling link
$ pnpm --silent create:translation --name staff-only --locale en
exit 1
stdout: (empty)
stderr: PL-E07: these paths are symbolic links where the build looks for pages; replace each with the file or folder itself:
  "platform/en/challenge/staff-only"
platform/ and the links' target: unchanged

# platform/en/challenge 0111, target: nothing
$ pnpm --silent create:translation --name staff-only --locale en
exit 1
stdout: (empty)
stderr: Error: EACCES: permission denied, scandir '<clone>/platform/en/challenge'
platform/ and the links' target: unchanged

# platform/en/challenge 0111, target: folder
$ pnpm --silent create:translation --name staff-only --locale en
exit 1
stdout: (empty)
stderr: Error: EACCES: permission denied, scandir '<clone>/platform/en/challenge'
platform/ and the links' target: unchanged

# platform/en/challenge 0111, target: file
$ pnpm --silent create:translation --name staff-only --locale en
exit 1
stdout: (empty)
stderr: Error: EACCES: permission denied, scandir '<clone>/platform/en/challenge'
platform/ and the links' target: unchanged

# platform/en/challenge 0111, target: link
$ pnpm --silent create:translation --name staff-only --locale en
exit 1
stdout: (empty)
stderr: Error: EACCES: permission denied, scandir '<clone>/platform/en/challenge'
platform/ and the links' target: unchanged

# platform/en/challenge 0111, target: dangling link
$ pnpm --silent create:translation --name staff-only --locale en
exit 1
stdout: (empty)
stderr: Error: EACCES: permission denied, scandir '<clone>/platform/en/challenge'
platform/ and the links' target: unchanged

# platform/en/challenge 0000, target: nothing
$ pnpm --silent create:translation --name staff-only --locale en
exit 1
stdout: (empty)
stderr: Error: EACCES: permission denied, scandir '<clone>/platform/en/challenge'
platform/ and the links' target: unchanged

# platform/en/challenge 0000, target: folder
$ pnpm --silent create:translation --name staff-only --locale en
exit 1
stdout: (empty)
stderr: Error: EACCES: permission denied, scandir '<clone>/platform/en/challenge'
platform/ and the links' target: unchanged

# platform/en/challenge 0000, target: file
$ pnpm --silent create:translation --name staff-only --locale en
exit 1
stdout: (empty)
stderr: Error: EACCES: permission denied, scandir '<clone>/platform/en/challenge'
platform/ and the links' target: unchanged

# platform/en/challenge 0000, target: link
$ pnpm --silent create:translation --name staff-only --locale en
exit 1
stdout: (empty)
stderr: Error: EACCES: permission denied, scandir '<clone>/platform/en/challenge'
platform/ and the links' target: unchanged

# platform/en/challenge 0000, target: dangling link
$ pnpm --silent create:translation --name staff-only --locale en
exit 1
stdout: (empty)
stderr: Error: EACCES: permission denied, scandir '<clone>/platform/en/challenge'
platform/ and the links' target: unchanged

# platform/en/challenge no folder, target: nothing
$ pnpm --silent create:translation --name dist --locale en
exit 0
stdout: ✓ Translation skeleton created:
  platform/en/challenge/dist/index.md
Translate it, then delete its TODO paragraph. Links and images are copied as written: a relative one with no counterpart in platform/en/ fails the build, and an absolute one still opens the primary locale's page.
✓ Regenerated platform/public/_redirects.
stderr: (empty)
platform/ and the links' target: changed

# platform/en/challenge 0755, target: nothing
$ pnpm --silent create:translation --name dist --locale en
exit 0
stdout: ✓ Translation skeleton created:
  platform/en/challenge/dist/index.md
Translate it, then delete its TODO paragraph. Links and images are copied as written: a relative one with no counterpart in platform/en/ fails the build, and an absolute one still opens the primary locale's page.
✓ Regenerated platform/public/_redirects.
stderr: (empty)
platform/ and the links' target: changed

# platform/en/challenge 0755, target: folder
$ pnpm --silent create:translation --name dist --locale en
exit 1
stdout: (empty)
stderr: Error: Translation already exists: platform/en/challenge/dist
platform/ and the links' target: unchanged

# platform/en/challenge 0755, target: file
$ pnpm --silent create:translation --name dist --locale en
exit 1
stdout: (empty)
stderr: Error: Translation already exists: platform/en/challenge/dist
platform/ and the links' target: unchanged

# platform/en/challenge 0755, target: link
$ pnpm --silent create:translation --name dist --locale en
exit 1
stdout: (empty)
stderr: Error: Translation already exists: platform/en/challenge/dist
platform/ and the links' target: unchanged

# platform/en/challenge 0755, target: dangling link
$ pnpm --silent create:translation --name dist --locale en
exit 1
stdout: (empty)
stderr: Error: Translation already exists: platform/en/challenge/dist
platform/ and the links' target: unchanged

# platform/en/challenge 0555, target: nothing
$ pnpm --silent create:translation --name dist --locale en
exit 3
stdout: (empty)
stderr: Error: platform/en/challenge/dist/index.md could not be written (EACCES). If platform/en/challenge/dist/ exists now, this run made it: delete it, fix the cause and run the command again.
platform/ and the links' target: unchanged

# platform/en/challenge 0555, target: folder
$ pnpm --silent create:translation --name dist --locale en
exit 1
stdout: (empty)
stderr: Error: Translation already exists: platform/en/challenge/dist
platform/ and the links' target: unchanged

# platform/en/challenge 0555, target: file
$ pnpm --silent create:translation --name dist --locale en
exit 1
stdout: (empty)
stderr: Error: Translation already exists: platform/en/challenge/dist
platform/ and the links' target: unchanged

# platform/en/challenge 0555, target: link
$ pnpm --silent create:translation --name dist --locale en
exit 1
stdout: (empty)
stderr: Error: Translation already exists: platform/en/challenge/dist
platform/ and the links' target: unchanged

# platform/en/challenge 0555, target: dangling link
$ pnpm --silent create:translation --name dist --locale en
exit 1
stdout: (empty)
stderr: Error: Translation already exists: platform/en/challenge/dist
platform/ and the links' target: unchanged

# platform/en/challenge 0444, target: nothing
$ pnpm --silent create:translation --name dist --locale en
exit 1
stdout: (empty)
stderr: Error: Could not check for an existing translation (EACCES): platform/en/challenge/dist. Fix the cause, such as a missing permission on it or on the folders above it, then run the command again.
platform/ and the links' target: unchanged

# platform/en/challenge 0444, target: folder
$ pnpm --silent create:translation --name dist --locale en
exit 1
stdout: (empty)
stderr: Error: Could not check for an existing translation (EACCES): platform/en/challenge/dist. Fix the cause, such as a missing permission on it or on the folders above it, then run the command again.
platform/ and the links' target: unchanged

# platform/en/challenge 0444, target: file
$ pnpm --silent create:translation --name dist --locale en
exit 1
stdout: (empty)
stderr: Error: Could not check for an existing translation (EACCES): platform/en/challenge/dist. Fix the cause, such as a missing permission on it or on the folders above it, then run the command again.
platform/ and the links' target: unchanged

# platform/en/challenge 0444, target: link
$ pnpm --silent create:translation --name dist --locale en
exit 1
stdout: (empty)
stderr: Error: Could not check for an existing translation (EACCES): platform/en/challenge/dist. Fix the cause, such as a missing permission on it or on the folders above it, then run the command again.
platform/ and the links' target: unchanged

# platform/en/challenge 0444, target: dangling link
$ pnpm --silent create:translation --name dist --locale en
exit 1
stdout: (empty)
stderr: Error: Could not check for an existing translation (EACCES): platform/en/challenge/dist. Fix the cause, such as a missing permission on it or on the folders above it, then run the command again.
platform/ and the links' target: unchanged

# platform/en/challenge 0111, target: nothing
$ pnpm --silent create:translation --name dist --locale en
exit 1
stdout: (empty)
stderr: Error: EACCES: permission denied, scandir '<clone>/platform/en/challenge'
platform/ and the links' target: unchanged

# platform/en/challenge 0111, target: folder
$ pnpm --silent create:translation --name dist --locale en
exit 1
stdout: (empty)
stderr: Error: EACCES: permission denied, scandir '<clone>/platform/en/challenge'
platform/ and the links' target: unchanged

# platform/en/challenge 0111, target: file
$ pnpm --silent create:translation --name dist --locale en
exit 1
stdout: (empty)
stderr: Error: EACCES: permission denied, scandir '<clone>/platform/en/challenge'
platform/ and the links' target: unchanged

# platform/en/challenge 0111, target: link
$ pnpm --silent create:translation --name dist --locale en
exit 1
stdout: (empty)
stderr: Error: EACCES: permission denied, scandir '<clone>/platform/en/challenge'
platform/ and the links' target: unchanged

# platform/en/challenge 0111, target: dangling link
$ pnpm --silent create:translation --name dist --locale en
exit 1
stdout: (empty)
stderr: Error: EACCES: permission denied, scandir '<clone>/platform/en/challenge'
platform/ and the links' target: unchanged

# platform/en/challenge 0000, target: nothing
$ pnpm --silent create:translation --name dist --locale en
exit 1
stdout: (empty)
stderr: Error: EACCES: permission denied, scandir '<clone>/platform/en/challenge'
platform/ and the links' target: unchanged

# platform/en/challenge 0000, target: folder
$ pnpm --silent create:translation --name dist --locale en
exit 1
stdout: (empty)
stderr: Error: EACCES: permission denied, scandir '<clone>/platform/en/challenge'
platform/ and the links' target: unchanged

# platform/en/challenge 0000, target: file
$ pnpm --silent create:translation --name dist --locale en
exit 1
stdout: (empty)
stderr: Error: EACCES: permission denied, scandir '<clone>/platform/en/challenge'
platform/ and the links' target: unchanged

# platform/en/challenge 0000, target: link
$ pnpm --silent create:translation --name dist --locale en
exit 1
stdout: (empty)
stderr: Error: EACCES: permission denied, scandir '<clone>/platform/en/challenge'
platform/ and the links' target: unchanged

# platform/en/challenge 0000, target: dangling link
$ pnpm --silent create:translation --name dist --locale en
exit 1
stdout: (empty)
stderr: Error: EACCES: permission denied, scandir '<clone>/platform/en/challenge'
platform/ and the links' target: unchanged

# platform/en 0755, target: nothing
$ pnpm --silent create:translation --name staff-only --locale en
exit 0
stdout: ✓ Translation skeleton created:
  platform/en/challenge/staff-only/index.md
Translate it, then delete its TODO paragraph. Links and images are copied as written: a relative one with no counterpart in platform/en/ fails the build, and an absolute one still opens the primary locale's page.
✓ Regenerated platform/public/_redirects.
stderr: (empty)
platform/ and the links' target: changed

# platform/en 0555, target: nothing
$ pnpm --silent create:translation --name staff-only --locale en
exit 3
stdout: (empty)
stderr: Error: platform/en/challenge/staff-only/index.md could not be written (EACCES). If platform/en/challenge/staff-only/ exists now, this run made it: delete it, fix the cause and run the command again.
platform/ and the links' target: unchanged

# platform/en 0444, target: nothing
$ pnpm --silent create:translation --name staff-only --locale en
exit 1
stdout: (empty)
stderr: Error: Could not check for an existing translation (EACCES): platform/en/challenge/staff-only. Fix the cause, such as a missing permission on it or on the folders above it, then run the command again.
platform/ and the links' target: unchanged

# platform/en 0111, target: nothing
$ pnpm --silent create:translation --name staff-only --locale en
exit 1
stdout: (empty)
stderr: Error: EACCES: permission denied, scandir '<clone>/platform/en'
platform/ and the links' target: unchanged

# platform/en 0000, target: nothing
$ pnpm --silent create:translation --name staff-only --locale en
exit 1
stdout: (empty)
stderr: Error: EACCES: permission denied, scandir '<clone>/platform/en'
platform/ and the links' target: unchanged
```
