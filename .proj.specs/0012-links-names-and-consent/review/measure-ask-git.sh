#!/bin/bash
# T-0094 stage 5: every row of "Asking git". Usage: measure-ask-git.sh A|B|C|D|E|F, or nothing for all, side by side. Uses no configuration of the machine and removes its folder.
[ $# -eq 0 ] && { for g in A B C D E F; do bash "$0" $g > "${TMPDIR:-/tmp}/ask-git-$$-$g" 2>&1 & done; wait; cat "${TMPDIR:-/tmp}"/ask-git-$$-?; rm -f "${TMPDIR:-/tmp}"/ask-git-$$-?; exit; }
S=$(cd "$(dirname "$0")"&&pwd); T=$(cd "$(mktemp -d)"&&pwd -P); trap 'chmod -R u+rwx "$T" 2>/dev/null; rm -rf "$T"' EXIT
export GIT_CONFIG_NOSYSTEM=1 GIT_CONFIG_GLOBAL=$T/gc; : >$T/gc; unset GIT_DIR GIT_WORK_TREE GIT_INDEX_FILE
cat > $T/run.mjs <<J
import {ask} from '$S/prototype-ask-git.mjs'
const [,,label,root,limit,...p]=process.argv; const t=performance.now(); const a=ask(root,p.length?p:['logs/x'],{limit:+limit||10000})
console.log(label.padEnd(58),JSON.stringify(a).replaceAll('$T','<tmp>'),Math.round(performance.now()-t)+'ms')
J
a(){ node $T/run.mjs "$@"; }; R=$T/o/range
case $1 in
A) mkdir -p $T/none; a 'a no git on PATH' $T/none 0 >/dev/null; N=$(command -v node); PATH=/nonexistent $N $T/run.mjs 'a no git on PATH' $T/none 0
 a 'b no repository' $T/none 0; GIT_TRACE2=1 a 'b with GIT_TRACE2=1' $T/none 0
 mkdir -p $T/c1/.git; a 'c empty .git in root' $T/c1 0; git init -q $T/c2; echo x>$T/c2/.git/HEAD; a 'c damaged HEAD in root' $T/c2 0
 mkdir $T/c3; echo 'gitdir: /nonexistent/x'>$T/c3/.git; a 'f broken .git file in root' $T/c3 0
 mkdir $T/c4; echo junk>$T/c4/.git; a 'f .git file without gitdir: in root' $T/c4 0; mkdir $T/c5; : >$T/c5/.git; a 'f empty .git file in root' $T/c5 0
 mkdir $T/c6; ln -s nowhere $T/c6/.git; a '? .git a dangling link in root' $T/c6 0; mkdir $T/c7; mkfifo $T/c7/.git; a '? .git a FIFO in root' $T/c7 3000
 git init -q $T/c8; chmod 000 $T/c8/.git; a '? .git folder mode 000' $T/c8 0; mkdir $T/c9; echo 'gitdir: x'>$T/c9/.git; chmod 000 $T/c9/.git; a '? .git file mode 000' $T/c9 0
 mkdir -p $T/ca/r; echo 'gitdir: /nonexistent/x'>$T/ca/.git; a 'f broken .git file above' $T/ca/r 0; mkdir -p $T/cb/.git $T/cb/r; a 'b empty .git above' $T/cb/r 0;;
B) git init -q $T/o; mkdir -p $R; echo logs/>$T/o/.gitignore; a 'e ignored by outer' $R 0; a 'd clear' $R 0 ok/x; printf '**/logs/*\n!**/logs/x\n'>$T/o/.gitignore; a 'e taken back by !' $R 0; a 'e mixed' $R 0 logs/x logs/y
 echo logs/>$T/o/.gitignore; mkdir $R/.git; a 'N43 empty .git in root, outer sound' $R 0; rm -r $R/.git; mkdir $R/logs; :>$R/logs/x; git -C $T/o add -f range/logs/x; a 'tracked by outer' $R 0
 ln -s $T $R/lnk; a 'f path behind a link' $R 0 lnk/x; a 'f path outside' $R 0 ../../x; echo '*.log'>>$T/o/.gitignore; a 'odd names' $R 0 $'a\nb.log' 'a"b.log' '中 文.log'
 mkdir $T/o2; git init -q $T/o2; printf 'logs/\n!logs/\n' >$T/o2/.gitignore; a 'dir rule negated' $T/o2 0; printf '\\!x\n'>$T/o2/.gitignore; a 'pattern \!x (a literal !)' $T/o2 0 '!x'
 printf 'logs/\n'>$T/g.ig; git config -f $T/gc core.excludesFile $T/g.ig; :>$T/o2/.gitignore; a 'global' $T/o2 0;;
C) git init -q $T/u; echo logs/>$T/u/.gitignore; mkdir $T/u/r
 GIT_TEST_ASSUME_DIFFERENT_OWNER=1 a 'f owner not trusted, root' $T/u 0; GIT_TEST_ASSUME_DIFFERENT_OWNER=1 a 'f owner not trusted, above' $T/u/r 0
 git init -q --bare $T/b.git; mkdir $T/b.git/r; a 'f bare' $T/b.git/r 0
 echo bad>$T/gc2; GIT_CONFIG_GLOBAL=$T/gc2 a 'f broken global config' $T/u 0; GIT_CONFIG_GLOBAL=$T/gc2 a 'f broken global config, no repo' $T 0
 a 'f root missing' $T/nope 0;;
