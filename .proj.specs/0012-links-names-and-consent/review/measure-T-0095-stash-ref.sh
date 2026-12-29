#!/usr/bin/env bash
# T-0095：真的 git 在 refs/stash 壞掉或讀不到時回什麼。每一案是新的拋棄式 repository。
# 用法：bash measure-T-0095-stash-ref.sh [暫存資料夾]
set -uo pipefail
BASE=$(mktemp -d "${1:-${TMPDIR:-/tmp}}/measure-t0095-ref.XXXXXX")
trap 'chmod -R u+rwx "$BASE" 2>/dev/null; rm -rf "$BASE"' EXIT
unset GIT_DIR GIT_INDEX_FILE GIT_WORK_TREE
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_SYSTEM=/dev/null LC_ALL=C
export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@example.invalid GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@example.invalid
git --version; uname -s
ask() { local out rc; out=$("$@" 2>"$BASE/err"); rc=$?; printf '  %-46s 結束碼 %s；stdout %s；stderr %s\n' "${*:2}" "$rc" "$([ -n "$out" ] && echo "有（${out:0:12}）" || echo 空)" "$(head -1 "$BASE/err" | cut -c1-110)"; }
new() {
  chmod -R u+rwx "$BASE/r" 2>/dev/null; rm -rf "$BASE/r"; mkdir "$BASE/r"; cd "$BASE/r" || exit 1
  git init -q; git config maintenance.auto false; echo a > a; git add a; git commit -qm a
  echo old > a; git stash push -q -m old; echo new > a; git stash push -q -m new
  echo "== $1"
}
probe() {
  ask git rev-parse -q --verify refs/stash
  ask git rev-parse --verify refs/stash
  ask git show-ref --verify refs/stash
  ask git stash list --format=%H
  ask git stash drop --quiet 'stash@{0}'
}
new '正常，兩個 entry'; probe
new '沒有 stash（清空）'; git stash clear; probe
new 'refs/stash 是亂碼'; echo garbage > .git/refs/stash; probe
new 'refs/stash 是空檔案'; : > .git/refs/stash; probe
new 'refs/stash 指到不存在的物件'; printf '%040d\n' 1 > .git/refs/stash; probe
new 'refs/stash 沒有讀取權限'; chmod 000 .git/refs/stash; probe
new 'refs/stash 檔案不見，reflog 還在'; rm .git/refs/stash; probe
new 'refs 資料夾沒有搜尋權限'; chmod 600 .git/refs; probe; chmod 700 .git/refs
new 'reflog 不見'; rm .git/logs/refs/stash; probe
new 'reflog 沒有讀取權限'; chmod 000 .git/logs/refs/stash; probe
new 'reflog 是亂碼'; echo garbage > .git/logs/refs/stash; probe
new 'refs 資料夾不可寫（drop 失敗）'; chmod 500 .git/refs .git/logs/refs; probe; chmod 700 .git/refs .git/logs/refs
echo '== 找得回 entry 嗎：git fsck（id 是不是在輸出裡）'
for form in 亂碼 沒有讀取權限 不見; do
  new "$form"; id=$(git rev-parse refs/stash)
  case $form in 亂碼) echo garbage > .git/refs/stash ;; 沒有讀取權限) chmod 000 .git/refs/stash ;; 不見) rm .git/refs/stash ;; esac
  for options in '' --lost-found --no-reflogs; do
    out=$(git fsck $options 2>&1); rc=$?
    printf '  fsck %-13s 結束碼 %s；%s\n' "$options" "$rc" "$(printf '%s\n' "$out" | grep "$id" || echo 沒有這個 id)"
  done
  git stash apply -q "$id" 2>/dev/null; echo "  git stash apply <id>：結束碼 $?；a 的內容：$(cat a)"
done
