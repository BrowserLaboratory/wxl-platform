#!/usr/bin/env bash
# Whose ignore rule is it? Measured for spec 0012, "Paths in the answer" (Q14).
# Run: bash measure-rule-source.sh    Works in a new temporary folder and removes it.
# <tmp> in the output stands for that folder. Uses no configuration of the machine's.
set -u
T=$(cd "$(mktemp -d)" && pwd -P)
trap 'rm -rf "$T"' EXIT
export GIT_CONFIG_NOSYSTEM=1 GIT_CONFIG_GLOBAL="$T/gitconfig" LC_ALL=C
unset GIT_DIR GIT_WORK_TREE GIT_INDEX_FILE GIT_CEILING_DIRECTORIES
: > "$T/gitconfig"
git config -f "$T/gitconfig" user.name t; git config -f "$T/gitconfig" user.email t@example.invalid
git config -f "$T/gitconfig" protocol.file.allow always
show() { sed -e "s#$T#<tmp>#g" -e 's/^/  /'; }
# ask <folder> <path>...: the two calls of "Asking git", from that folder
ask() {
  local dir=$1 p; shift
  for p in "$@"; do
    echo "  \$ check-ignore $p   (in ${dir/#$T/<tmp>})"
    (cd "$dir" && { printf '%s\0' "$p" | git -c core.fsmonitor=false check-ignore -v -z --stdin 2>&1; echo "exit ${PIPESTATUS[1]}"; } | tr '\0' '|' | sed 's/|exit/|\n  exit/') | show
  done
  echo "  \$ rev-parse --show-toplevel --git-common-dir"
  (cd "$dir" && git rev-parse --show-toplevel --git-common-dir 2>&1; echo "exit $?") | show
}
new() { git init -q "$T/$1"; git -C "$T/$1" commit -q --allow-empty -m x; }
h() { printf '\n== %s\n' "$*"; }
git --version; uname -sr

h "1 the range in another repository: every kind of source"
new a; mkdir -p "$T/a/range/sub"; echo 'glob/' > "$T/g.ignore"; git config -f "$T/gitconfig" core.excludesFile "$T/g.ignore"
echo 'up/' > "$T/a/.gitignore"; echo 'info/' >> "$T/a/.git/info/exclude"; echo 'own/' > "$T/a/range/.gitignore"; echo 'nest/' > "$T/a/range/sub/.gitignore"
ask "$T/a/range" up/f info/f own/f sub/nest/f glob/f
h "2 the same after git init in the range"
git init -q "$T/a/range"; ask "$T/a/range" up/f info/f own/f sub/nest/f glob/f
h "3 one file, ignored by the repository above and by the global file; then git init"
new b; mkdir "$T/b/range"; echo 'both/' > "$T/b/.gitignore"; echo 'both/' >> "$T/g.ignore"
ask "$T/b/range" both/f; git init -q "$T/b/range"; echo '  -- after git init'; ask "$T/b/range" both/f

h "4 info/exclude: ordinary, a folder below, linked worktree, a folder below it"
new c; echo 'ex/' >> "$T/c/.git/info/exclude"; git -C "$T/c" worktree add -q "$T/cw" 2>/dev/null; mkdir "$T/c/range" "$T/cw/range"
for d in c c/range cw cw/range; do ask "$T/$d" ex/f; done
h "5 info/exclude: --separate-git-dir, submodule, nested submodule"
git init -q --separate-git-dir="$T/sep.git" "$T/sep"; echo 'ex/' >> "$T/sep.git/info/exclude"; ask "$T/sep" ex/f
new in; new mid; git -C "$T/mid" submodule --quiet add "$T/in" b; git -C "$T/mid" commit -qm s
new out; git -C "$T/out" submodule --quiet add "$T/mid" a; git -C "$T/out" submodule --quiet update --init --recursive
for g in a a/modules/b; do echo 'ex/' >> "$T/out/.git/modules/$g/info/exclude"; done
ask "$T/out/a" ex/f; ask "$T/out/a/b" ex/f

h "6 counterexample: the range is the top, core.excludesFile is a relative path out of it"
new d; echo 'rel/' > "$T/outside.ignore"; git -C "$T/d" config core.excludesFile ../outside.ignore; ask "$T/d" rel/f
h "7 counterexample: the range is the top, its .gitignore is a link out of it"
new e; echo 'lnk/' > "$T/linked.ignore"; ln -s "$T/linked.ignore" "$T/e/.gitignore"; ask "$T/e" lnk/f
h "8 the range is the top, its .git is a link out of it"
new f; echo 'ex/' >> "$T/f/.git/info/exclude"; mv "$T/f/.git" "$T/f.git"; ln -s "$T/f.git" "$T/f/.git"; ask "$T/f" ex/f
h "9 core.excludesFile set in the repository's own config, an absolute path into the range"
new i; echo 'in/' > "$T/i/my.ignore"; git -C "$T/i" config core.excludesFile "$T/i/my.ignore"; ask "$T/i" in/f
h "10 a folder in a bare repository"
git init -q --bare "$T/bare.git"; mkdir "$T/bare.git/range"; ask "$T/bare.git/range" x/f
h "11 GIT_DIR of a repository elsewhere, inherited; then git init"
mkdir "$T/j"; export GIT_DIR="$T/c/.git"; ask "$T/j" ex/f; unset GIT_DIR; git init -q "$T/j"; echo '  -- after git init'; GIT_DIR="$T/c/.git" ask "$T/j" ex/f
h "12 the working folder given in another letter case"
new Case; echo 'k/' > "$T/Case/.gitignore"; if [ -d "$T/case" ]; then ask "$T/case" k/f; else echo '  not measured: the file system tells the two apart'; fi
h "13 core.excludesFile written with ~"
new l; mkdir "$T/home"; echo 'til/' > "$T/home/g.ignore"; git -C "$T/l" config core.excludesFile '~/g.ignore'; HOME="$T/home" ask "$T/l" til/f
h "14 inside the hook of a git commit in a linked worktree"
mkdir "$T/hooks"; cat > "$T/hooks/pre-commit" <<'H'
#!/usr/bin/env bash
echo "GIT_DIR=${GIT_DIR-unset}"; printf 'ex/f\0' | git check-ignore -v -z --stdin | tr '\0' '|'; echo
git rev-parse --show-toplevel --git-common-dir
H
chmod +x "$T/hooks/pre-commit"; git -C "$T/c" config core.hooksPath "$T/hooks"; git -C "$T/cw" commit -q --allow-empty -m y 2>&1 | show
