#!/usr/bin/env bash
# 結案重測：候選事項裡優先的幾條，在拋棄式副本。
# 用法：bash measure-close-out.sh <副本：已裝套件、有 .vitepress/wasm、有一個 commit、hook 已裝> <暫存資料夾> [只跑哪幾項，例如 "m1 m5"]
set -uo pipefail
BASE=$1 L=$(cd "$(mktemp -d "$2/measure.XXXXXX")" && pwd -P); trap 'rm -rf "$L"' EXIT
export GIT_CONFIG_NOSYSTEM=1; unset GITHUB_REPOSITORY WXL_EXPECT_UPSTREAM
S='node --experimental-strip-types'
tree() { cp -cR "$BASE" "$L/$1" 2>/dev/null || cp -R "$BASE" "$L/$1"; cd "$L/$1" || exit 1; }
show() { sed "s|$L|<lab>|g" "$1" | grep -v '^$' | cut -c1-260 | tail -"${2:-8}"; }

m1() { tree m1; echo '## M1 改過名的靶場帶 --primary-locale'
  node_modules/.bin/tsx scripts/fork-init.ts --author A --repo a/r --rebrand acme --base /r/ > "$L/o1" 2>&1; echo "B 模式結束碼 $?"
  git add -A; git commit -qm b --no-verify; grep -n 'const siteBase' .vitepress/config.mts
  node_modules/.bin/tsx scripts/fork-init.ts --author A --repo a/r --primary-locale en > "$L/o1" 2>&1; echo "帶 --primary-locale en 的結束碼 $?"
  git status --porcelain; grep -n 'const siteBase' .vitepress/config.mts; git diff -- .vitepress/config.mts | grep '^[-+]'; show "$L/o1" 14
  git add -A; git commit -qm c --no-verify
  node_modules/.bin/tsx scripts/fork-init.ts --author A --repo a/r --host github-pages --primary-locale zh-TW > "$L/o1" 2>&1; echo "再加上 --host github-pages 的結束碼 $?"
  git status --porcelain; git diff -- .vitepress/config.mts | grep '^[-+] *const'; show "$L/o1" 14; }

m2() { tree m2; echo '## M2 資料夾名稱含反斜線'
  cp -R platform/challenge/door-is-open 'platform/challenge/a\b'; for l in zh-TW en; do cp -R platform/$l/challenge/door-is-open "platform/$l/challenge/a\\b"; done
  sed -i.bak 's/^number: .*/number: 99/' 'platform/challenge/a\b/challenge.yaml'; rm 'platform/challenge/a\b/challenge.yaml.bak'
  printf 'app.run()\n' >> 'platform/challenge/a\b/src/app.py'
  git add -A; git commit -m x > "$L/o2" 2>&1; echo "commit 結束碼 $?"; show "$L/o2"
  $S scripts/challenge-validate.ts 'a\b' > "$L/o2" 2>&1; echo "challenge:validate 結束碼 $?"; show "$L/o2" 6
  $S scripts/generate-redirects.ts > "$L/o2" 2>&1; echo "redirects:generate（pnpm build 的一步）結束碼 $?"; show "$L/o2" 4; }

m3() { tree m3; echo '## M3 hook 的 validate 清單在執行中不見（/bin/bash = macOS 的 3.2）'
  git rm -q --cached platform/challenge/door-is-open/src/flag.txt
  # 在讀清單之前刪掉它，等同別的程式清暫存資料夾。
  sed 's|^VALIDATE=()$|rm -f "$WORK/validate"; VALIDATE=()|' scripts/pre-commit.sh > hook-cut.sh
  for sh in /bin/bash; do "$sh" -c 'echo "bash $BASH_VERSION"'; "$sh" scripts/pre-commit.sh > "$L/o3" 2>&1; echo "  原樣：結束碼 $?｜$(show "$L/o3" 1)"; "$sh" hook-cut.sh > "$L/o3" 2>&1; echo "  清單不見：結束碼 $?"; show "$L/o3" 3; done; }

m4() { tree m4; echo '## M4 range.json 是連結，fork:init 沒帶 --site-name 與 --primary-locale'
  printf '{"primaryLocale":"en"}\n' > "$L/outside.json"; ln -s "$L/outside.json" range.json
  node_modules/.bin/tsx scripts/fork-init.ts --author A --repo a/r > "$L/o4" 2>&1; echo "結束碼 $?；輸出提到 range.json 的行數：$(grep -c range.json "$L/o4")"
  $S scripts/generate-redirects.ts > "$L/o4" 2>&1; echo "之後的 redirects:generate 結束碼 $?"; show "$L/o4" 3; }

m5() { tree m5; echo '## M5 assume-unchanged 的檔案'
  git update-index --assume-unchanged platform/en/index.md; echo MINE >> platform/en/index.md; echo other >> platform/zh-TW/index.md
  printf '\n補一句。\n' >> platform/zh-TW/challenge/door-is-open/index.md; git add platform/zh-TW/challenge/door-is-open/index.md
  git commit -m x > "$L/o5" 2>&1; echo "commit 結束碼 $?；我的那一行還在：$(grep -c MINE platform/en/index.md)；另一個未 stage 的改動還在：$(grep -c '^other$' platform/zh-TW/index.md)"; show "$L/o5" 3; }

