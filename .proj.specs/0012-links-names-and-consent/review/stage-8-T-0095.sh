#!/usr/bin/env bash
# T-0095 第 8 階段：在推上去的 head 的拋棄式 clone 裡，用真的 pnpm fork:init 與真的 git commit 執行。
# 用法：bash stage-8-T-0095.sh <已裝好 node_modules 的 checkout> <40 字的 commit> <暫存資料夾> [fork|hook]
# 每一案一個新的 clone；node_modules 是連結，寫進 .git/info/exclude。外面的目標每次都逐位元組比對。
set -uo pipefail
CHECKOUT=$1 HEAD_ID=$2 LAB=$(mktemp -d "$3/stage8.XXXXXX") PART=${4:-all}
trap 'chmod -R u+rwX "$LAB" 2>/dev/null; rm -rf "$LAB"' EXIT
export GIT_CONFIG_GLOBAL="$LAB/gitconfig" GIT_CONFIG_NOSYSTEM=1 LC_ALL=C TMPDIR="$LAB/tmp"
printf '[user]\n\tname = t\n\temail = t@example.invalid\n[maintenance]\n\tauto = false\n[gc]\n\tauto = 0\n' > "$GIT_CONFIG_GLOBAL"
mkdir "$TMPDIR"
BASE="$LAB/base"
git clone -q "$(git -C "$CHECKOUT" remote get-url origin)" "$BASE" && git -C "$BASE" checkout -q "$HEAD_ID" || exit 1
echo "HEAD $(git -C "$BASE" rev-parse HEAD)；$(git --version)；node $(node --version)；bash $BASH_VERSION；$(uname -s)"
R=platform/public/_redirects
fails=0
check() { if [ "$2" = "$3" ]; then echo "  ok   $1"; else echo "  FAIL $1：預期 [$3]，得到 [$2]"; fails=$((fails + 1)); fi; }
has() { case $OUT in *"$2"*) echo "  ok   $1" ;; *) echo "  FAIL $1：輸出沒有 [$2]"; fails=$((fails + 1)) ;; esac; }
hasnt() { case $OUT in *"$2"*) echo "  FAIL $1：輸出有 [$2]"; fails=$((fails + 1)) ;; *) echo "  ok   $1" ;; esac; }
fresh() { # 一個新的靶場，進到裡面；外面有一個檔案
  cd "$LAB" || exit 1; chmod -R u+rwX "$LAB/r" "$TMPDIR" 2>/dev/null; rm -rf "$LAB/r" "$LAB/out" "$TMPDIR"; mkdir "$LAB/out" "$TMPDIR"
  git clone -q --shared "$BASE" "$LAB/r" || exit 1; cd "$LAB/r" || exit 1
  ln -s "$CHECKOUT/node_modules" node_modules; echo /node_modules >> .git/info/exclude
  git config core.hooksPath "$LAB/hooks"; mkdir -p "$LAB/hooks"
  printf '#!/bin/sh\nexec bash scripts/pre-commit.sh\n' > "$LAB/hooks/pre-commit"; chmod +x "$LAB/hooks/pre-commit"
  printf 'OUTSIDE\n' > "$LAB/out/file"; printf 'OUTSIDE\n' > "$LAB/out/_redirects"
  echo; echo "== $1"
}
outside() { check "外面沒變" "$(cat "$LAB/out/file" "$LAB/out/_redirects" | tr '\n' ' ')$(ls "$LAB/out" | tr '\n' ' ')" "OUTSIDE OUTSIDE _redirects file "; }
run() { OUT=$("$@" 2>&1); STATUS=$?; printf '%s\n' "$OUT" | grep -v 'ExperimentalWarning\|trace-warnings' | cut -c1-400 | sed 's/^/  | /' | head -${LINES_MAX:-14}; }
state() { git status --porcelain=v1 --untracked-files=all; git stash list; find . -path ./.git -prune -o -path ./node_modules -prune -o \( -type f -o -type l -o -type p \) -print | sort | while read -r f; do ls -ld "$f" | cut -c1-10; [ -L "$f" ] && readlink "$f" || { [ -f "$f" ] && [ -r "$f" ] && cksum < "$f"; }; done; }

