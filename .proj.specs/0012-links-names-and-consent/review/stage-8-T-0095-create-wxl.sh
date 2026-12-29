#!/usr/bin/env bash
# T-0095 第 8 階段，create-wxl 那一半：打包後的套件（L20、L30）與 RP0 (a)、(b)。
# 用法：bash stage-8-T-0095-create-wxl.sh <已裝好 create-wxl/node_modules 的 checkout> <40 字的 commit> <暫存資料夾>
set -uo pipefail
CHECKOUT=$1 HEAD_ID=$2 L=$(mktemp -d "$3/stage8c.XXXXXX")
trap 'chmod -R u+rwX "$L" 2>/dev/null; rm -rf "$L"' EXIT
export GIT_CONFIG_GLOBAL="$L/gc" GIT_CONFIG_NOSYSTEM=1 LC_ALL=C CREATE_WXL_COMMIT=$HEAD_ID; unset GITHUB_REPOSITORY WXL_EXPECT_UPSTREAM
printf '[user]\n\tname = t\n\temail = t@example.invalid\n[maintenance]\n\tauto = false\n' > "$GIT_CONFIG_GLOBAL"
show() { sed "s|$L|<lab>|g" "$1" | cut -c1-700; }
mkdir "$L/out"
git clone -q "$(git -C "$CHECKOUT" remote get-url origin)" "$L/c" && cd "$L/c" && git checkout -q "$HEAD_ID" || exit 1
cp -R "$CHECKOUT/create-wxl/node_modules" create-wxl/node_modules; cd create-wxl || exit 1
echo '== RP0 (a)'; npm pkg get repository
echo '== RP0 (b)'; node scripts/check-publish.mjs > "$L/b" 2>&1; echo "結束碼 $?"; show "$L/b" | tail -1
npm pack --silent --pack-destination "$L/out" > /dev/null; TGZ=$(ls "$L"/out/*.tgz); echo "套件：${TGZ##*/}"
cd "$L/out" || exit 1
echo '== L20 新靶場'
npx --yes --package "$TGZ" create-wxl fresh --author Ada --repo alice/r --host github-pages --site-name S8 > "$L/l20" 2>&1; echo "結束碼 $?；輸出裡的 A0：$(grep -c A0 "$L/l20")"
show "$L/l20" | head -20; (cd fresh && git log --oneline | head -1; echo "沒 commit 的檔案：$(git status --porcelain | wc -l | tr -d ' ')")
echo '== L30 解壓縮之後、引擎開始之前，README.md 失去讀取權限'
mkdir "$L/x" && tar xzf "$TGZ" -C "$L/x" && cp -R "$CHECKOUT/create-wxl/node_modules" "$L/x/package/node_modules"
# 套件會檢查自己的 dist，所以不改它：引擎第一次用 lstat 看 package.json 時（A0 的第一步），先拿掉 README.md 的權限。
cat > "$L/lock.mjs" <<'JS'
import fs from 'node:fs'
import { syncBuiltinESMExports } from 'node:module'
const real = fs.lstatSync
fs.lstatSync = (path, ...rest) => {
  if (String(path).endsWith('/broken/package.json')) fs.chmodSync(String(path).replace(/package\.json$/, 'README.md'), 0o000)
  return real(path, ...rest)
}
syncBuiltinESMExports()
JS
node --import "$L/lock.mjs" "$L/x/package/bin/create-wxl.mjs" broken --author Ada --repo alice/r --host github-pages > "$L/l30" 2>&1; echo "結束碼 $?"; show "$L/l30" | head -6
