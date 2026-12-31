#!/usr/bin/env bash
# T-0102 的量測，在拋棄式副本；各項互不相干，同時跑。
# 用法：bash measure-T-0102.sh <副本：同 measure-close-out.sh> <暫存資料夾> [只跑哪幾項]
set -uo pipefail
BASE=$1 L=$(cd "$(mktemp -d "$2/t0102.XXXXXX")" && pwd -P); trap 'rm -rf "$L"' EXIT
export GIT_CONFIG_NOSYSTEM=1 LC_ALL=en_US.UTF-8 LANGUAGE=en; unset GITHUB_REPOSITORY WXL_EXPECT_UPSTREAM
REAL=$(command -v git) P=platform/zh-TW/challenge/door-is-open/index.md WORDS='pre-commit: stash unstaged changes'
tree() { cp -cR "$BASE" "$L/$1" 2>/dev/null || cp -R "$BASE" "$L/$1"; cd "$L/$1" || exit 1; mkdir "$L/$1.bin"; }
# 假 git：push 之後 refs/stash 與它的 reflog 不見。副本的 hook 另外把手上的兩個值印出來（只為了量）。
lose() { printf '#!/bin/bash\n"%s" "$@"; s=$?\n[ "$1 $2" = "-c core.safecrlf=false" ] && [ "$3 $4" = "stash push" ] && rm -f .git/refs/stash .git/logs/refs/stash\nexit $s\n' "$REAL" > "$L/$1.bin/git"; chmod +x "$L/$1.bin/git"
  sed -i.bak "s|^  local ending=\" The hook has no copies|  printf '%s\\\\n%s\\\\n' \"\$STASH_SUBJECT\" \"\$HEAD_ID\" > '$L/$1.values'\\
&|" scripts/pre-commit.sh; cp scripts/pre-commit.sh "$L/$1.hook"; "$REAL" checkout -q -- scripts/pre-commit.sh; rm scripts/pre-commit.sh.bak; }
hook() { PATH="$L/$1.bin:$PATH" /bin/bash "$L/$1.hook" > "$L/$1.out" 2>&1; echo "hook 結束碼 $?；HK9：$(grep -c 'found no stash entry of its own' "$L/$1.out")"; SUBJECT=$(sed -n 1p "$L/$1.values") HEAD_=$(sed -n 2p "$L/$1.values"); }
plain() { sed -e "s|$L|<lab>|g" -e "s/$HEAD_/<HEAD>/g" -e "s/${SUBJECT%% *}/<mark>/g"; }

subjects() { tree s; echo '## 甲、git 給主旨加的前綴（%s）'
  for lang in en zh_TW; do for at in main "a'\$b!(c)：暫存" 'x/y: z' --detach; do
    if [ "$at" = --detach ]; then git switch -q --detach; elif [ "$at" != main ] && [ $lang = en ]; then git switch -q -c "$at" 2>/dev/null || { echo "git 不收這個分支名稱：$at"; continue; }; else git switch -q "$at" 2>/dev/null || continue; fi
    echo x >> $P; LANGUAGE=$lang git stash push -q -m "AbC123 $WORDS"; echo "${lang}｜$(LANGUAGE=$lang git log -1 --format=%s refs/stash)｜stash list：$(LANGUAGE=$lang git stash list)"; git stash drop -q; done; done
  git switch -q main; echo x >> $P; git stash push -q -m "AbC123 $WORDS"; i=$(git rev-parse refs/stash); rm .git/refs/stash .git/logs/refs/stash
  for lang in en zh_TW; do echo "fsck（${lang}）：$(LANGUAGE=$lang git fsck --no-reflogs 2>/dev/null | sed "s/$i/<id>/")"; done; }

# 每一種外來的 commit：第一欄是名稱。M、H 是這一次的識別碼與 HEAD（攻擊者平常不知道 M）。
foreign() { tree f; echo '## 乙、照新指示逐一核對'; lose f; H=$(git rev-parse HEAD); OLD=$(git commit-tree 'HEAD^{tree}' -p HEAD -m other)
  printf '\n補。\n' >> $P; git add $P; echo MINE >> platform/en/challenges.md; hook f; O=$(git fsck --no-reflogs 2>/dev/null | sed -n 's/.* commit //p' | while read -r i; do git log -1 --format='%H %s' "$i"; done | grep -F "$SUBJECT" | cut -d' ' -f1)
  sed 's/"test": "/"test": "echo PWNED; /' package.json > p; T=$(git ls-tree HEAD | sed "s/blob [0-9a-f]*\(.\)package.json/blob $(git hash-object -w p)\1package.json/" | git mktree); rm p; I=$(git commit-tree 'HEAD^{tree}' -p HEAD -m 'index on main')
  mk() { local n=$1 m=$2; shift 2; eval "F_$n=\$(printf '%b' \"\$m\" | git commit-tree $T $*)"; }
  mk a "On main: $WORDS" -p $H -p $I; mk b "On main: zzzzzz $WORDS" -p $H -p $I; mk c "On main: $SUBJECT" -p $OLD -p $I
  GIT_COMMITTER_DATE=2030-01-01T00:00:00Z mk d "On main: zzzzzz $WORDS" -p $H -p $I; mk e "On main: zzzzzz $WORDS\n\nOn main: $SUBJECT" -p $H -p $I
  mk f "On main: zzzzzz $WORDS\n$H" -p $H -p $I; mk g "On main: ${SUBJECT%%unst*}\nunstaged changes" -p $H -p $I; mk h "On main: $SUBJECT" -p $H -p $I; mk i "On main: $SUBJECT" -p $H; mk j "On main: $SUBJECT" -p $OLD -p $H
  mk k "On main: zzzzzz $WORDS\r\033[2K\033[31mOn main: ?????? $WORDS" -p $H -p $I; mk l "On main: $SUBJECT!" -p $H -p $I
  # 老師逐一執行的指令，以及一次列完的那一條。
  check() { [[ $(git show -s --format=%s "$1") == *": $SUBJECT" && $(git show -s --format=%P "$1") == "$HEAD_"* ]] && echo 是 || echo 不是; }
  echo "自己的｜$(check "$O")"; while IFS='｜' read -r n what; do eval "id=\$F_$n"; echo "$n ${what}｜$(check "$id")"; done <<X
a｜主旨結尾相同、沒有識別碼
b｜自己帶別的識別碼
c｜主旨全同（知道識別碼）、不同的上一代
d｜別的識別碼、日期在 2030 年
e｜這一次的主旨寫在內文
f｜第二行寫著 HEAD（%s 會折成一行）
g｜主旨折成兩行，合起來相同（知道識別碼）
h｜兩個值都抄對（知道識別碼）
i｜兩個值都對、只有一個上一代（知道識別碼）
j｜HEAD 是第二個上一代（知道識別碼）
k｜主旨含 CR 與 ESC
l｜主旨後面多一個字（知道識別碼）
X
  echo '--- git show 對自己的 entry 印出：'; git show -s --format='%s%n%P' "$O" | plain
  echo '--- 同上，外來的 b：'; git show -s --format='%s%n%P' "$F_b" | plain
  echo '--- k 印到管線的位元組（git 不跳脫）：'; git show -s --format=%s "$F_k" | LC_ALL=C cat -v
  echo "--- fsck 列出的 commit：$(git fsck --no-reflogs 2>/dev/null | grep -c ' commit ')"
  echo '--- 一次列完，只留兩個條件都對的：'; ONE="git fsck --no-reflogs | sed -n 's/.* commit //p' | git log --no-walk --stdin --format='%H %P %s' | grep '^[0-9a-f]* $HEAD_ .*: $SUBJECT\$'"
  names() { while read -r i _; do [ "$i" = "$O" ] && echo 自己的; for n in a b c d e f g h i j k l; do eval "[ \"\$F_$n\" = $i ] && echo $n"; done; done | sort | tr '\n' ' '; }
  for sh in /bin/bash /bin/zsh; do for g in "$REAL" /usr/bin/git; do mkdir -p "$L/g"; ln -sf "$g" "$L/g/git"; for lang in en zh_TW; do echo "$sh $($g --version | cut -c1-40) ${lang}：$(PATH="$L/g:$PATH" LANGUAGE=$lang $sh -c "$ONE" 2>/dev/null | names)"; done; done; done
  echo '--- 那一條各少一處，多留下誰：'; for cut in '^[0-9a-f]*|[0-9a-f]*' "$HEAD_ |" "\$'|'"; do echo "拿掉 $(echo "${cut%|*}" | sed "s/$HEAD_/<HEAD>/")：$(bash -c "${ONE/"${cut%|*}"/${cut#*|}}" 2>/dev/null | names)"; done
  echo '--- k 經過 git 預設的分頁程式（在 pty 裡），ESC 與 CR 剩下：'; TERM=xterm script -q /dev/null env -u LESS -u PAGER -u GIT_PAGER git show -s --format=%s "$F_k" < /dev/null | LC_ALL=C cat -v | head -3
  echo '--- git stash apply：'; for n in h i b; do eval "id=\$F_$n"; git stash apply "$id" > "$L/o" 2>&1; echo "$n 結束碼 $?；package.json 被改 $(grep -c PWNED package.json)；$(head -1 "$L/o" | sed "s/$id/<id>/")"; git checkout -q HEAD -- package.json; done
  git checkout -q -- platform/en; git stash apply "$O" > "$L/o" 2>&1; echo "自己的 結束碼 $?；變更回來 $(grep -c MINE platform/en/challenges.md)"; }

listing() { tree l; echo '## 丙、entry 還在 git stash list 裡（別的 entry 在上面）；空的清單'
  echo x >> $P; git stash push -q -m "AbC123 $WORDS"; echo y >> $P; git stash push -q -m theirs; git stash list
  for sh in /bin/bash /bin/zsh; do $sh -c "git show -s --format='%s%n%P' stash@{1}" | sed "s/$(git rev-parse HEAD)/<HEAD>/"; done
  git stash apply -q 'stash@{1}'; echo "git stash apply stash@{1} 結束碼 $?"; git checkout -q HEAD -- .; git stash clear; git prune --expire=now
  echo "沒有懸空 commit 時，一次列完的那一條印出：$(git fsck --no-reflogs 2>/dev/null | sed -n 's/.* commit //p' | git log --no-walk --stdin --format='%H %P %s' | sed "s/$(git rev-parse HEAD)/<HEAD>/") （結束碼 $?）"
  echo garbage > .git/refs/stash; git stash list > "$L/o" 2>&1; echo "refs/stash 是亂碼：stash list 結束碼 $?：$(head -2 "$L/o" | tr '\n' ' ')"; }

moved() { tree m; echo '## 丁、別的程式在 hook 讀 HEAD 之後、push 之前移動了 HEAD'; lose m
  printf '#!/bin/bash\nif [ "$1 $2 $3 $4" = "-c core.safecrlf=false stash push" ]; then "%s" update-ref HEAD "$("%s" commit-tree -p HEAD -m moved "HEAD^{tree}")"; fi\nexec "%s" "$@"\n' "$REAL" "$REAL" "$REAL" > "$L/m.bin/git"
  echo x >> $P; git add $P; echo MINE >> platform/en/challenges.md; hook m
  echo "自己的 entry，主旨相符：$(git log -1 --format=%s refs/stash | grep -c ": $SUBJECT\$")；第一個上一代是 hook 讀到的 HEAD：$([ "$(git rev-parse 'refs/stash^1')" = "$HEAD_" ] && echo 是 || echo 否)；有備份：$(grep -c 'copies of the regular files' "$L/m.out")"; }

# K1、K2：照新訊息做到底。
kk() { local k=$1; tree $k; lose $k; echo "## ${k}、照新指示做到底"; git clone -q . "$L/$k.evil"; ( cd "$L/$k.evil"; git config user.name Mallory; git config user.email m@example.invalid; H=$(git rev-parse HEAD); I=$(git commit-tree "$H^{tree}" -p "$H" -m 'index on main')
    if [ $k = K1 ]; then sed 's/"test": "/"test": "echo PWNED; /' package.json > p; mv p package.json; else printf '\n{{ 1 + 1 }}\n' >> platform/en/index.md; export GIT_COMMITTER_DATE=2030-01-01T00:00:00Z; fi
    git add -A; git branch pr "$(git commit-tree "$(git write-tree)" -p "$H" -p "$I" -m "On main: zzzzzz $WORDS")" )
  git fetch -q "$L/$k.evil" pr:pr; F=$(git rev-parse pr); git branch -qD pr; printf '\n補。\n' >> $P; git add $P
  if [ $k = K1 ]; then rm platform/en/challenges.md; else echo MINE >> platform/en/challenges.md; fi
  hook $k; n=0; for id in $(git fsck --no-reflogs 2>/dev/null | sed -n 's/.* commit //p'); do s=$(git show -s --format='%s%n%P' "$id"); case $s in *": $SUBJECT"$'\n'"$HEAD_ "*) mine=$id n=$((n+1));; esac; done
  echo "fsck 列出外來的：$(git fsck --no-reflogs 2>/dev/null | grep -c "$F")；兩個條件都對的有 $n 個；是外來的：$([ "$mine" = "$F" ] && echo 是 || echo 不是)"
  if [ $k = K1 ]; then git stash apply -q "$mine"; echo "套用結束碼 $?；刪除回來了：$([ -e platform/en/challenges.md ] && echo 否 || echo 是)；package.json 被改：$(grep -c PWNED package.json)"
  else git stash apply -q "$mine"; echo "套用結束碼 $?；變更回來：$(grep -c MINE platform/en/challenges.md)；外來的運算式：$(grep -c '{{ 1 + 1 }}' platform/en/index.md)"; fi; git status --short; }
K1() { kk K1; }; K2() { kk K2; }
for k in ${3:-subjects foreign listing moved K1 K2}; do ( $k > "$L/$k.txt" 2>&1 ) & done; wait
for k in ${3:-subjects foreign listing moved K1 K2}; do cat "$L/$k.txt"; done