D) git init -q $T/u; echo logs/>$T/u/.gitignore; mkdir $T/p; G=$(command -v git); f(){ printf '#!/bin/bash\n%s\n' "$1">$T/p/git; chmod +x $T/p/git; }; export PATH=$T/p:$PATH
 f 'echo partial >&2; exec sleep 30'; a 'f hang, text on stderr, limit 1 s' $T/u 1000; f 'trap "" TERM; sleep 4'; a 'f ignores TERM; child keeps the pipes; limit 1 s' $T/u 1000
 f 'kill -TERM $$'; a 'f ended by a signal' $T/u 0; f 'exit 0'; a 'exit 0 and no output' $T/u 0; f 'exit 3'; a 'f exit 3, no text' $T/u 0
 f 'exec sleep 30 </dev/null'; a 'never reads stdin, 200 kB' $T/u 1000 $(for i in $(seq 4000); do echo aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa$i; done)
 f 'exit 1'; a 'exits before reading stdin, 200 kB' $T/u 0 $(for i in $(seq 4000); do echo aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa$i; done)
 f "case \"\$*\" in *rev-parse*) exec sleep 30;; esac; exec $G \"\$@\""; a 'f rev-parse hangs' $T/u 1000; chmod -x $T/p/git; a 'first git on PATH not executable' $T/u 0; f x; printf 'junk'>$T/p/git; a 'first git not a program' $T/u 0
 rm -r $T/p; ln -s $T/u $T/p; printf '#!/bin/sh\ntouch %s/TRACE\n' $T>$T/u/git; chmod +x $T/u/git; a 'N23 PATH folder a link into the range' $T/u 0; rm $T/p; mkdir $T/p; ln -s $T/u/git $T/p/git; a 'N23 git a link into the range' $T/u 0
 rm -r $T/p; cd $T/u; PATH=:.:rel:$T/u:$PATH a 'N23 empty, ., relative, root' $T/u 0; git config core.fsmonitor $T/u/git; a 'N23 fsmonitor' $T/u 0; [ -e $T/TRACE ]&&echo 'TRACE LEFT'||echo 'no trace';;
E) # inside a real hook, and GIT_DIR
 git init -q $T/u; cd $T/u; git config user.name t; git config user.email t@e.invalid; echo logs/>.gitignore; mkdir -p .h; printf '#!/bin/sh\nnode %s/run.mjs "hook" %s 0 logs/x >&2\n' $T $T/u>.h/pre-commit; chmod +x .h/pre-commit; git config core.hooksPath .h; git add .gitignore; git commit -qm 1
 mkdir logs; :>logs/x; git add -f logs/x; git commit -qm 2; mkdir $T/z; GIT_DIR=$T/u/.git a 'GIT_DIR elsewhere' $T/z 0; GIT_WORK_TREE=$T/z GIT_DIR=$T/u/.git a 'GIT_DIR and GIT_WORK_TREE' $T/u 0;;
F)
mkdir -p $T/o/range; git init -q $T/o; printf '**/logs/*\n!**/logs/x\n'>$T/o/.gitignore
echo '[bad'>$T/gc2; GIT_CONFIG_GLOBAL=$T/gc2 a 'f broken global config' $T/o; mkdir $T/none; GIT_CONFIG_GLOBAL=$T/gc2 a 'f the same, no repository' $T/none
echo '-- EPIPE: many paths, git ends before it reads them'
for n in 100 1000 5000 20000; do node -e '
const {spawnSync}=require("child_process");const i=("platform/challenge/x/src/some/long/folder/name/file\0").repeat(+process.argv[2]);const r=spawnSync("git",["check-ignore","-v","-z","--stdin"],{cwd:process.argv[1],input:i,env:{...process.env,LC_ALL:"C"}});console.log(process.argv[2]+" paths, "+i.length+" bytes: status",r.status,"error",r.error?.code,"|",String(r.stderr).trim())' $T/none $n; done
echo '-- /usr/bin/git where the developer tools cannot be found'
for d in /nonexistent; do printf 'logs/x\0'|DEVELOPER_DIR=$d /usr/bin/git check-ignore -v -z --stdin >$T/x.o 2>$T/x.e; echo "DEVELOPER_DIR=$d exit $? stdout $(wc -c<$T/x.o) stderr: $(cat $T/x.e)"; done; xcode-select -p; strings -a /usr/bin/git | grep -i 'xcselect\|xcrun\|xcode' | head -5; strings -a /usr/lib/libxcselect.dylib 2>/dev/null | grep -i 'developer tools' | head
echo '-- info/exclude itself a link'
git init -q $T/m; git -C $T/m -c user.name=t -c user.email=t@e.invalid commit -q --allow-empty -m x; echo 'ex/'>$T/shared; ln -sf $T/shared $T/m/.git/info/exclude; git -C $T/m worktree add -q $T/mw 2>/dev/null; a 'main' $T/m 0 ex/f; a 'linked worktree' $T/mw 0 ex/f
echo '-- a repository inside src/'
git init -q $T/r; mkdir -p $T/r/src; git init -q $T/r/src/sub; :>$T/r/src/sub/f; a 'untracked embedded repository' $T/r 0 src/sub/f; git -C $T/r/src/sub add f; git -C $T/r/src/sub -c user.name=t -c user.email=t@e.invalid commit -qm x; git -C $T/r add src 2>/dev/null; a 'the same as a gitlink in the index' $T/r 0 src/sub/f
echo '-- PATH and Path both set'
node -e 'import("'$S'/prototype-ask-git.mjs").then(m=>console.log(m.findGit({env:{Path:"/nowhere",PATH:process.env.PATH},root:"/tmp"})??"none found: the first of the two names was read"))'
;;
esac
