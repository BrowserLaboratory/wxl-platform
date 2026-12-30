#!/usr/bin/env bash
# T-0100 第 8 階段：在推上去的 head 的拋棄式 clone 裡，用真的 git commit 執行。
# 用法：bash stage-8-T-0100.sh <已裝好 node_modules 的 checkout> <40 字的 commit> <空的暫存資料夾>
# 每一案用自己的新資料夾（<暫存資料夾>/<編號>），腳本不刪任何東西；跑完由執行的人清掉那個暫存資料夾。
# node_modules 是連結，寫進 .git/info/exclude。hook 由 core.hooksPath 掛上。
set -uo pipefail
CHECKOUT=$1 HEAD_ID=$2 LAB=$(cd "$3" && pwd -P) || exit 1
[ -z "$(ls -A "$LAB")" ] || { echo "$LAB 不是空的"; exit 1; }
export GIT_CONFIG_GLOBAL="$LAB/gitconfig" GIT_CONFIG_NOSYSTEM=1 LC_ALL=C
printf '[user]\n\tname = t\n\temail = t@example.invalid\n[maintenance]\n\tauto = false\n[gc]\n\tauto = 0\n[advice]\n\tdetachedHead = false\n[init]\n\tdefaultBranch = main\n' > "$GIT_CONFIG_GLOBAL"
BASE="$LAB/base"
git clone -q "$(git -C "$CHECKOUT" remote get-url origin)" "$BASE" && git -C "$BASE" checkout -q "$HEAD_ID" || exit 1
mkdir "$LAB/hooks"; printf '#!/bin/sh\nexec bash scripts/pre-commit.sh\n' > "$LAB/hooks/pre-commit"; chmod +x "$LAB/hooks/pre-commit"
echo "HEAD $(git -C "$BASE" rev-parse HEAD)；$(git --version)；node $(node --version)；bash $BASH_VERSION；$(uname -s)"
R=platform/public/_redirects fails=0 total=0 number=0
check() { total=$((total + 1)); if [ "$2" = "$3" ]; then echo "  ok   $1"; else echo "  FAIL $1：預期 [$3]，得到 [$2]"; fails=$((fails + 1)); fi; }
has() { check "$1" "$(if [ "${OUT#*"$2"}" != "$OUT" ]; then echo 有; else echo 沒有; fi)" 有; }
hasnt() { check "$1" "$(if [ "${OUT#*"$2"}" != "$OUT" ]; then echo 有; else echo 沒有; fi)" 沒有; }
fresh() { # 一個新的資料夾：r 是靶場，tmp 給 hook，out 在靶場外
  number=$((number + 1)); CASE="$LAB/$number"; mkdir "$CASE" "$CASE/tmp" "$CASE/out" "$CASE/exec"; export TMPDIR="$CASE/tmp"
  git clone -q --shared "$BASE" "$CASE/r" && cd "$CASE/r" || exit 1
  git switch -q -c work; ln -s "$CHECKOUT/node_modules" node_modules; echo /node_modules >> .git/info/exclude
  git config core.hooksPath "$LAB/hooks"; echo OUTSIDE > "$CASE/out/file"
  X=(GIT_EXEC_PATH="$CASE/exec" git commit -m x); echo; echo "== $1"
}
APP=$(git -C "$BASE" ls-files 'platform/challenge/*/src/app.py' | head -1)
NOTE=$(git -C "$BASE" ls-files 'platform/en/*.md' | grep -v challenge | head -1)
PAGE=$(git -C "$BASE" ls-files 'platform/en/*.md' | grep -v challenge | sed -n 2p)
OTHER=$(git -C "$BASE" ls-files 'platform/zh-TW/*.md' | grep -v challenge | head -1)
edit() { echo '# changed' >> "$APP"; git add "$APP"; }
work() { echo unstaged >> "$NOTE"; rm "$OTHER"; echo new > platform/new.txt; }
# index、git status，以及工作目錄每個檔案的型別、權限、連結目標與位元組
tree() { git ls-files -s; git status --porcelain=v1 --untracked-files=all; find . -path ./.git -prune -o -path ./node_modules -prune -o \( -type f -o -type l \) -print | sort | while read -r f; do ls -ld "$f" | cut -c1-10; if [ -L "$f" ]; then readlink "$f"; else cksum < "$f"; fi; done; }
commit() { local was; was=$(git rev-parse HEAD); OUT=$(env "$@" 2>&1); [ "$(git rev-parse HEAD)" = "$was" ] && DONE=no || DONE=yes; printf '%s\n' "$OUT" | grep -v 'ExperimentalWarning\|trace-warnings' | cut -c1-330 | sed 's/^/  | /' | head -8; }
P1='-c core.safecrlf=false stash push --keep-index --include-untracked --quiet -m ' P2=" pre-commit: stash unstaged changes -- platform/ :(exclude)$R"
# 經由 GIT_EXEC_PATH 的 git：hook 的 push（識別碼是任意六個字元，其他參數完整相同）才動手，留下標記
fake() { # <之前> <代替，或空白> <之後> [還原之後]
  local exec; exec=$(git --exec-path); : > "$CASE/called"
  for f in "$exec"/*; do [ "${f##*/}" = git ] || ln -s "$f" "$CASE/exec/"; done
  { echo '#!/bin/bash'
    printf 'case "$*" in\n%q??????%q) echo called >> %q; %s\n  %s\n  s=0; %q "$@" || s=$?; %s; exit $s ;;\n' "$P1" "$P2" "$CASE/called" "$1" "$2" "$exec/git" "$3"
    [ -z "${4:-}" ] || printf '"restore --source="*) s=0; %q "$@" || s=$?; %s; exit $s ;;\n' "$exec/git" "$4"
    printf 'esac\nexec %q "$@"\n' "$exec/git"; } > "$CASE/exec/git"; chmod +x "$CASE/exec/git"
}
called() { check '假 git 被呼叫' "$(wc -l < "$CASE/called" | tr -d ' ')" 1; }
kept() { ls "$CASE/tmp" | wc -l | tr -d ' '; }
subjects() { git stash list --format=%gs 2>/dev/null | sed -E 's/^On work: //; s/^[A-Za-z0-9]{6} (pre-commit:)/<id> \1/' | tr '\n' '|'; }
HK9='[pre-commit] ✗ The hook started git stash push for your unstaged changes under platform/ other than platform/public/_redirects and then found no stash entry of its own, so it put nothing back;'
COPIES="The hook's copies of the regular files among those changes are in " NONE='The hook has no copies of them.'
E07='PL-E07: these paths are symbolic links where the build looks for pages; replace each with the file or folder itself:'

fresh '對照：沒有壞掉，commit 成立'; edit; work; fake : '' :; commit "${X[@]}"; called; check 'commit 成立' "$DONE" yes; hasnt '沒有 HK9' "$HK9"
check '沒 stage 的變更都在' "$(git status --porcelain --untracked-files=all | sort | tr '\n' '|')" "$(printf '%s\n' " M $NOTE" " D $OTHER" '?? platform/new.txt' | sort | tr '\n' '|')"; check '沒有多的 stash' "$(subjects)" ''; check '沒有留下資料夾' "$(kept)" 0

for how in 亂碼 讀不到; do
  fresh "L35 refs/stash $how，照訊息做到底"
  for i in 1 2; do echo "old$i" >> "$NOTE"; GIT_COMMITTER_DATE="2020-01-0$i 00:00:00 +0000" git stash push -q -m 'pre-commit: stash unstaged changes'; git stash drop -q; done
  edit; work; before=$(tree)
  case $how in 亂碼) fake : '' 'echo garbage > .git/refs/stash' ;; *) fake : '' 'chmod 000 .git/refs/stash' ;; esac
  commit "${X[@]}"; called; check '沒有 commit' "$DONE" no; has HK9 "$HK9"; has '有備份的結尾' "$COPIES"
  check '變更真的不在' "$(git status --porcelain --untracked-files=all | grep -cv '^M  ')" 0
  raw=$(printf '%s\n' "$OUT" | sed -n 's/.*among those changes are in \(.*\); nothing else.*/\1/p'); check '備份的內容' "$(tail -1 "$raw/$NOTE")$(cat "$raw/platform/new.txt")" unstagednew
  check '第一步：git stash list 是空的' "$(git stash list 2>/dev/null)" ''
  own=''; n=0
  for id in $(git fsck --no-reflogs 2>/dev/null | awk '/ commit /{print $NF}'); do
    line=$(git show -s --format='%ci %s' "$id")
    case $line in *'pre-commit: stash unstaged changes') n=$((n + 1)); echo "  > $line"; case $line in 2020-*) ;; *) own=$id ;; esac ;; esac
  done
  check '第二步：git fsck 列出三個同主旨的' "$n" 3
  check '第二步：git show 看得到這一次的變更' "$(git show --format='%ci %s' "$own" | grep -cE '^[+]+unstaged$')" 1
  git stash apply -q "$own"; check '第三步：git stash apply 的結束碼' $? 0
  check '全部逐位元組回來，index 也相同' "$(tree)" "$before"
