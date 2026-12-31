#!/usr/bin/env bash
# epic 0012 結案驗收（traceability.md「Stage 8」的 close-out 列，CA12）：
# 兩種建立靶場的方式，各走到 hook 接受的第一次 commit，與結束碼 0 的 pnpm build。
# 用法：bash stage-8-close-out.sh <create-wxl|fork-init> <已裝好 create-wxl/node_modules 的 checkout> <40 字、已推上去的 commit> <暫存資料夾>
set -uo pipefail
WAY=$1 CHECKOUT=$2 HEAD_ID=$3 L=$(mktemp -d "$4/closeout.XXXXXX")
trap 'chmod -R u+rwX "$L" 2>/dev/null; rm -rf "$L"' EXIT
export GIT_CONFIG_GLOBAL="$L/gc" GIT_CONFIG_NOSYSTEM=1 CARGO_TARGET_DIR="$4/target-$1"
unset GITHUB_REPOSITORY WXL_EXPECT_UPSTREAM
printf '[user]\n\tname = t\n\temail = t@example.invalid\n[maintenance]\n\tauto = false\n' > "$GIT_CONFIG_GLOBAL"
step() { # 說明，指令…：印結束碼與最後幾行
  local name=$1; shift; "$@" > "$L/o" 2>&1; local rc=$?
  echo "== $name｜結束碼 $rc"; [ $rc = 0 ] || sed "s|$L|<lab>|g" "$L/o" | tail -25; return $rc; }
git clone -q "$(git -C "$CHECKOUT" remote get-url origin)" "$L/c" && git -C "$L/c" checkout -q "$HEAD_ID" || exit 1
SET=(--author Ada --repo ada/r --host github-pages --site-name '結案靶場')
if [ "$WAY" = create-wxl ]; then
  cp -R "$CHECKOUT/create-wxl/node_modules" "$L/c/create-wxl/node_modules"
  (cd "$L/c/create-wxl" && npm pack --silent --pack-destination "$L" > /dev/null)
  cd "$L" || exit 1
  CREATE_WXL_COMMIT=$HEAD_ID step '打包後的 create-wxl 建立靶場' npx --yes --package "$(ls "$L"/*.tgz)" create-wxl r "${SET[@]}" --primary-locale zh-TW || exit 1
  cd r || exit 1; echo "工具做的 commit：$(git log --oneline | wc -l | tr -d ' ')"
  step 'pnpm install' pnpm install --frozen-lockfile --prefer-offline || exit 1
else
  cd "$L/c" || exit 1; git switch -q -c range
  step 'pnpm install' pnpm install --frozen-lockfile --prefer-offline || exit 1
  step 'pnpm fork:init' pnpm fork:init "${SET[@]}" --primary-locale zh-TW || exit 1
fi
ls -l .git/hooks/pre-commit | awk '{print "hook：" $1}'
# keygen 要範本：README 的順序是先 wasm:build（或 pnpm dev），再建立題目。
step 'pnpm wasm:build' pnpm wasm:build || exit 1
step 'create:challenge（flask）' pnpm create:challenge --name first-flask --backend flask --title 第一題 || exit 1
git add -A; echo "stage 的檔案：$(git diff --cached --name-only | wc -l | tr -d ' ')"
if step '第一次 git commit' git commit -m first; then sed "s|$L|<lab>|g" "$L/o" | grep -a 'pre-commit' | head; fi
echo "commit 之後沒 commit 的檔案：$(git status --porcelain | wc -l | tr -d ' ')"
step 'pnpm build' pnpm build
for p in index.html challenge/first-flask/index.html en/index.html; do [ -f ".vitepress/dist/$p" ] && echo "有 $p" || echo "沒有 $p"; done
grep -o '<title>[^<]*' .vitepress/dist/index.html