m6() { tree m6; echo '## M6 小寫的 flag'
  printf 'flag{lower_case}' > platform/challenge/door-is-open/src/flag.txt; git add -A; git commit -m x > "$L/o6" 2>&1; echo "commit 結束碼 $?"; show "$L/o6" 2
  grep -n 'flag{\|FLAG{\|\[A-Z' scripts/challenge-verify-blind.ts | head -5
  node -e 'const src=require("fs").readFileSync("scripts/challenge-verify-blind.ts","utf8"); const m=src.match(/\x27(\^\(FLAG[^\x27]*)\x27/)[1].replace(/\\\\/g,"\\"); console.log("L4 的式子", m, "收 flag{lower_case}？", new RegExp(m).test("flag{lower_case}"), "收 FLAG{UPPER}？", new RegExp(m).test("FLAG{UPPER}"))'; }

m7() { tree m7; echo '## M7 GitHub Pages 專案站，SITE_ORIGIN 少了 /<repo>'
  cat > t.ts <<'T'
import { challengeLink } from './.vitepress/challenge/shortLink.ts'
for (const o of ['https://ada.github.io', 'https://ada.github.io/r']) console.log(o, '→', challengeLink('page', 1, 'door-is-open', 'zh-TW', 'zh-TW', o)?.url)
T
  $S t.ts 2>/dev/null; }

m8() { tree m8; echo '## M8 打錯的旗標'
  for c in challenge-retype challenge-verify generate-redirects; do $S scripts/$c.ts --nope > "$L/o8" 2>&1; echo "$c --nope 結束碼 $?；堆疊行數 $(grep -c '^ *|* *at ' "$L/o8")"; done; }

limit() { perl -e 'alarm shift; exec @ARGV' "$@"; } # 逾時的結束碼是 142
m9() { tree m9; echo '## M9 src/ 裡指回自己的連結（一個、兩個），10 秒上限'
  mkdir -p platform/challenge/door-is-open/src/lib; ln -s . platform/challenge/door-is-open/src/l1
  limit 10 $S scripts/challenge-keygen.ts door-is-open > "$L/o9" 2>&1; echo "一個連結，keygen 結束碼 $?"
  ln -s . platform/challenge/door-is-open/src/l2; limit 10 $S scripts/challenge-keygen.ts door-is-open --force > "$L/o9" 2>&1; echo "兩個連結，keygen 結束碼 $?"
  git add -A; limit 20 git commit -m x > "$L/o9" 2>&1; echo "兩個連結，commit 結束碼 $?"; }

m10() { tree m10; echo '## M10 HEAD 裡 platform/en 是連結，磁碟上是真的資料夾，再改一頁說明頁'
  mkdir other; cp -R platform/en/. other/; git rm -rq --cached platform/en; mv platform/en ../en10; ln -s ../other platform/en; git add -A; git commit -qm link --no-verify
  rm platform/en; mv ../en10 platform/en; mkdir -p platform/en/coverage; echo MINE > platform/en/coverage/mine.txt; git check-ignore platform/en/coverage/mine.txt
  printf '\n補一句。\n' >> platform/zh-TW/challenge/door-is-open/index.md; git add platform/zh-TW/challenge/door-is-open/index.md
  git commit -m x > "$L/o10" 2>&1; echo "commit 結束碼 $?；被忽略的檔案還在：$([ -f platform/en/coverage/mine.txt ] && echo 是 || echo 否)"; show "$L/o10" 4; }

m11() { tree m11; echo '## M11 .fsignore 指名的 flag 改了，keygen 有沒有重做'
  printf 'flag.txt\n' > platform/challenge/door-is-open/src/.fsignore; K="$S scripts/challenge-keygen.ts door-is-open"
  $K --force 2>/dev/null | grep -a '\[' | tail -1; W=$(shasum platform/public/challenge/door-is-open/runtime.wasm); sleep 1; printf 'FLAG{CHANGED_IT}' > platform/challenge/door-is-open/src/flag.txt
  $K 2>/dev/null | grep -a '\[' | tail -1; [ "$W" = "$(shasum platform/public/challenge/door-is-open/runtime.wasm)" ] && echo '模組沒有變'; }

m12() { tree m12; echo '## M12 已下架的題目編號寫成文字，新題目會不會重用'
  mkdir -p .archive/challenge/old; printf 'number: 900\n' > .archive/challenge/old/challenge.yaml; $S scripts/create-challenge.ts --name n1 > "$L/o12" 2>&1; grep '^number' platform/challenge/n1/challenge.yaml
  rm -rf platform/challenge/n1 platform/zh-TW/challenge/n1; printf 'number: "900"\n' > .archive/challenge/old/challenge.yaml; $S scripts/create-challenge.ts --name n1 > "$L/o12" 2>&1; echo "寫成 \"900\" 時結束碼 $?；輸出提到 900 或 old 的行數：$(grep -c '900\|old' "$L/o12")"; grep '^number' platform/challenge/n1/challenge.yaml; }

for m in ${3:-m1 m2 m3 m4 m5 m6 m7 m8 m9 m10 m11 m12}; do ( $m > "$L/$m.out" 2>&1 ) & done; wait
cat "$L"/m?.out "$L"/m1?.out 2>/dev/null