done

fresh 'L35 只有刪除'; edit; rm "$OTHER"; fake : '' 'mv .git/refs/stash .git/aside'; commit "${X[@]}"; called; check '沒有 commit' "$DONE" no; has HK9 "$HK9"; has '沒有備份的結尾' "$NONE"; check '沒有留下資料夾' "$(kept)" 0
fresh 'L35 push 什麼都沒收'; edit; work; fake : 'exit 0' :; commit "${X[@]}"; called; check 'commit 成立' "$DONE" yes; hasnt '沒有 HK9' "$HK9"
fresh 'L35 push 收走之後自己失敗'; edit; work; fake : '' 'echo garbage > .git/refs/stash; s=7'; commit "${X[@]}"; called; check '沒有 commit' "$DONE" no; has HK9 "$HK9"

fresh 'L35 另一個 worktree，同一個 HEAD，同一句主旨'; edit; git worktree add -q -b wt "$CASE/wt"; check '同一個 HEAD' "$(git -C "$CASE/wt" rev-parse HEAD)" "$(git rev-parse HEAD)"; work; was=$(cksum < "$PAGE")
fake : '' "(unset GIT_INDEX_FILE GIT_DIR GIT_PREFIX; cd '$CASE/wt' && echo theirs >> '$PAGE' && git stash push -q -m 'pre-commit: stash unstaged changes')"
commit "${X[@]}"; called; check '沒有 commit' "$DONE" no; has HK9 "$HK9"; check '兩個 entry 都在' "$(git stash list | wc -l | tr -d ' ')" 2; check '它的內容沒有寫進來' "$(cksum < "$PAGE")" "$was"
own=$(git stash list --format='%H %gs' | grep -E ' [A-Za-z0-9]{6} pre-commit: ' | cut -d' ' -f1); git stash apply -q "$own"; check '自己的取得回來' "$(tail -1 "$NOTE")$(cat platform/new.txt)" unstagednew

