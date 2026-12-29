#!/bin/bash
# T-0094, TQ9 and TQ10: what the pre-commit hook does, by real commits in a throwaway clone.
# Usage, from a checkout with node_modules: measure-hook-T-0094.sh plain
# "proto" also applies a patch named by PROTO; the patch behind the recorded output is not kept.
V=${1:-plain}; R=$(git rev-parse --show-toplevel); S=$(cd "$(mktemp -d)"&&pwd -P); D=$S/h; trap 'rm -rf "$S"' EXIT
git clone -q "$R" $D; cd $D; git checkout -q efd25c3; ln -s "$R/node_modules" node_modules; echo node_modules>>.git/info/exclude
[ $V = proto ] && { git apply "$PROTO"; git -c core.hooksPath=/dev/null add -A scripts tests; }
git config user.name t; git config user.email t@example.invalid; mkdir -p .hk; printf '#!/bin/bash\nexec bash scripts/pre-commit.sh\n'>.hk/pre-commit; chmod +x .hk/pre-commit; echo .hk>>.git/info/exclude
c(){ git -c core.hooksPath=.hk commit -qm "$1" >$D/.hk/out 2>&1; echo "  exit $?"; grep -v '^$' $D/.hk/out | cut -c1-170 | sed 's/^/    /' | head -${2:-9}; git -c core.hooksPath=/dev/null reset -q --hard "$B"; git clean -fdq platform; }
base(){ git -c core.hooksPath=/dev/null commit -qm base --allow-empty; B=$(git rev-parse HEAD); }
mk(){ mkdir -p platform/challenge/$1/src platform/zh-TW/challenge/$1; sed "s/^number:.*/number: $2/; /wasmModule/d" platform/challenge/door-is-open/challenge.yaml>platform/challenge/$1/challenge.yaml; cp platform/challenge/door-is-open/src/* platform/challenge/$1/src/ 2>/dev/null; cp platform/zh-TW/challenge/door-is-open/index.md platform/zh-TW/challenge/$1/; git add -f platform/challenge/$1 platform/zh-TW/challenge/$1; }
echo "== $V"; base
for n in dist logs plain-one; do mk $n 90; node --experimental-strip-types --no-warnings scripts/generate-redirects.ts --staged --root . >platform/public/_redirects 2>/dev/null || git checkout -q platform/public/_redirects; git add platform/public/_redirects; base
 echo "- $n: out of the index, folder left on disk"; git rm -rq --cached platform/challenge/$n platform/zh-TW/challenge/$n; c rm
 rm -rf platform/challenge/$n platform/zh-TW/challenge/$n; git -c core.hooksPath=/dev/null reset -q --hard HEAD~1; B=$(git rev-parse HEAD); done
echo "- git rm of an ordinary challenge, an ignored src/__pycache__/x.pyc stays"; mk plain-two 91; base; mkdir -p platform/challenge/plain-two/src/__pycache__; :>platform/challenge/plain-two/src/__pycache__/x.pyc; git rm -rq platform/challenge/plain-two platform/zh-TW/challenge/plain-two; ls platform/challenge/plain-two; c rm; rm -rf platform/challenge/plain-two
P=platform/challenge/door-is-open/src; echo outside-text>$S/out-$V.txt
echo "- one source file becomes a link: only that"; f=$(ls $P | head -1); echo x>$P/extra.txt; git add $P; base; rm $P/extra.txt; ln -s $S/out-$V.txt $P/extra.txt; git add $P; git diff --cached --name-status; c T
echo "- the same, and another source file changed"; rm $P/extra.txt; ln -s $S/out-$V.txt $P/extra.txt; echo '# x'>>$P/app.py; git add $P; git diff --cached --name-status; c TM
echo "- a new link"; ln -s $S/out-$V.txt $P/new.txt; git add $P; git diff --cached --name-status; c A
echo "- the brief becomes a link"; b=platform/zh-TW/challenge/door-is-open/index.md; cp $b $S/b-$V.md; rm $b; ln -s $S/b-$V.md $b; git add $b; git diff --cached --name-status; c B