if [ "$PART" != hook ]; then
ARGS=(--author t --repo me/range)
fork() { run pnpm --silent fork:init "${ARGS[@]}" "$@"; }
refuses() { # 說明、那一行、參數
  local before; before=$(state)
  fork "${@:3}"; check "$1：結束碼" "$STATUS" 1; has "$1：指名" "  $2"; check "$1：什麼都沒改" "$(state)" "$before"
  fork "${@:3}" --dry-run; check "$1：預覽也一樣" "$STATUS" 1; outside
}
fresh 'L3 讀不到'; chmod 000 README.md; refuses L3 'README.md could not be read (EACCES)'
fresh 'L4 資料夾'; rm README.md; mkdir README.md; refuses L4 'README.md is not a regular file'
fresh 'L4 FIFO'; rm README.md; mkfifo README.md; refuses 'L4 FIFO' 'README.md is not a regular file'
fresh 'L5 連到外面、斷掉'; rm package.json README.md; git show HEAD:package.json > "$LAB/pkg"; ln -s "$LAB/out/file" README.md; ln -s nowhere CONTRIBUTE.md.new; mv CONTRIBUTE.md.new CONTRIBUTE.md; cp "$LAB/pkg" package.json
refuses L5 'README.md is a symbolic link'; has 'L5：一次列出兩個' '  CONTRIBUTE.md is a symbolic link'
fresh 'L8 上層資料夾是連結'; mv platform/en "$LAB/en"; ln -s "$LAB/en" platform/en; refuses L8 'platform/en is a symbolic link' --site-name X; rm -rf "$LAB/en"
fresh 'L10 暫存路徑是連結'; ln -s "$LAB/out/file" README.md.fork-init-tmp; refuses L10 'README.md.fork-init-tmp is a symbolic link; fork:init puts a temporary file there'
fresh 'L16 B 模式'; rm .vitepress/config.mts; ln -s "$LAB/out/file" .vitepress/config.mts; refuses L16 '.vitepress/config.mts is a symbolic link' --rebrand acme
fresh 'L17 B 模式遇到的連結'; ln -s "$LAB/out/file" docs/link.md; ln -s "$LAB/out" docs/folder
LINES_MAX=6 fork --rebrand acme; check 'L17：結束碼' "$STATUS" 0; has 'L17：列出來' $'symbolic link(s) were not followed:\n  '; has 'L17：路徑' $'  docs/folder\n'; outside
fresh 'P1、P2 workflow 刪除'; fork; check '先裝上' "$STATUS" 0; CF=(--host cloudflare-pages --origin https://e.example)
fork "${CF[@]}" --dry-run; has 'P1：清單' '  delete  .github/workflows/deploy.yml'; has 'P1：句子' 'would be removed'; has 'P1：標題' 'Files this run would create, change or delete:'; check 'P1：檔案還在' "$(ls .github/workflows/deploy.yml)" .github/workflows/deploy.yml
fork "${CF[@]}"; has 'P2：清單' '  deleted  .github/workflows/deploy.yml'; has 'P2：句子' 'deploy.yml removed — '; check 'P2：檔案不見' "$(ls .github/workflows/deploy.yml 2>/dev/null)" ''
fresh 'P3 舊範本'; cp tests/unit/workflows/fixtures/deploy-template-72327e2.yml .github/workflows/deploy.yml
fork --host github-pages --dry-run; has 'P3：預覽' '  change  .github/workflows/deploy.yml'; has 'P3：預覽的句子' 'is an old template output — it would be replaced'
fork --host github-pages; has 'P3：執行' '  changed  .github/workflows/deploy.yml'; has 'P3：執行的句子' 'was an old template output — replaced'
fresh 'P4 新檔案'; fork --primary-locale zh-TW; has 'P4：range.json' '  created  range.json'; has 'P4：workflow' '  created  .github/workflows/deploy.yml'
fi

if [ "$PART" != fork ]; then
APP=$(git -C "$BASE" ls-files 'platform/challenge/*/src/app.py' | head -1) SLUG_DIR=$(dirname "$(dirname "$APP")")
NOTE=$(git -C "$BASE" ls-files 'platform/en/*.md' | head -1)
edit() { echo '# changed' >> "$APP"; git add "$APP"; }                 # 會觸發 hook 的變更
broken() { rm "$SLUG_DIR/challenge.yaml"; git add -A "$SLUG_DIR"; }      # 驗證會拒絕
mine() { echo mine > "$R"; chmod 640 "$R"; }
dirty() { echo unstaged >> "$NOTE"; }
mode() { ls -ld "$1" | cut -c1-10; }
commit() { local was; was=$(git rev-parse HEAD); run env "$@" git commit -m x; [ "$(git rev-parse HEAD)" = "$was" ] && DONE=no || DONE=yes; }
# 經由 GIT_EXEC_PATH 的 git：完整參數相同時才動手，留下標記
fake() { # <名稱> <完整參數> <之前> <代替，或空白> <之後>
  local exec; exec=$(git --exec-path); mkdir -p "$LAB/exec"; rm -rf "$LAB/exec"/* "$LAB/called"
  for f in "$exec"/*; do [ "${f##*/}" = git ] || ln -s "$f" "$LAB/exec/"; done
  { echo '#!/bin/bash'; printf 'if [ "$*" = %q ]; then echo called >> %q; %s\n  %s\n  s=0; %q "$@" || s=$?; %s; exit $s; fi\nexec %q "$@"\n' "$2" "$LAB/called" "$3" "$4" "$exec/git" "$5" "$exec/git"; } > "$LAB/exec/git"; chmod +x "$LAB/exec/git"
}
called() { check '假 git 被呼叫' "$(wc -l < "$LAB/called" | tr -d ' ')" 1; }
PUSH="-c core.safecrlf=false stash push --keep-index --include-untracked --quiet -m pre-commit: stash unstaged changes -- platform/ :(exclude)$R" ADD="add -- $R"
kept() { ls -d "$TMPDIR"/wxl-pre-commit.* 2>/dev/null | wc -l | tr -d ' '; }
refused() { local before; before=$(state); commit A=; check "$1：沒有 commit" "$DONE" no; has "$1：訊息" "$2"; check "$1：什麼都沒改" "$(state)" "$before"; outside; check "$1：沒有留下資料夾" "$(kept)" 0; }

