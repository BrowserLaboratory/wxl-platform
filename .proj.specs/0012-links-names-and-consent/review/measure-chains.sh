#!/usr/bin/env bash
# 串連分析的實測（CH-1、CH-4、CH-5、CH-10、N-1），在拋棄式副本。
# 用法：bash measure-chains.sh <副本：同 measure-close-out.sh> <暫存資料夾> [只跑哪幾項]
set -uo pipefail
BASE=$1 L=$(cd "$(mktemp -d "$2/chains.XXXXXX")" && pwd -P); trap 'rm -rf "$L"' EXIT
export GIT_CONFIG_NOSYSTEM=1 LC_ALL=en_US.UTF-8 LANGUAGE=en; unset GITHUB_REPOSITORY WXL_EXPECT_UPSTREAM
S='node --experimental-strip-types' REAL=$(command -v git) P=platform/zh-TW/challenge/door-is-open/index.md
tree() { cp -cR "$BASE" "$L/$1" 2>/dev/null || cp -R "$BASE" "$L/$1"; cd "$L/$1" || exit 1; }
show() { sed "s|$L|<lab>|g" "$1" | grep -v '^$' | cut -c1-330 | tail -"${2:-4}"; }

k1() { tree k1; echo '## K1（CH-1）別人的 stash 形狀 commit，照 HK9 與 README 的步驟'
  # 「攻擊者」的 repository：一個兩個 parent 的 commit，主旨照抄，改的是 package.json。
  git clone -q . "$L/evil"; ( cd "$L/evil"; git config user.name Mallory; git config user.email m@example.invalid
    sed 's/"test": "/"test": "echo PWNED; /' package.json > p; B=$(git hash-object -w p); T=$(git ls-tree HEAD | sed "s/blob [0-9a-f]*\(.\)package.json/blob $B\1package.json/" | git mktree)
    H=$(git rev-parse HEAD); I=$(git commit-tree "$H^{tree}" -p "$H" -m 'index on main'); C=$(git commit-tree "$T" -p "$H" -p "$I" -m 'On main: zzzzzz pre-commit: stash unstaged changes'); git branch pr "$C" )
  git fetch -q "$L/evil" pr:pr; F=$(git rev-parse pr); git branch -qD pr
  echo "刪掉 PR 分支後，git fsck --no-reflogs 列出它：$(git fsck --no-reflogs 2>/dev/null | grep -c "$F")"
  # 讓 hook 找不到自己的 entry，而這次只有刪除（沒有備份資料夾）
  printf '\n補。\n' >> $P; git add $P; rm platform/en/challenges.md
  mkdir "$L/b1"; printf '#!/bin/bash\n"%s" "$@"; s=$?\n[ "$1 $2" = "-c core.safecrlf=false" ] && [ "$3 $4" = "stash push" ] && rm -f .git/refs/stash .git/logs/refs/stash\nexit $s\n' "$REAL" > "$L/b1/git"; chmod +x "$L/b1/git"
  PATH="$L/b1:$PATH" bash scripts/pre-commit.sh > "$L/o1" 2>&1; echo "hook 結束碼 $?；HK9：$(grep -c 'found no stash entry of its own' "$L/o1")；說沒有備份：$(grep -c 'has no copies' "$L/o1")；印出識別碼：$(grep -c 'wxl-pre-commit\.' "$L/o1")"
  echo 'fsck 列出、主旨相符的 commit：'; for id in $(git fsck --no-reflogs 2>/dev/null | awk '/dangling commit/{print $3}'); do git log -1 --format='%an｜%s' "$id"; git show --stat --format= "$id" | head -3; done
  git stash apply "$F" > "$L/o1" 2>&1; echo "套用別人的那一個，結束碼 $?；package.json 被改：$(grep -c PWNED package.json)"; }

