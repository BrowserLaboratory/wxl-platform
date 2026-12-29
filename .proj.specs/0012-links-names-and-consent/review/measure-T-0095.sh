#!/usr/bin/env bash
# T-0095 第 5 階段的量測：hook 自己的 stash 對 platform/public/_redirects 做了什麼。
# 用法：bash measure-T-0095.sh [暫存資料夾]。每一案都是新的拋棄式 repository，不碰這個 repository。
# 執行的是 scripts/pre-commit.sh 用的同一句 git stash push。
set -uo pipefail
BASE=$(mktemp -d "${1:-${TMPDIR:-/tmp}}/measure-t0095.XXXXXX")
trap 'chmod -R u+rwx "$BASE" 2>/dev/null; rm -rf "$BASE"' EXIT
unset GIT_DIR GIT_INDEX_FILE GIT_WORK_TREE
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_SYSTEM=/dev/null
export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@example.invalid GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@example.invalid
R=platform/public/_redirects
REST=(platform/ ":(exclude)$R")
git --version; uname -s

new() { # 名稱；HEAD：platform/public/{_redirects,other.txt}、platform/en/index.md，忽略 *.ignored
  cd "$BASE" && rm -rf repo outside && mkdir -p repo/platform/public repo/platform/en outside && cd repo || exit 1
  git init -q . && git config maintenance.auto false
  echo '*.ignored' > .gitignore; echo old > "$R"; echo other > platform/public/other.txt; echo page > platform/en/index.md
  echo outside > ../outside/_redirects
  git add -A && git commit -qm base
  echo "== $1"
}
push() { git -c core.safecrlf=false stash push --keep-index --include-untracked --quiet -m m -- "${REST[@]}" 2>"$BASE/err"; echo "stash push：結束碼 $?；stderr：$(head -1 "$BASE/err")"; }
kind() { if [ -L "$1" ]; then echo "連結 -> $(readlink "$1")"; elif [ -d "$1" ]; then echo 資料夾; elif [ -f "$1" ]; then echo "檔案（$(head -1 "$1")）"; else echo 不存在; fi; }
show() { for p in "$@"; do echo "  $p：$(kind "$p")"; done; }
entry() { echo "  stash 裡的 platform/public：$(git ls-tree -r --name-only stash@{0} -- platform/public 2>/dev/null | tr '\n' ' ')／未追蹤：$(git ls-tree -r --name-only 'stash@{0}^3' 2>/dev/null | tr '\n' ' ')"; }

swap() { # 把 index 裡的 $1 換成 $2（link|file|gitlink），工作目錄保留資料夾
  git rm -rq --cached "$1"
  case $2 in
    link) git update-index --add --cacheinfo "120000,$(printf ../../outside | git hash-object -w --stdin),$1" ;;
    file) git update-index --add --cacheinfo "100644,$(echo f | git hash-object -w --stdin),$1" ;;
    gitlink) git update-index --add --cacheinfo "160000,$(git rev-parse HEAD),$1" ;;
  esac
}
for others in 有 沒有; do
for form in link file gitlink; do
  new "1. index 的 platform/public 是 $form，工作目錄是資料夾；_redirects 有沒 stage 的修改，有被忽略的檔案，${others}其他未忽略的檔案"
  swap platform/public $form; echo mine > "$R"; echo secret > platform/public/x.ignored
  [ $others = 有 ] || rm platform/public/other.txt
  push; show platform/public "$R" platform/public/x.ignored; entry
done
done
for form in link file; do
  new "2. index 的 platform 是 $form，工作目錄是資料夾，裡面只有 _redirects 與被忽略的檔案"
  swap platform $form; echo mine > "$R"; echo secret > platform/public/x.ignored; rm -r platform/en platform/public/other.txt
  push; show platform "$R" platform/public/x.ignored; entry
done
new "3. index 的 platform/public 是連結，工作目錄裡整個資料夾不見"
swap platform/public link; rm -r platform/public; push; show platform/public "$R"; entry

new "4. HEAD 沒有 platform/public；整個資料夾未追蹤，裡面有 _redirects 與別的檔案"
git rm -rq --cached platform/public; git commit -qm none; echo mine > "$R"; echo page2 > platform/en/index.md; git add platform/en
push; show platform/public "$R" platform/public/other.txt; entry

new "5. 只有 _redirects 在一個未追蹤的資料夾裡"
git rm -rq --cached platform/public; git commit -qm none; rm platform/public/other.txt; echo mine > "$R"; echo u > platform/en/new.md
push; show platform/public "$R" platform/en/new.md; entry

new "6. _redirects 從 index 刪掉，工作目錄留著改過的版本"
git rm -q --cached "$R"; echo mine > "$R"; echo u > platform/en/new.md
push; show "$R" platform/en/new.md; entry

new "7. _redirects 被忽略而且未追蹤"
git rm -q --cached "$R"; echo _redirects >> .gitignore; git add .gitignore; git commit -qm ign; echo mine > "$R"; echo u > platform/public/new.md
push; show "$R" platform/public/new.md; entry

new "8. 工作目錄的 _redirects 刪掉（index 有）"
rm "$R"; echo u > platform/en/new.md; push; show "$R" platform/en/new.md

echo "== 9. bash 的判斷：資料夾沒有搜尋權限時，-e、-L、-x、cd（$(bash --version | head -1)）"
new "9 的資料"
chmod 644 platform/public
[ -e "$R" ]; echo "  -e：$?"; [ -L "$R" ]; echo "  -L：$?"; [ -x platform/public ]; echo "  -x platform/public：$?"
( CDPATH= cd -- platform/public ) 2>/dev/null; echo "  cd：$?"; [ -d platform/public ]; echo "  -d platform/public：$?"
chmod 755 platform/public; chmod 000 "$R"; ( : < "$R" ) 2>/dev/null; echo "  開啟 mode 000 的檔案：$?"; chmod 644 "$R"
echo "== 10. git ls-files -s 對資料夾、連結、檔案各回什麼"
new "10 的資料"; echo "  資料夾：$(git ls-files -s -- platform/public | cut -f2 | tr '\n' ' ')"
swap platform/public link; echo "  連結：$(git ls-files -s -- platform/public)"
git ls-files -s -- platform | cut -f2 | tr '\n' ' '; echo
echo "== 11. cp 對唯讀檔案、對沒有寫入權限的資料夾"
new "11 的資料"; echo mine > "$R"; chmod 444 "$R"; cp "$R" "$BASE/saved"; cmp -s "$BASE/saved" "$R"; echo "  cmp：$?"; cp "$BASE/saved" "$R" 2>&1 | sed "s|$BASE||g"
chmod 644 "$R"; chmod 555 platform/public; rm -f "$R" 2>/dev/null; echo "  rm -f 結束碼：$?；$(kind "$R")"; cp "$BASE/saved" "$R" && echo "  覆寫既有檔案仍然成功"; chmod 755 platform/public