fresh 'L35 和 HK3 同時出現'; edit; work; echo mine > $R; fake : '' "echo garbage > .git/refs/stash; echo newer > $R"; commit "${X[@]}"; called; check '沒有 commit' "$DONE" no; has HK9 "$HK9"
has HK3 "$R was changed while the hook ran, so the version of _redirects from before this commit was not put back; it is kept at "; check '新版在原位' "$(cat $R)" newer; check '舊版在印出的路徑' "$(cat "$(printf '%s\n' "$OUT" | sed -n 's/.*it is kept at \(.*\)\.$/\1/p')")" mine; check '只留一個資料夾' "$(kept)" 1

fresh 'L35 git commit -a，SIGINT'; echo '# changed' >> "$APP"; echo new > platform/new.txt; before=$(tree); fake : "trap 'exit 130' INT; : > '$CASE/blocked'; while :; do sleep 0.05; done" :
set -m; env "GIT_EXEC_PATH=$CASE/exec" git commit -a -m x > "$CASE/log" 2>&1 & pid=$!; set +m
for _ in $(seq 100); do [ -e "$CASE/blocked" ] && break; sleep 0.1; done; check 'index.lock 在' "$(ls .git/index.lock)" .git/index.lock; kill -INT -- "-$pid"; wait $pid 2>/dev/null
for _ in $(seq 100); do kill -0 -- "-$pid" 2>/dev/null || break; sleep 0.1; done
OUT=$(cat "$CASE/log"); called; check 'index.lock 不見了' "$(ls .git/index.lock 2>/dev/null)" ''; has 'HK9（已知的誤報）' "$HK9"; check '其實什麼都沒少' "$(tree)" "$before"

