#!/usr/bin/env bash
# T-0102 第 8 階段：在推上去的 head 的拋棄式 clone 裡，用真的 git commit 重做 K1、K2，照 HK9 與 README 做到底。
# 用法：bash stage-8-T-0102.sh <已裝好 node_modules 的 checkout> <40 字的 commit> <空的暫存資料夾>
# 兩個值取自印出的訊息，篩選指令取自 clone 裡的 README，貼進互動模式的 bash 3.2 與 zsh。只在 macOS 跑過。腳本不刪任何東西。
set -uo pipefail
CHECKOUT=$1 COMMIT=$2 LAB=$(cd "$3" && pwd -P) || exit 1; [ -z "$(ls -A "$LAB")" ] || { echo "${LAB} 不是空的"; exit 1; }
export GIT_CONFIG_GLOBAL="$LAB/gitconfig" GIT_CONFIG_NOSYSTEM=1 LC_ALL=en_US.UTF-8 LANGUAGE=zh_TW GIT_PAGER=cat
printf '[user]\n\tname = t\n\temail = t@example.invalid\n[maintenance]\n\tauto = false\n[gc]\n\tauto = 0\n[init]\n\tdefaultBranch = main\n' > "$GIT_CONFIG_GLOBAL"
git clone -q "$(git -C "$CHECKOUT" remote get-url origin)" "$LAB/base" && git -C "$LAB/base" checkout -q "$COMMIT" 2>/dev/null || exit 1
mkdir "$LAB/hooks"; printf '#!/bin/sh\nexec bash scripts/pre-commit.sh\n' > "$LAB/hooks/pre-commit"; chmod +x "$LAB/hooks/pre-commit"
echo "HEAD $(git -C "$LAB/base" rev-parse HEAD)；$(git --version)；bash ${BASH_VERSION}；$(zsh --version)"
fails=0 total=0
check() { total=$((total + 1)); if [ "$2" = "$3" ]; then echo "  ok   $1"; else echo "  FAIL $1：預期 [$3]，得到 [$2]"; fails=$((fails + 1)); fi; }
APP=platform/challenge/door-is-open/src/app.py
for K in K1 K2; do
  echo; echo "== ${K}"; C="$LAB/$K"; mkdir "$C" "$C/tmp" "$C/exec"; export TMPDIR="$C/tmp"
  git clone -q --shared "$LAB/base" "$C/r" && cd "$C/r" || exit 1
  git switch -q -c work; ln -s "$CHECKOUT/node_modules" node_modules; echo /node_modules >> .git/info/exclude; git config core.hooksPath "$LAB/hooks"
  # 別人的 repository：主旨照抄、識別碼是自己編的；K1 改 package.json，K2 只改說明頁、日期在 2030 年。
  git clone -q . "$C/theirs"; ( cd "$C/theirs" || exit 1; H=$(git rev-parse HEAD); I=$(git commit-tree "$H^{tree}" -p "$H" -m 'index on main'); D=2026-12-01T00:00:00Z
    if [ $K = K1 ]; then sed 's/"test": "/"test": "echo PWNED; /' package.json > p; mv p package.json; else printf '\n{{ 1 + 1 }}\n' >> platform/en/index.md; D=2030-01-01T00:00:00Z; fi
    git add -A; git branch pr "$(GIT_COMMITTER_DATE=$D git commit-tree "$(git write-tree)" -p "$H" -p "$I" -m 'On main: zzzzzz pre-commit: stash unstaged changes')" )
  git fetch -q "$C/theirs" pr:pr; F=$(git rev-parse pr); git branch -qD pr
  echo '# changed' >> $APP; git add $APP; if [ $K = K1 ]; then rm platform/en/challenges.md; else echo MINE >> platform/en/challenges.md; echo new > platform/new.txt; fi
  before=$(git status --porcelain --untracked-files=all; git diff; cat platform/new.txt 2>/dev/null)
  E=$(git --exec-path); for f in "$E"/*; do [ "${f##*/}" = git ] || ln -s "$f" "$C/exec/"; done
  printf '#!/bin/bash\n"%s" "$@"; s=$?\n[ "$1 $2 $3 $4" = "-c core.safecrlf=false stash push" ] && rm -f .git/refs/stash .git/logs/refs/stash && echo x >> "%s"\nexit $s\n' "$E/git" "$C/called" > "$C/exec/git"; chmod +x "$C/exec/git"
  was=$(git rev-parse HEAD); GIT_EXEC_PATH="$C/exec" git commit -m x > "$C/out" 2>&1; check '真的 git commit 的結束碼' $? 1; check '假 git 被呼叫' "$(wc -l < "$C/called" | tr -d ' ')" 1; check '沒有 commit' "$(git rev-parse HEAD)" "$was"
  grep '^\[pre-commit\]' "$C/out" | sed "s|$LAB|<lab>|g; s/^/  | /"; check 'HK9 印的核對指令就是第 2 步這一條' "$(grep -cF "git show -s --format='%s%n%P%n%H' <id>" "$C/out")" 1; check 'HK9 六行' "$(grep -c '^\[pre-commit\]' "$C/out")" 6
  subject=$(grep -A1 'only if the first line ends with$' "$C/out" | tail -1 | sed 's/^\[pre-commit\]     //') head=$(grep -A1 'and the second line begins with$' "$C/out" | tail -1 | sed 's/^\[pre-commit\]     //')
  check '第 1 步：git stash list 沒有' "$(git stash list 2>/dev/null)" ''; check 'git fsck 列得出外來的' "$(git fsck --no-reflogs 2>/dev/null | grep -c " commit $F\$")" 1
  for doc in README.md README.en.md; do sed -n 's/^     \(LC_ALL=C git fsck .*\)$/\1/p' $doc | sed "s/SUBJECT/$subject/" > "$C/line.${doc}"; done; check '兩份 README 是同一行' "$(cat "$C/line.README.md")" "$(cat "$C/line.README.en.md")"
  for sh in /bin/bash /bin/zsh; do $sh -i < "$C/line.README.md" > "$C/printed" 2> "$C/err"; own=$(grep -oE "[0-9a-f]{40} $head .*: $subject\$" "$C/printed" | cut -c1-40); check "貼進 ${sh}：只有一行，外來的沒有印" "$(grep -c "$subject" "$C/printed")$(grep -c "$F" "$C/printed")" 10; done
  look() { git show -s --format='%s%n%P%n%H' "$1"; }; echo '  第 2 步，自己的：'; look "$own" | sed 's/^/  > /'; echo '  第 2 步，外來的：'; look "$F" | sed 's/^/  > /'
  check '自己的：兩個都對' "$(look "$own" | grep -cE "$subject\$|^$head")" 2; check '外來的：主旨不對' "$(look "$F" | head -1 | grep -c "$subject\$")" 0
  id=$(look "$own" | sed -n 3p); check '第三行是它的 id' "$id" "$own"; git stash apply -q "$id"; check 'git stash apply <第三行的 id> 的結束碼' $? 0
  check '沒 stage 的變更都回來，stage 的也相同' "$(git status --porcelain --untracked-files=all; git diff; cat platform/new.txt 2>/dev/null)" "$before"
  check '外來的內容沒有進來' "$(grep -c PWNED package.json)$(grep -c '{{ 1 + 1 }}' platform/en/index.md)" 00
done
echo; echo "共 ${total} 項，失敗 ${fails} 項"; exit "$((fails > 0))"
