#!/usr/bin/env bash
# T-0100：真的 git 的行為，每一案是新的拋棄式 repository。用法：bash measure-T-0100.sh [暫存資料夾]  DIFF_FORM=--binary 換成委員量過的寫法。
set -uo pipefail
BASE=$(mktemp -d "${1:-${TMPDIR:-/tmp}}/measure-t0100.XXXXXX")
trap 'chmod -R u+rwx "$BASE" 2>/dev/null; rm -rf "$BASE"' EXIT
unset GIT_DIR GIT_INDEX_FILE GIT_WORK_TREE
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1 LC_ALL=C
export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@example.invalid GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@example.invalid
git --version; uname -s; echo "bash $BASH_VERSION"
REST=(platform/ ':(exclude)platform/public/_redirects')
MSG='pre-commit: stash unstaged changes'
push() { git -c core.safecrlf=false stash push --keep-index --include-untracked --quiet -m "$MSG" -- "${REST[@]}"; }
# F5 的紀錄：差異、未追蹤的清單、index 的內容。任何一步失敗就沒有紀錄。
record() {
  git diff --no-ext-diff --no-textconv "${DIFF_FORM:---full-index}" -- "${REST[@]}" > "$1.diff" &&
    git ls-files -z --others --exclude-standard -- "${REST[@]}" > "$1.others" &&
    git ls-files -s -z -- "${REST[@]}" > "$1.index"
}
same() { local p out=; for p in diff others index; do cmp -s "$1.$p" "$2.$p" || out="$out $p"; done; [ -n "$out" ] && echo "不同：$out" || echo 相同; }
new() {
  cd "$BASE" || exit 1; chmod -R u+rwx r 2>/dev/null; rm -rf r before.* after.*; mkdir r; cd r || exit 1
  git init -q; git config maintenance.auto false; git config gc.auto 0
  mkdir -p platform/public platform/en
  for f in a b c d; do echo "$f" > "platform/en/$f"; done; ln -s a platform/en/link; echo r > platform/public/_redirects
  git add .; git commit -qm base; echo "== $1"
}
sum() { cksum < .git/index; }