for list in copied deleted; do
  fresh "C2 還原途中 $list 開不了"; edit; work; fake : '' : "chmod 000 '$CASE'/tmp/*/$list"; commit "${X[@]}"; called; check '沒有 commit' "$DONE" no; has W9 'git stash apply '; check 'entry 留著' "$(subjects)" '<id> pre-commit: stash unstaged changes|'
done

fresh 'N50 只暫存一個新的上層連結'; git rm -rq platform/en; git commit -q --no-verify -m without; mkdir -p platform/en; ln -s "$CASE/out" platform/en/challenge; git add platform/en/challenge; before=$(tree)
commit git commit -m x; check '沒有 commit' "$DONE" no; has PL-E07 "$E07"; has '指名' '  "platform/en/challenge"'; check '什麼都沒改' "$(tree)" "$before"; check '外面沒變' "$(cat "$CASE/out/file")" OUTSIDE
OUT=$(pnpm --silent challenge:validate 2>&1); has 'challenge:validate 說同一句' "$E07"
git commit -q --no-verify -m link; git rm -q platform/en/challenge; commit git commit -m gone; check '只移除連結：成立' "$DONE" yes
fresh 'N50 磁碟上那裡是真的資料夾，裡面有被忽略的檔案'; git rm -rq platform/en/challenge; git commit -q --no-verify -m without; ln -s "$CASE/out" platform/en/challenge; git add platform/en/challenge; mv platform/en/challenge "$CASE/aside"; mkdir -p platform/en/challenge/draft/logs; echo ignored > platform/en/challenge/draft/logs/mine.log; echo platform/en/challenge/draft/logs/ >> .git/info/exclude; before=$(tree)
commit git commit -m x; check '沒有 commit' "$DONE" no; has PL-E07 "$E07"; check '被忽略的檔案還在' "$(cat platform/en/challenge/draft/logs/mine.log)" ignored; check '什麼都沒改' "$(tree)" "$before"
fresh 'N50 那裡是一般檔案，磁碟上是真的資料夾'; git rm -rq platform/en; git commit -q --no-verify -m without; echo x > platform/en; git add platform/en; mv platform/en "$CASE/aside"; mkdir -p platform/en/logs platform/elsewhere/challenge; echo ignored > platform/en/logs/mine.log; echo platform/en/logs/ >> .git/info/exclude; echo x > platform/elsewhere/challenge/a.txt; git add platform/elsewhere
commit git commit -m x; check 'commit 成立' "$DONE" yes; check '被忽略的檔案還在' "$(cat platform/en/logs/mine.log)" ignored; check '沒有 stash' "$(subjects)" ''
fresh '不相干的 commit'; echo x >> README.md; git add README.md; commit git commit -m x; check 'commit 成立' "$DONE" yes
echo; echo "共 $total 項，失敗 $fails 項"; exit "$((fails > 0))"