fresh 'L21 _redirects 是連結'; edit; rm $R; ln -s "$LAB/out/file" $R; refused L21 "$R is a symbolic link, so the hook will not read or write through it."
fresh 'L22 platform/public 是連結'; edit; rm -rf platform/public; ln -s "$LAB/out" platform/public; refused L22 'platform/public is a symbolic link, so'
fresh 'L26 index 裡是連結'; edit; git rm -rq --cached platform/public; git update-index --add --cacheinfo "120000,$(printf ../../out | git hash-object -w --stdin),platform/public"; mine; find platform/public -type f ! -name _redirects -delete; refused L26 'platform/public is a symbolic link in what is staged, so'; check 'L26：_redirects' "$(cat $R)" mine
fresh 'L31 stash 弄丟資料夾，驗證拒絕'; broken; mine; dirty; fake x "$PUSH" : '' 'rm -rf platform/public'; before=$(state); commit GIT_EXEC_PATH="$LAB/exec"; called; check 'L31：沒有 commit' "$DONE" no; check 'L31：全部和之前相同' "$(state)" "$before"; check 'L31：權限' "$(mode $R)" -rw-r-----
fresh 'L31 SIGINT'; edit; mine; dirty; fake x "$PUSH" : '' "rm -rf platform/public; : > '$LAB/blocked'; sleep 1"; before=$(state); rm -f "$LAB/blocked"
set -m; env GIT_EXEC_PATH="$LAB/exec" git commit -m x > "$LAB/log" 2>&1 & pid=$!; set +m
for _ in $(seq 100); do [ -e "$LAB/blocked" ] && break; sleep 0.1; done; kill -INT -- "-$pid"; wait $pid 2>/dev/null; for _ in $(seq 50); do kill -0 -- "-$pid" 2>/dev/null || break; sleep 0.1; done
called; check 'SIGINT：全部和之前相同' "$(state)" "$before"; check 'SIGINT：沒有留下資料夾' "$(kept)" 0
fresh 'L31 不必 stash，git add 失敗'; edit; mine; fake x "$ADD" : 'exit 1' :; before=$(state); commit GIT_EXEC_PATH="$LAB/exec"; called; check '沒有 commit' "$DONE" no; check '全部和之前相同' "$(state)" "$before"
fresh 'L32 git add 之後停下'; edit; mine; dirty; before=$(git stash list | wc -l); mkdir -p platform/zz; echo x > platform/zz/locked; chmod 555 platform/zz; commit A=; check '沒有 commit' "$DONE" no; has 'W9' 'git stash apply'; check '_redirects 是產生的內容' "$(cksum < $R)" "$(git show :$R | cksum)"; chmod 755 platform/zz
fresh 'L33 驗證拒絕，期間存了新版'; broken; mine; dirty; fake x "$PUSH" : '' "echo newer > $R"; commit GIT_EXEC_PATH="$LAB/exec"; called; check '沒有 commit' "$DONE" no; check '新版在原位' "$(cat $R)" newer; has 'HK3' "$R was changed while the hook ran, so the version of _redirects from before this commit was not put back; it is kept at "; check '舊版在印出的路徑' "$(cat "$(printf '%s\n' "$OUT" | sed -n 's/.*it is kept at \(.*\)\.$/\1/p')")" mine
fresh 'L33 git add 失敗，期間存了新版'; edit; mine; dirty; fake x "$PUSH" : '' "echo newer > $R"
# 同一個假 git 再攔 git add
sed -i.bak "s|^exec |if [ \"\$*\" = \"$ADD\" ]; then echo called >> '$LAB/called'; exit 1; fi\\
exec |" "$LAB/exec/git"; rm "$LAB/exec/git.bak"
commit GIT_EXEC_PATH="$LAB/exec"; check '假 git 被呼叫兩次' "$(wc -l < "$LAB/called" | tr -d ' ')" 2; check '沒有 commit' "$DONE" no; check '舊版放回' "$(cat $R)" mine; check '權限' "$(mode $R)" -rw-r-----; has 'HK6' "$R was changed while the hook ran; the hook saved what it found there, and that copy is kept at "; check '新版在印出的路徑' "$(cat "$(printf '%s\n' "$OUT" | sed -n 's/.*that copy is kept at \(.*\)\.$/\1/p')")" newer
fresh 'L34 git commit 2>&1 | head -1'; edit; mine; dirty; was=$(git rev-parse HEAD); git commit -m x 2>&1 | head -1; check 'commit 成立' "$(git rev-parse HEAD~1)" "$was"; check '沒有多的 stash' "$(git stash list)" ''; check '沒 stage 的變更還在' "$(git status --porcelain)" " M $NOTE"
fresh 'P9 W3'; edit; mine; commit A=; check 'commit 成立' "$DONE" yes; has 'W3' "[pre-commit] $R: replaced with the version generated from the staged challenges. This file is generated: to change it, change the challenges."; hasnt '沒有舊的句子' 'your version'
fresh 'HK8 drop 失敗'; edit; dirty; fake x "stash drop --quiet stash@{0}" : 'exit 1' :; commit GIT_EXEC_PATH="$LAB/exec"; called; check 'commit 成立' "$DONE" yes; has 'HK8' 'The hook could not remove stash entry '; id=$(printf '%s\n' "$OUT" | sed -n 's/.*stash entry \([0-9a-f]*\),.*/\1/p'); name=$(git stash list --format='%gd %H' | sed -n "s/ $id\$//p"); git stash drop -q "$name"; check '照訊息刪掉了' "$(git stash list)" ''
fi
echo; echo "失敗：$fails"; exit "$((fails > 0))"