echo; echo '# 1. index 的部分：git ls-files -s 前後'
new '只有 stat 變（touch，再 git status）'; record "$BASE/before"; s1=$(sum); sleep 1.1; touch platform/en/*; git status >/dev/null; s2=$(sum); record "$BASE/after"
echo "  index 檔案的位元組 $([ "$s1" = "$s2" ] && echo 相同 || echo 不同)；紀錄$(same "$BASE/before" "$BASE/after")"
new '有 stage 的內容，push 收走未 stage 的'; echo s >> platform/en/a; git add platform/en/a; echo w >> platform/en/b; record "$BASE/before"; s1=$(sum); push; echo "  push 結束碼 $?"; s2=$(sum); record "$BASE/after"
echo "  index 檔案的位元組 $([ "$s1" = "$s2" ] && echo 相同 || echo 不同)；紀錄$(same "$BASE/before" "$BASE/after")"
new 'push 什麼都沒收（工作目錄和 index 相同）'; echo s >> platform/en/a; git add platform/en/a; record "$BASE/before"; s1=$(sum); push; echo "  push 結束碼 $?"; s2=$(sum); record "$BASE/after"
echo "  index 檔案的位元組 $([ "$s1" = "$s2" ] && echo 相同 || echo 不同)；紀錄$(same "$BASE/before" "$BASE/after")；stash $(git stash list | wc -l | tr -d ' ') 個"
new 'cached-only 的 git rm，push 以空 patch 停下'; git rm -rq --cached platform/en; record "$BASE/before"; push; echo "  push 結束碼 $?"; record "$BASE/after"; echo "  紀錄$(same "$BASE/before" "$BASE/after")"
new 'push 停在 git apply -R 之前（自己造：git add 之後停）'; echo w >> platform/en/b; echo n > platform/en/new; record "$BASE/before"; git add -- platform/en; record "$BASE/after"; echo "  紀錄$(same "$BASE/before" "$BASE/after")"
new 'index 檔不見（commit -a 的 index.lock 被刪）'; echo w >> platform/en/b; cp .git/index .git/index.lock; GIT_INDEX_FILE=$PWD/.git/index.lock record "$BASE/before"; rm .git/index.lock; GIT_INDEX_FILE=$PWD/.git/index.lock record "$BASE/after"; echo "  第二份的結束碼 $?；紀錄$(same "$BASE/before" "$BASE/after")"
new 'index 讀不到'; echo w >> platform/en/b; record "$BASE/before"; chmod 000 .git/index; record "$BASE/after" 2>/dev/null; echo "  第二份的結束碼 $?"; chmod 600 .git/index

echo; echo '# 2. 第三版原型漏判的三種，與其他形狀'
shape() { # 說明、造出變更；之後 push，entry 視為找不到
  new "$1"; eval "$2"; record "$BASE/before"; push 2>"$BASE/err"; local rc=$?; [ -z "${3:-}" ] || eval "$3"; record "$BASE/after"; local rr=$?
  echo "  push 結束碼 $rc $(head -1 "$BASE/err")；第二份的結束碼 $rr；$(same "$BASE/before" "$BASE/after")；stash $(git stash list | wc -l | tr -d ' ') 個；git diff 仍有 $(git diff --name-only -- "${REST[@]}" | wc -l | tr -d ' ') 個"
}
CRLF='printf "x\r\n" > platform/en/crlf; git add platform/en/crlf; git commit -qm crlf; echo "platform/en/crlf text eol=lf" > .gitattributes; git add .gitattributes; git commit -qm attr; touch platform/en/crlf'
shape 'CRLF blob（一直算改過）＋刪除' "$CRLF; rm platform/en/b"
shape '未追蹤的巢狀 repository＋刪除' 'git init -q platform/en/nested; rm platform/en/b'
shape '未追蹤的巢狀 repository＋權限＋連結' 'git init -q platform/en/nested; chmod +x platform/en/b; ln -sfn c platform/en/link'
shape '刪除；push 之後別的程式新增檔案' 'rm platform/en/b' 'echo new > platform/en/other'
NESTED='git init -q platform/en/nested; echo n > platform/en/nested/f; git -C platform/en/nested add f; git -C platform/en/nested commit -qm n'
shape '未追蹤的巢狀 repository（有 commit）＋刪除' "$NESTED; rm platform/en/b"
shape '未追蹤的巢狀 repository（有 commit）＋權限＋連結' "$NESTED; chmod +x platform/en/b; ln -sfn c platform/en/link"
shape '未追蹤的巢狀 repository（有 commit）單獨在' "$NESTED"
shape '只有刪除' 'rm platform/en/b'
shape '只有權限' 'chmod +x platform/en/b'
shape '只有連結的目標' 'ln -sfn c platform/en/link'
shape '只有未追蹤的檔案' 'echo n > platform/en/n'
shape '二進位內容' 'head -c 3000 /dev/urandom > platform/en/b'
shape '巢狀 repository 單獨在（push 收不到東西）' 'git init -q platform/en/nested'
shape 'CRLF blob 單獨在' "$CRLF"
EOL='printf "x\r\n" > platform/en/crlf; git add platform/en/crlf; git commit -qm crlf; echo "platform/en/crlf text eol=lf" > .gitattributes; git add .gitattributes; git commit -qm attr; printf "x\n" > platform/en/crlf'
shape 'CRLF blob，老師把換行改成 LF（git 看不出 push 收走了）' "$EOL"; echo "  push 之後的位元組：$(od -An -c platform/en/crlf | tr -s ' ')"
shape 'intent-to-add' 'echo n > platform/en/ita; git add -N platform/en/ita; echo w >> platform/en/b'
shape '追蹤的檔案換成 FIFO' 'rm platform/en/b; mkfifo platform/en/b; echo w >> platform/en/c'

echo; echo '# 3. 使用者的 git 設定不影響兩份紀錄'
for cfg in color.ui=always diff.noprefix=true diff.external=/usr/bin/false diff.renames=copies diff.submodule=log core.quotePath=false diff.context=0 core.autocrlf=true core.autocrlf=input core.fileMode=false status.showUntrackedFiles=no; do
  new "$cfg"; git config "${cfg%%=*}" "${cfg#*=}"; echo w >> platform/en/b; chmod +x platform/en/c; echo n > platform/en/new; record "$BASE/before"; r1=$?; record "$BASE/after"; echo "  結束碼 $r1 $?；沒動時$(same "$BASE/before" "$BASE/after")；push 之後 $(push; record "$BASE/after"; same "$BASE/before" "$BASE/after")"
done

echo; echo '# 4. 大小與時間（80 MB 隨機內容，未 stage）'
new '80 MB'; head -c 80000000 /dev/urandom > platform/en/b
for form in '--binary' '--full-index' '--full-index --raw'; do
  s=$(python3 -c 'import time;print(time.time())'); git diff --no-ext-diff --no-textconv $form -- "${REST[@]}" > "$BASE/big"; e=$(python3 -c 'import time;print(time.time())')
  echo "  git diff $form：$(python3 -c "print(round($e-$s,2))") 秒，$(wc -c < "$BASE/big" | tr -d ' ') 位元組"
done
h1=$(git diff --full-index -- "${REST[@]}" | cksum); printf x | dd of=platform/en/b bs=1 seek=5000 conv=notrunc 2>/dev/null; h2=$(git diff --full-index -- "${REST[@]}" | cksum); echo "  --full-index 改一個位元組：$([ "$h1" = "$h2" ] && echo 看不出來 || echo 看得出來)"

echo; echo '# 5. refs/stash 在 push 之前就壞了'
for form in 亂碼 讀不到 指到不存在的物件; do
  new "$form"; echo o >> platform/en/a; git stash push -q -m "teacher's"; echo w >> platform/en/b; id=$(git rev-parse refs/stash)
  case $form in 亂碼) echo garbage > .git/refs/stash ;; 讀不到) chmod 000 .git/refs/stash ;; 指*) printf '%040d\n' 1 > .git/refs/stash ;; esac
  b=$(git rev-parse -q --verify refs/stash 2>/dev/null); record "$BASE/before"; push 2>"$BASE/err"; rc=$?; record "$BASE/after"; a=$(git rev-parse -q --verify refs/stash 2>/dev/null)
  echo "  之前讀到 [${b:0:8}]；push 結束碼 $rc：$(head -2 "$BASE/err" | tr '\n' ' ')；紀錄$(same "$BASE/before" "$BASE/after")；之後讀到 [${a:0:8}]，老師的是 ${id:0:8}"
done
new '讀不到；push 之後又讀得到（hook 會把老師的 entry 當成自己的）'; echo o >> platform/en/a; git stash push -q -m "teacher's"; id=$(git rev-parse refs/stash); chmod 000 .git/refs/stash; b=$(git rev-parse -q --verify refs/stash 2>/dev/null); chmod 600 .git/refs/stash; echo "  之前 [$b]，之後 [$(git rev-parse refs/stash | cut -c1-8)]，老師的是 ${id:0:8}"

echo; echo '# 6. 認得出 stash 的結構嗎'
new '結構'; echo old >> platform/en/a; push; own=$(git rev-parse refs/stash)
is_stash() { git rev-parse -q --verify "$1^{commit}" >/dev/null 2>&1 && git rev-parse -q --verify "$1^2^{commit}" >/dev/null 2>&1; }
for w in "$own:自己的" "$(git rev-parse HEAD):一般的 commit" "$(printf '%040d' 1):不存在的物件" "$(git rev-parse HEAD:platform):tree"; do is_stash "${w%%:*}"; echo "  ${w#*:}：結束碼 $?"; done
echo "  主旨：$(git show -s --format=%s "$own")；第一個上一代是 HEAD：$([ "$(git rev-parse "$own^1")" = "$(git rev-parse HEAD)" ] && echo 是 || echo 否)"
git stash push -q -m x 2>/dev/null; echo w >> platform/en/b; git stash push -q -m "別人的"; echo "  別人在同一個 HEAD 上的 entry：結構檢查 $(is_stash refs/stash; echo $?)；主旨 $(git show -s --format=%s refs/stash)"

echo; echo '# 7. 不靠名稱刪除'
two() { new "$1"; echo 1 >> platform/en/a; git stash push -q -m teacher; T=$(git rev-parse refs/stash); echo 2 >> platform/en/b; push; O=$(git rev-parse refs/stash); }
two 'git stash drop <id>'; git stash drop "$O" 2>&1 | sed 's/^/  /'
two 'git reflog delete <id>'; git reflog delete --updateref --rewrite "$O" 2>&1 | sed 's/^/  /'; echo "  結束碼 ${PIPESTATUS[0]}；剩 $(git stash list | wc -l | tr -d ' ') 個"
two 'git update-ref refs/stash <上一個> <自己的>（會比對舊值）'; git update-ref refs/stash "$T" "$O"; echo "  結束碼 $?；refs/stash 是老師的：$([ "$(git rev-parse refs/stash)" = "$T" ] && echo 是 || echo 否)；git stash list 有 $(git stash list | wc -l | tr -d ' ') 行："; git stash list --format='%gd %H' | cut -c1-20 | sed 's/^/    /'
two 'git update-ref -d refs/stash <自己的>'; git update-ref -d refs/stash "$O"; echo "  結束碼 $?；剩 $(git stash list | wc -l | tr -d ' ') 個（老師的 entry 也不見了）"
two '交易鎖住 refs/stash 的同時 drop'; mkfifo "$BASE/in" "$BASE/outp"; git update-ref --stdin < "$BASE/in" > "$BASE/outp" & exec 7>"$BASE/in" 8<"$BASE/outp"; printf 'start\nverify refs/stash %s\nprepare\n' "$O" >&7; read -r x <&8; read -r y <&8; git stash drop -q 'stash@{0}' 2>&1 | head -2 | sed 's/^/  /'; echo "  （$x；$y）drop 之後剩 $(git stash list | wc -l | tr -d ' ') 個"; printf 'abort\n' >&7; exec 7>&- 8<&-; wait; rm -f "$BASE/in" "$BASE/outp"
two 'drop 印出它刪了哪一個'; echo 3 >> platform/en/c; git stash push -q -m other; X=$(git rev-parse refs/stash); out=$(git stash drop 'stash@{0}'); echo "  $out" | cut -c1-60; echo "  印的是別人的 id：$([ "${out#*"($X)"}" != "$out" ] && echo 是 || echo 否)"; git stash store -m "$(git show -s --format=%s "$X")" "$X"; echo "  git stash store 放回：結束碼 $?；最上面是它：$([ "$(git rev-parse refs/stash)" = "$X" ] && echo 是 || echo 否)；主旨 $(git stash list --format=%gs | head -1)；共 $(git stash list | wc -l | tr -d ' ') 個"

echo; echo '# 8. HK9 的建議：舊的同主旨 entry'
new 'refs/stash 壞掉'; for i in 1 2; do echo "old$i" >> platform/en/a; GIT_COMMITTER_DATE="2026-01-0$i 00:00:00 +0000" push; git stash drop -q; done; echo now >> platform/en/b; push; id=$(git rev-parse refs/stash); echo garbage > .git/refs/stash
git stash list; echo "  git stash list 結束碼 $?"; git fsck --no-reflogs 2>/dev/null | grep commit | while read -r _ _ c; do echo "  $(git show -s --format='%ci %s' "$c")；$(git diff --name-only "$c^1" "$c" | tr '\n' ' ')$([ "$c" = "$id" ] && echo '← 這一次')"; done
git stash apply -q "$id"; echo "  git stash apply 結束碼 $?；$(tail -1 platform/en/b)"
new 'refs/stash 指到不存在的物件'; echo now >> platform/en/b; push; id=$(git rev-parse refs/stash); printf '%040d\n' 1 > .git/refs/stash
git stash list 2>&1 | head -1 | sed 's/^/  list：/'; git fsck --no-reflogs 2>/dev/null | grep -c "$id" | sed 's/^/  fsck 列出它：/'; git stash apply "$(printf '%040d' 1)" 2>&1 | head -1 | sed 's/^/  apply 壞掉的 id：/'
