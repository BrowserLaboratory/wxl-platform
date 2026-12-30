#!/usr/bin/env bash
# T-0097 第 8 階段，create-wxl 那一半：打包後的套件（E13）與 RP0 (a)、(b)。
# 用法：bash stage-8-T-0097-create-wxl.sh <已裝好 create-wxl/node_modules 的 checkout> <40 字、已推上去的 commit> <暫存資料夾>
set -uo pipefail
CHECKOUT=$1 HEAD_ID=$2 L=$(mktemp -d "$3/stage8c.XXXXXX")
trap 'chmod -R u+rwX "$L" 2>/dev/null; rm -rf "$L"' EXIT
export GIT_CONFIG_GLOBAL="$L/gc" GIT_CONFIG_NOSYSTEM=1 CREATE_WXL_COMMIT=$HEAD_ID; unset GITHUB_REPOSITORY WXL_EXPECT_UPSTREAM LC_ALL
printf '[user]\n\tname = t\n\temail = t@example.invalid\n[maintenance]\n\tauto = false\n' > "$GIT_CONFIG_GLOBAL"
mkdir "$L/out"
git clone -q "$(git -C "$CHECKOUT" remote get-url origin)" "$L/c" && cd "$L/c" && git checkout -q "$HEAD_ID" || exit 1
cp -R "$CHECKOUT/create-wxl/node_modules" create-wxl/node_modules; cd create-wxl || exit 1
echo '== RP0 (a)'; npm pkg get repository
echo '== RP0 (b)'; node scripts/check-publish.mjs > "$L/b" 2>&1; echo "結束碼 $?"; tail -1 "$L/b" | cut -c1-300
npm pack --silent --pack-destination "$L/out" > /dev/null; TGZ=$(ls "$L"/out/*.tgz); echo "套件：${TGZ##*/}"
cd "$L/out" || exit 1
one() { # $1 說明，$2 資料夾名稱，$3 LANG
  echo "== $1"
  LANG=$3 npx --yes --package "$TGZ" create-wxl --no-setup -- "$2" > "$L/o" 2>&1; echo "結束碼 $?"
  python3 -I - "$L/o" <<'PY'
import sys, unicodedata
t = open(sys.argv[1], encoding='utf-8').read()
raw = sorted({'%04X' % ord(c) for c in t if unicodedata.category(c) in ('Cc', 'Cf', 'Zl', 'Zp') and c not in '\n\u200c\u200d'})
print('原始字元：', raw or '沒有')
for l in t.split('\n'):
    if 'cd ' in l or 'command' in l or '指令' in l: print('  ', l[:200])
PY
}
one 'U+202E，英文' "$(printf 'r\342\200\256x')" en_US.UTF-8
one 'U+200B，中文' "$(printf 'r\342\200\213y')" zh_TW.UTF-8
one 'ESC，英文' "$(printf 'r\033z')" en_US.UTF-8
one 'U+200D，英文：指令照印' "$(printf 'r\342\200\215w')" en_US.UTF-8
