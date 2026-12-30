# T-0101：mutation 的逐項清單

日期：2026-12-30。程式是 code review 修正之後的版本（`scripts/` 與 `654ea96` 相同），macOS、Node 24。腳本是 [`mutate-T-0101.py`](mutate-T-0101.py)：四份拋棄式複本，**每一份先確認沒有改時全綠**，再每次改壞一處、執行應該發現的測試檔、改回來。一出現失敗就停，所以「抓到的案例」是第一個變紅的。

**結果**：64 種都變紅，沒有存活，也沒有套用失敗。第一輪在 `114ba04` 跑過前 52 種，也全部變紅；第 52～54、63 項是 code review 之後補的；第 55～62 項是第二十四次會議之後補的，在 `474232a` 跑（同樣先確認三份複本沒改時全綠），其中 55、56、60、61 由 opus 找到，補測試之前會存活。其餘各項沒有在 `474232a` 重跑。

| # | 改壞的地方 | 結果 | 抓到的案例 |
|---|---|---|---|
| 1 | stat for lstat | red | write-path.test.ts: at the file itself, to a file outside that is there |
| 2 | a slash at the end of the path looked at | red | write-path.test.ts: at the file itself, to a file outside that is there |
| 3 | only the last step looked at | red | write-path.test.ts: at the folder platform: named, whether or not what is below it is there |
| 4 | the first step not looked at | red | write-path.test.ts: at the folder platform: named, whether or not what is below it is there |
| 5 | the root looked at too | red | write-path-commands.test.ts: K7: a range below a link, or itself reached by one: built, and the second run has nothing to do |
| 6 | what cannot be looked at is not there | red | write-path.test.ts: a folder that may not be looked into: the step that failed, and not "nothing is there" |
| 7 | a file in a folder's place goes on | red | write-path.test.ts: a file in the place of a folder, whatever would be below it |
| 8 | the source's text for a made file and the other way round | red | write-path.test.ts: at the file itself, to a file outside that is there |
| 9 | WP2 for a folder above a made file | red | write-path.test.ts: at the folder platform: named, whether or not what is below it is there |
| 10 | WP4 for a source file | red | write-path.test.ts: a folder in the place of a file |
| 11 | a FIFO or folder in a file's place is let through | red | write-path.test.ts: a folder in the place of a file |
| 12 | the inner link is named | red | write-path.test.ts: at the folder platform: named, whether or not what is below it is there |
| 13 | the path printed raw | red | write-path.test.ts: a name with control characters is printed in plain form, quotes and backslashes as they are |
| 14 | name: backslash let through | red | write-path.test.ts: "a\\b" is refused |
| 15 | name: NUL let through | red | write-path.test.ts: "x\u0000y" is refused |
| 16 | name: drive letter let through | red | write-path.test.ts: "C:foo" is refused |
| 17 | name: drive letter in upper case only | red | write-path.test.ts: "c:" is refused |
| 18 | name: a colon anywhere refused | red | write-path.test.ts: "ab:c" is one |
| 19 | name: .. let through | red | write-path.test.ts: ".." is refused |
| 20 | name: empty let through | red | write-path.test.ts: "" is refused |
| 21 | .opt not looked at | red | write-path-commands.test.ts: K5: template.wasm.opt a link, with wasm-opt |
| 22 | template.wasm not looked at | red | write-path-commands.test.ts: K5: template.wasm a link, with wasm-tools |
| 23 | the folder above both said twice | red | write-path-commands.test.ts: K5: .vitepress/wasm a link to a whole one: named once, and no advice to build through it |
| 24 | keygen: template looked at after wasm-pack's output is asked for | red | write-path-commands.test.ts: K5: .vitepress/wasm a link to an empty folder: named once, and no advice to build through it |
| 25 | keygen: template looked at only with --force | red | write-path-commands.test.ts: K5: template.wasm a link to one that is newer, without --force |
| 26 | keygen: module not looked at | red | write-path-commands.test.ts: K1: runtime.wasm a link to a file outside |
| 27 | keygen: module looked at after [skip] | red | write-path-commands.test.ts: K3: a text for the app and one for the module; no last line; another challenge by its name is built |
| 28 | keygen: module looked at after the declaration is written | red | write-path-commands.test.ts: K1: runtime.wasm a link to a file outside |
| 29 | keygen: module looked at after its folder is made | red | write-path-commands.test.ts: K1: the challenge's public folder a link to nothing: no empty folder is made either |
| 30 | keygen: goes on after a refusal | red | write-path-commands.test.ts: K1: runtime.wasm a link to a file outside |
| 31 | keygen: declaration followed as before | red | write-path-commands.test.ts: a link to a declaration outside, with an old field that is not spoken of |
| 32 | keygen: a dangling declaration passed over | red | write-path-commands.test.ts: a link to nothing: not passed over, by its name either |
| 33 | keygen: a folder that cannot be looked into passed over | red | write-path-commands.test.ts: a folder that may not be looked into: not passed over |
| 34 | keygen: the first loop reads through a link | red | write-path-commands.test.ts: a link to a declaration outside, with an old field that is not spoken of |
| 35 | keygen: a last line | red | write-path-commands.test.ts: K1: runtime.wasm a link to a file outside |
| 36 | retype: name not looked at | red | challenge-retype-errors.test.ts: 0012 N53: a name that is not a single folder's, NUL included, is refused before the disk is asked |
| 37 | retype: declaration looked at last, after both writes | red | write-path-commands.test.ts: T1: --difficulty with a linked challenge.yaml, to a declaration outside and to nothing |
| 38 | retype: declaration looked at after the app is written | red | write-path-commands.test.ts: T1: --difficulty with a linked challenge.yaml, to a declaration outside and to nothing |
| 39 | retype: app looked at after it is written | red | write-path-commands.test.ts: T2: a linked app, or src: neither file is changed; --difficulty alone does not ask |
| 40 | retype: app not looked at | red | write-path-commands.test.ts: T2: a linked app, or src: neither file is changed; --difficulty alone does not ask |
| 41 | retype: keygen's files not looked at | red | write-path-commands.test.ts: T3: runtime.wasm a link: --backend stops before the app is changed |
| 42 | retype: keygen's files looked at for --difficulty too | red | write-path-commands.test.ts: T3: runtime.wasm a link: --backend stops before the app is changed |
| 43 | retype: only the template of keygen's files | red | write-path-commands.test.ts: T3: runtime.wasm a link: --backend stops before the app is changed |
| 44 | retype: only the module of keygen's files | red | write-path-commands.test.ts: T3: template.wasm a link: --backend stops before the app is changed |
| 45 | retype: no last line | red | write-path-commands.test.ts: T1: --difficulty with a linked challenge.yaml, to a declaration outside and to nothing |
| 46 | retype: the last line also when keygen fails | red | write-path-commands.test.ts: T3: another language is still refused first; keygen failing for another reason does not say that nothing was changed |
| 47 | retype: exit status 3 | red | write-path-commands.test.ts: T1: --difficulty with a linked challenge.yaml, to a declaration outside and to nothing |
| 48 | create: looked at after the files are written | red | write-path-commands.test.ts: C1: the new challenge's runtime.wasm a link: nothing is written |
| 49 | create: not looked at | red | write-path-commands.test.ts: C1: the new challenge's runtime.wasm a link: nothing is written |
| 50 | create: looked at after git | red | create-challenge-run.test.ts: platform/public a link: status 1, nothing written, keygen not started (0012 N52) |
| 51 | create: without Error: | red | write-path-commands.test.ts: C1: the new challenge's runtime.wasm a link: nothing is written |
| 52 | create: looked at before the layout check | red | write-path-commands.test.ts: C1: a name that is taken, and the layout, are said first |
| 53 | K4 by itself: module looked at after [skip] | red | write-path-commands.test.ts: K4: a link to a module that is newer than everything |
| 54 | keygen: the refusals of a challenge one at a time | red | write-path-commands.test.ts: K3: a text for the app and one for the module; no last line; another challenge by its name is built |
| 55 | keygen: module not looked at with --force | red | write-path-commands.test.ts: K1: the same with --force |
| 56 | keygen: module not looked at for a challenge that is named | red | write-path-commands.test.ts: K1: the same with the challenge named: ["x"]; the others are not touched |
| 57 | keygen: wasm-pack's folders not looked at before the advice | red | write-path-commands.test.ts: K5: where wasm-pack would write, virtual-fs a link to an empty folder: no advice to build through it |
| 58 | keygen: only virtual-fs looked at before the advice | red | write-path-commands.test.ts: K5: where wasm-pack would write, asgi-bridge a link, and no virtual-fs yet: no advice to build through it |
| 59 | keygen: the folders themselves taken for files | red | write-path-commands.test.ts: K5: with no link, a missing output of wasm-pack is said as before |
| 60 | retype: nothing refused from fastapi to flask | red | write-path-commands.test.ts: T3: from fastapi to flask, and with --difficulty beside --backend, the same |
| 61 | retype: nothing refused with --difficulty beside it | red | write-path-commands.test.ts: T3: from fastapi to flask, and with --difficulty beside --backend, the same |
| 62 | retype: keygen started where the script lies | red | write-path-commands.test.ts: T3: keygen is started in the range that was looked at, not in the one the script lies in |
| 63 | keygen: goes on after the template is refused | red | write-path-commands.test.ts: K5: template.wasm a link, with wasm-tools |
| 64 | create: looked at before the collision | red | write-path-commands.test.ts: C1: a name that is taken, and the layout, are said first |