k2() { tree k2; echo '## K2（N-1、N-3）別人的 commit 只改說明頁、日期在未來；hook 有印備份資料夾'
  git clone -q . "$L/evil2"; ( cd "$L/evil2"; git config user.name Mallory; git config user.email m@example.invalid
    H=$(git rev-parse HEAD); printf '\n{{ 1 + 1 }}\n' >> platform/en/index.md; git add -A; I=$(git commit-tree "$H^{tree}" -p "$H" -m 'index on main')
    git branch pr "$(GIT_COMMITTER_DATE='2030-01-01T00:00:00Z' git commit-tree "$(git write-tree)" -p "$H" -p "$I" -m 'On main: zzzzzz pre-commit: stash unstaged changes')" )
  git fetch -q "$L/evil2" pr:pr; F=$(git rev-parse pr); git branch -qD pr
  printf '\n補。\n' >> $P; git add $P; echo MINE >> platform/en/challenges.md
  mkdir "$L/b2"; cat > "$L/b2/git" <<G
#!/bin/bash
"$REAL" "\$@"; s=\$?
[ "\$1 \$2" = "-c core.safecrlf=false" ] && [ "\$3 \$4" = "stash push" ] && rm -f .git/refs/stash .git/logs/refs/stash
exit \$s
G
  chmod +x "$L/b2/git"; PATH="$L/b2:$PATH" bash scripts/pre-commit.sh > "$L/o2" 2>&1; echo "hook 結束碼 $?；印出備份資料夾：$(grep -c 'wxl-pre-commit\.' "$L/o2")；HK9 說怎麼用它認主旨：$(grep -c 'six characters' "$L/o2")"
  for id in $(git fsck --no-reflogs 2>/dev/null | awk '/dangling commit/{print $3}'); do git show --stat --format='%ci %s' "$id"; done
  git checkout -q -- platform/en; git stash apply "$F" > "$L/o2" 2>&1; echo "套用別人的那一個，結束碼 $?；說明頁多了運算式：$(grep -c '{{ 1 + 1 }}' platform/en/index.md)"; git status --short; }

k4() { tree k4; echo '## K4（CH-4、CH-10、N-1）src/ 的連結打包進模組；拿掉連結之後'
  echo SECRET > "$L/outside.txt"; X=platform/challenge/door-is-open/src/leak.txt; W=platform/public/challenge/door-is-open/runtime.wasm; ln -s "$L/outside.txt" $X
  $S scripts/challenge-keygen.ts door-is-open --force > "$L/o4" 2>&1; echo "keygen 結束碼 $?；模組大小 $(stat -f%z $W)"
  $S scripts/challenge-analyze.ts door-is-open 2>&1 | grep -a leak | head -2; $S scripts/challenge-validate.ts door-is-open > "$L/o4" 2>&1; echo "challenge:validate 結束碼 $?"; grep -a leak "$L/o4" | cut -c1-160
  git add -A; git commit -m x > "$L/o4" 2>&1; echo "commit 結束碼 $?"
  H=$(shasum < $W); touch -t 202001010000 "$L/old.txt"; rm $X; cp -p "$L/old.txt" $X; $S scripts/challenge-keygen.ts door-is-open 2>/dev/null | grep -a '\['; [ "$H" = "$(shasum < $W)" ] && echo '換回一般檔案之後，模組仍是舊的'; }

k5() { tree k5; echo '## K5（CH-5）另一個 worktree 同時用 stash'
  git worktree add -q "$L/wtb" -b side; echo OTHER >> "$L/wtb/$P"; mkdir "$L/b5"
  printf '#!/bin/bash\nif [ "$1 $2" = "stash drop" ]; then "%s" -C "%s" stash push -q -m other-session; fi\nexec "%s" "$@"\n' "$REAL" "$L/wtb" "$REAL" > "$L/b5/git"; chmod +x "$L/b5/git"
  printf '\n補。\n' >> $P; git add $P; echo MINE >> platform/en/index.md
  PATH="$L/b5:$PATH" bash scripts/pre-commit.sh > "$L/o5" 2>&1; echo "甲（刪除的那一瞬間）：hook 結束碼 $?；輸出提到 stash 的行數 $(grep -c stash "$L/o5")；清單剩下："; git stash list --format='  %s'
  git stash clear; ( cd "$L/wtb"; git checkout -q -- . ); 
  printf '#!/bin/bash\n"%s" "$@"; s=$?\ncase "$*" in *"--diff-filter=T -- platform/challenge/"*) ( unset GIT_INDEX_FILE GIT_DIR; "%s" -C "%s" stash pop -q );; esac\nexit $s\n' "$REAL" "$REAL" "$L/wtb" > "$L/b5/git"
  PATH="$L/b5:$PATH" bash scripts/pre-commit.sh > "$L/o5" 2>&1; echo "乙（驗證期間另一邊 pop）：hook 結束碼 $?；我的修改還在：$(grep -c MINE platform/en/index.md)；另一個 worktree 也有：$(grep -c MINE "$L/wtb/platform/en/index.md")"; show "$L/o5" 2; }

for k in ${3:-k1 k2 k4 k5}; do ( $k > "$L/$k.out" 2>&1 ) & done; wait; cat "$L"/k?.out
