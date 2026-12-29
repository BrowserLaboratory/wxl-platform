#!/bin/bash
# T-0094, TQ11: a new challenge whose folder is itself a link. Usage, from a checkout with node_modules: measure-linked-folder.sh [commit]
R=$(git rev-parse --show-toplevel); C=${1:-HEAD}; C=$(git rev-parse $C); T=$(cd "$(mktemp -d)"&&pwd -P); trap 'rm -rf "$T"' EXIT
export GIT_CONFIG_NOSYSTEM=1 GIT_CONFIG_GLOBAL=$T/gc NODE_NO_WARNINGS=1; git config -f $T/gc user.name t; git config -f $T/gc user.email t@example.invalid
git clone -q --shared "$R" $T/r; cd $T/r; git checkout -q $C; ln -s "$R/node_modules" node_modules; echo node_modules>>.git/info/exclude
N="node --experimental-strip-types"; say(){ sed "s#$T#<tmp>#g" | grep -v '^$' | cut -c1-230 | head -${1:-6} | sed 's/^/    /'; }
mkhook(){ mkdir -p .git/hk; printf '#!/bin/bash\nexec bash scripts/pre-commit.sh\n'>.git/hk/pre-commit; chmod +x .git/hk/pre-commit; git config core.hooksPath .git/hk; }; mkhook; B=$(git rev-parse HEAD)
try(){ # name, which folders are links: decl | both, brief kind
 local n=$1 k=$2; echo "== $n, link: $k"
 rm -rf $T/out; mkdir -p $T/out/$n/src $T/out/brief; sed 's/^number:.*/number: 90/; /wasmModule/d' platform/challenge/door-is-open/challenge.yaml>$T/out/$n/challenge.yaml; cp platform/challenge/door-is-open/src/* $T/out/$n/src/ 2>/dev/null; cp platform/zh-TW/challenge/door-is-open/index.md $T/out/brief/
 ln -s $T/out/$n platform/challenge/$n
 case $k in both) ln -s $T/out/brief platform/zh-TW/challenge/$n;; decl) mkdir platform/zh-TW/challenge/$n; cp $T/out/brief/index.md platform/zh-TW/challenge/$n/;; esac
 git add -f platform/challenge/$n platform/zh-TW/challenge/$n 2>/dev/null; echo "  staged:"; git diff --cached --name-only | say
 git commit -qm x >o 2>&1; echo "  hook: exit $?"; say <o; echo "  commit made: $([ "$(git rev-parse HEAD)" = $B ] && echo no || echo yes)"
 $N scripts/challenge-validate.ts $n >o 2>&1; echo "  challenge:validate $n: exit $?"; say <o
 $N scripts/generate-redirects.ts >o 2>&1; echo "  redirects:generate: exit $?"; say 4 <o
 rm -f o; git reset -q --hard $B; git clean -ffdq platform; }
git log -1 --format='%h %s'; try newone decl; try newone both; try dist decl; try dist both
