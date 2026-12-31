#!/usr/bin/env bash
# pre-commit hook: validate staged challenges and regenerate platform/public/_redirects
#
# It triggers when the staged snapshot differs from HEAD at a watched path (added, copied, modified,
# renamed, deleted or changed in type): the declaration tree platform/challenge/, the challenge tree
# of every locale on the locale list (platform/<L>/challenge/), platform/public/_redirects itself,
# and range.json (D65, D66, D126), and a page (.md) added, deleted or changed in type under a listed
# locale's folder platform/<L>/ (D154: the old-address rules follow the primary folder's top-level
# entries, so the committed file must follow them). Editing an existing page's content does not
# trigger. A new link in the place of a folder above the challenges (platform/challenge, platform/<L> or
# platform/<L>/challenge) triggers too, and the generator refuses it (0012 N50). A page added in a
# folder that already holds pages, or on a range whose primary locale is not zh-TW, regenerates a
# file equal to the committed one: exit 0, no diff. The bash here knows no
# locale name. A glob pre-filter starts no Node, so a commit that has nothing to do with challenges
# (README.md, platform/public/other.txt) stays a plain git command. A commit that passes it gets the
# exact list from the generator (`--challenge-trees`, the locale list's own folders), and the
# trigger is judged again over that list: platform/public/challenge/ or a folder off the list does
# not trigger. Any other commit passes through untouched, at the cost of one question to git more: whether it adds
# a link right under platform/ or at platform/*/challenge; if so, the generator is asked for its list.
#
# A first commit (no HEAD) that triggers is refused before any change when
# something under platform/ other than _redirects is unstaged or untracked
# (O6): git cannot stash before the first commit, so the message asks for
# every change under platform/ to be staged with git add.
#
# When it triggers:
# 1. Puts the staged snapshot in the working tree under platform/: every other
#    unstaged change and untracked file under platform/ goes into a stash entry
#    of the hook's own, made with a mark of this run. _redirects never
#    enters that entry. When the working tree under platform/
#    already equals HEAD (a cached-only `git rm -r --cached`), git's push stops on an empty
#    patch after it saved its entry; the hook finishes that step itself and goes on (S50 clause 3).
# 2. Validates the staged paths under the challenge trees that the ACMRD filter
#    selects, a brief's index.md among them (challenge-lint-staged.ts, which reads the primary
#    locale from the index's range.json, D122; validation runs before the generator, D121), and only when there is one. A type change (T)
#    under platform/challenge/ is validated too; a brief's triggers regeneration only.
#    A challenge's own folder that is a link in the index names its challenge as well.
# 3. Generates _redirects over the staged snapshot (`generate-redirects.ts --staged`, which reads
#    the index and the index's range.json, never the working tree's). The generator first looks
#    for a link in the place of a folder above the challenges (PL-E07, 0012 N50), then checks
#    the briefs the index holds (D64): a brief with no primary-locale brief, a brief with no
#    declaration, a challenge declared with no brief, a page left outside the locale folders
#    (W6a-W6d, then W6r once). Each such fault would fail CI, so it exits 1 with a line naming the
#    paths and nothing is changed; both run before any other output (D121). The check reads the
#    whole staged snapshot, not only the staged change.
# 4. Restricts generation to the index slugs: per tree, the slugs whose
#    <tree>/<slug>/index.md (a declaration: <slug>/challenge.yaml) is in the index. A file counts
#    only when its own tree lists its slug, so ignored and untracked directories are left out:
#    an untracked declaration folder gets no rules, and an untracked brief leaves its locale's
#    rules pointing at the primary locale's page (D58). Every challenge with a primary-locale
#    brief gets four rules: /en/c/ and /zh-TW/c/, which the copy control gives, and /c/ and
#    /zh/c/, kept for links already handed out. So adding or deleting a translation re-points
#    its locale's rules; it never adds or removes a rule.
# 5. Writes and stages _redirects only after validation and generation
#    succeeded. Afterwards the working tree's _redirects equals the staged one,
#    even if it held an unstaged change before (D3). It never reads or writes
#    _redirects through a link: the file, platform/public and platform are
#    looked at before each use, the first time in the index too, and a bad one
#    stops the commit (0012 D11).
# 6. On every exit, restores the stashed files byte for byte, unless the
#    restore fails, the entry is kept as point 7 says, or the hook finds none
#    of its own (HK9, point 7), and drops the hook's
#    own entry only after that restore completed and the index under
#    platform/ is still the one the entry recorded, or the run is on
#    index.lock (point 7). git stores a stashed
#    file through the repository's attributes (`eol=lf` turns CRLF into LF), so
#    each stashed regular file is put back from a raw copy taken before. Until
#    the git add of step 5 succeeded, every other end looks after two versions of
#    _redirects (0012 D11): the one from before the commit, and one that another
#    program writes while the hook runs. Before the hook writes, the latter
#    stays where it is; otherwise the former is put back, bytes and permissions,
#    after the stash was put back and also when that failed. Whichever version is
#    not in the working tree at the end has a copy, whose place is printed. Not
#    covered: what changes between a look and the use after it, and a version
#    saved after the hook copied the other one and before its git add ends. The
#    hook's temporary folder then stays. An O5 or an O7 during that git add can
#    leave the expected content in the index, and one after it leaves it in the
#    working tree too, also on index.lock, where git discards the staged one. The
#    restore neither removes nor writes a path with a symbolically linked
#    directory above it: it skips and names it on stderr.
# 7. Every way the run ends goes through that restore (O5). A failed git
#    command ends the run under `set -e`; each git listing is written to a file
#    first, since a failure inside `< <( )` would go unseen. SIGINT, SIGTERM,
#    SIGHUP and SIGQUIT end it with 128 + the signal's number once the foreground
#    command, which got the same signal, has ended. A run that ends once the
#    stash push has started, before the hook recorded its entry, reads
#    refs/stash again at the end and claims the entry it gained. An entry is
#    the hook's own only when it is a stash of this run: made on this HEAD, its
#    subject ending with this run's mark and the hook's words (0012 D28). Where
#    there is none, git answers alike for a push that took nothing and for a
#    refs/stash it cannot read; so the hook compares what the push may take with
#    a record from before it, and stops with HK9 when something is gone or
#    cannot be compared. When that record cannot be made, there is no push. While
#    restoring, the hook ignores them. An output that nobody reads any more
#    changes nothing but that its messages are lost. When the restore fails, or
#    stops partway, the entry stays and the hook prints its id, `git stash
#    apply <id>`, and the `git restore` commands that put the files back
#    without touching the index, for when apply refuses because some files
#    are already back (O7). Applying the entry is not byte for byte in the
#    cases D16 (a) names. The hook never drops its entry when the index is
#    missing: when the file GIT_INDEX_FILE names is gone (git removes its
#    index.lock when an interrupted `git commit -a` ends), it does not
#    restore, and the entry stays the same way, with the same `git restore`
#    commands. git can remove the file while the restore runs, so the hook
#    looks for it again once the restore is done. A push
#    that stopped after storing its entry can leave the index under platform/
#    changed. On the repository's own index, the hook then puts the files
#    back, keeps the entry, and W9 prints the `git restore --staged` command
#    that puts the index back; when the restore failed too, W9 prints that
#    command after its first form's. On index.lock (`-a`, `-i`, `-p`), git
#    discards the changed lock when the hook fails, so the hook puts the files
#    back and drops the entry (O5).
#    Besides _redirects the hook writes no index entry under platform/ and
#    does not undo its push's, with one exception: in the S50 clause 3 state
#    (the working tree under platform/ equals HEAD, so the push's patch is
#    empty) it completes git's own `checkout --no-overlay <entry>^2` that git
#    left undone. It runs none of the other commands itself. Their
#    pathspecs start at the top level, so they work in any directory.

set -euo pipefail

# Every pathspec below is read with git's default magic, whatever the
# environment asks for: under GIT_LITERAL_PATHSPECS=1, ':(exclude)' would be a
# literal name, and _redirects would enter the hook's stash.
unset GIT_LITERAL_PATHSPECS GIT_GLOB_PATHSPECS GIT_NOGLOB_PATHSPECS GIT_ICASE_PATHSPECS

REDIRECTS=platform/public/_redirects
# The trigger has two steps. The first is a cheap pre-filter that starts no Node, so that a commit
# with nothing to do with challenges stays a plain git command: any folder's challenge tree, by
# glob (D65, D66). The bash here knows no locale name; the locale list is Node's.
PRESCREEN=(platform/challenge/ ':(glob)platform/*/challenge/**' "$REDIRECTS" range.json)
# A page added, deleted or changed in type under any folder of platform/ also passes the pre-filter:
# the old-address rules follow the primary folder's top-level pages and folders (D154). Editing a
# page's content (M) does not, so an edit stays a plain git command.
PAGES=(':(glob)platform/*/**/*.md')
# A folder above the challenges that becomes a link holds no file there, so neither list above matches it (0012
# N50). `T` too: the link may stand where a file was. Prints the paths
# whose new mode in git's raw lines is a link's, one a line; anything else there, such as a file or a submodule,
# is none of them. In bytes: a name need not be UTF-8.
ABOVE=(':(glob)platform/*' ':(glob)platform/*/challenge')
links_above() {
  git diff --cached --raw --no-renames --diff-filter=AT -- "${ABOVE[@]}" |
    LC_ALL=C sed -n $'s/^:[0-7]* 120000 .*\t//p'
}
# Everything under platform/ except _redirects: what the hook stashes and restores.
REST=(platform/ ":(exclude)$REDIRECTS")

# ── Trigger ─────────────────────────────────────────────────────────────────
changed=0
git diff --cached --quiet --no-renames -- "${PRESCREEN[@]}" || changed=$?
case $changed in
  0)
    pages=0
    git diff --cached --quiet --no-renames --diff-filter=ADT -- "${PAGES[@]}" || pages=$?
    case $pages in
      0)
        LINKS=$(links_above)
        [ -n "$LINKS" ] || exit 0
        ;;
      1) ;;
      *) exit "$pages" ;;
    esac
    ;;
  1) ;;
  *) exit "$changed" ;;
esac
# The pre-filter matched. The second step reads the challenge trees from the generator, which holds
# the locale list: platform/challenge/ and platform/<L>/challenge/ for each locale L on it (D126).
# The list is written to a variable by an assignment, where `set -e` sees node fail; it is split with
# a `read` loop (bash 3.2-compatible, unlike `mapfile`).
TREE_LIST=$(node --experimental-strip-types scripts/generate-redirects.ts --challenge-trees)
TREES=()
while IFS= read -r tree; do
  [ -z "$tree" ] || TREES+=("$tree")
done <<< "$TREE_LIST"
WATCHED=("${TREES[@]}" "$REDIRECTS" range.json)
# True when the only thing that triggers is a new link in the place of a folder above the challenges.
above=false
# Each locale's own folder, platform/<L>/, is its tree without the trailing challenge/; the bash
# still knows no locale name. A page added, deleted or changed in type there triggers too (D154).
PAGES_OF_LOCALES=()
for tree in "${TREES[@]}"; do
  case $tree in
    platform/challenge/) ;;
    */challenge/) PAGES_OF_LOCALES+=(":(glob)${tree%challenge/}**/*.md") ;;
  esac
done
changed=0
git diff --cached --quiet --no-renames -- "${WATCHED[@]}" || changed=$?
case $changed in
  0)
    pages=0
    if [ "${#PAGES_OF_LOCALES[@]}" -gt 0 ]; then
      git diff --cached --quiet --no-renames --diff-filter=ADT -- "${PAGES_OF_LOCALES[@]}" || pages=$?
    fi
    case $pages in
      0)
        # The pre-filter may have matched something else beside a link.
        LINKS=$(links_above)
        for tree in "${TREES[@]}"; do
          case $'\n'$LINKS$'\n' in *$'\n'"${tree%/}"$'\n'* | *$'\n'"${tree%/challenge/}"$'\n'*) above=true ;; esac
        done
        [ "$above" = true ] || exit 0
        ;;
      1) ;;
      *) exit "$pages" ;;
    esac
    ;;
  1) ;;
  *) exit "$changed" ;;
esac

# ── Commit forms ────────────────────────────────────────────────────────────
# git hands the hook the index it commits from in GIT_INDEX_FILE. The index is
# the repository's own when the variable is unset, or names the same file as
# `git rev-parse --git-path index`, or that path followed by `.lock` (`-a`,
# `-i`, `-p`). That path is asked for with GIT_INDEX_FILE removed, since git
# rev-parse would otherwise answer with the variable itself. Both sides are
# compared as physical absolute paths: git hands `.git/index` relative for a
# plain commit, and an absolute, symlink-resolved path for `-a`. Any other
# index is a temporary one (`git commit <path>`, `--only`), where the outcomes
# below cannot hold, so a run that triggers there is refused. CDPATH is cleared
# for the `cd`: an exported one would send a relative `cd .git` elsewhere, or
# make `cd` print the directory into the result. ON_LOCK records the `.lock`
# form: git discards that file when the hook fails, so whatever the run changed
# in it does not stay.
ON_LOCK=false
physical_path() {
  local dir
  dir=$(CDPATH= cd -- "$(dirname "$1")" 2>/dev/null && pwd -P) || return 1
  printf '%s/%s\n' "$dir" "$(basename "$1")"
}
on_own_index() {
  [ -n "${GIT_INDEX_FILE+set}" ] || return 0
  local own given
  own=$(unset GIT_INDEX_FILE; git rev-parse --git-path index) || return 1
  own=$(physical_path "$own") || return 1
  given=$(physical_path "$GIT_INDEX_FILE") || return 1
  [ "$given" = "$own" ] && return 0
  [ "$given" = "$own.lock" ] || return 1
  ON_LOCK=true
}
if ! on_own_index; then
  cat >&2 <<'EOF'
[pre-commit] ✗ This commit names its files (git commit <path>, or --only), so git commits
[pre-commit]   them from a temporary index, where the hook cannot regenerate
[pre-commit]   platform/public/_redirects. Stage the files instead with git add <path>,
[pre-commit]   then run git commit without paths. An editor that commits the files ticked
[pre-commit]   in a list does the same; use its staging area instead.
EOF
  exit 1
fi

# Print one message. In a subshell, and whatever becomes of it: when nobody reads the output any more
# (`git commit 2>&1 | head -1`), bash would otherwise end here, or keep the unwritten text and hand it
# to a later `$( )` (bash 3.2), and what comes after the message would not run or go wrong.
say() { ( printf '%s\n' "$1" >&2 ) || :; }

# ── Looking before touching (0012 D11) ──────────────────────────────────────
# _redirects and the two folders above it are looked at before each of the three times the hook uses the
# file, because its own stash changes the tree in between: before it saves a copy, before it writes the
# generated file, and before it puts the copy back or removes the file. A link, or anything else that is
# not the file or folder itself, is not read or written through; nor is a state that cannot be told.

# look_at <path> file|folder: LOOK_STATE says what is wrong with it, or is empty; LOOK_ABSENT is true
# when nothing is there. A path below a folder that cannot be entered is not absent: `[ -e ]` alone
# would say so. Only a regular file is opened.
look_at() {
  local parent=${1%/*}
  [ "$parent" != "$1" ] || parent=.
  LOOK_STATE='' LOOK_ABSENT=false
  if [ -L "$1" ]; then
    LOOK_STATE='is a symbolic link'
  elif [ ! -e "$1" ]; then
    if ( CDPATH= cd -- "$parent" ) 2>/dev/null; then LOOK_ABSENT=true; else LOOK_STATE='could not be checked'; fi
  elif [ "$2" = folder ]; then
    [ -d "$1" ] || LOOK_STATE='is not a folder'
  elif [ ! -f "$1" ]; then
    LOOK_STATE='is not a regular file'
  elif ! ( : < "$1" ) 2>/dev/null; then # a subshell: in POSIX mode a failed redirection of `:` ends the shell
    LOOK_STATE='could not be read'
  fi
}

# All three levels, from the top. Fails at the first bad one, with LOOK_PATH and LOOK_STATE; below an
# absent folder there is nothing to look at, and LOOK_ABSENT is then true for the file.
look_at_target() {
  for LOOK_PATH in platform platform/public "$REDIRECTS"; do
    if [ "$LOOK_PATH" = "$REDIRECTS" ]; then look_at "$LOOK_PATH" file; else look_at "$LOOK_PATH" folder; fi
    [ -z "$LOOK_STATE" ] || return 1
    [ "$LOOK_ABSENT" = false ] || return 0
  done
}

# The two folders in the index. Where one is a link or a file there, the stash below would put that in the
# place of the folder and delete what git ignores in it, and _redirects (measured). At any stage: an index
# with a conflict lists several.
look_at_index() {
  local entries line
  LOOK_STATE=''
  for LOOK_PATH in platform platform/public; do
    entries=$(git ls-files -s -- "$LOOK_PATH") || exit
    while IFS= read -r line; do
      case $line in
        "120000 "*$'\t'"$LOOK_PATH") LOOK_STATE='is a symbolic link in what is staged'; return 1 ;;
        100*" "*$'\t'"$LOOK_PATH") LOOK_STATE='is a file in what is staged' ;;
      esac
    done <<< "$entries" || exit 1 # bash could not hand the list over (a full disk): nothing was looked at
    [ -z "$LOOK_STATE" ] || return 1
  done
}

# HK1, and HK2 without its last sentence.
refuse_target() {
  say "[pre-commit] ✗ $LOOK_PATH $LOOK_STATE, so the hook will not read or write through it. Put the file or folder itself there and commit again.$1"
  exit 1
}

# After the refusal of a commit that names its files, and before a first commit's, whose advice to stage
# everything under platform/ would stage a link as well.
look_at_target || refuse_target ' Nothing was changed.'
look_at_index || refuse_target ' Nothing was changed.'
# The same loss as at those two folders, where nothing but a link above the challenges triggered: the stash below
# would put it in the place of a folder on the disk and delete what git ignores in it (measured). So the generator
# is asked now: it refuses such a link from the index alone (PL-E07), and its output is not used.
[ "$above" = false ] || node --experimental-strip-types scripts/generate-redirects.ts --staged > /dev/null || exit 1

# True when something under platform/ other than _redirects is unstaged or
# untracked: what the hook stashes. A git failure ends the run (O5).
rest_dirty() {
  local differs=0 untracked
  git diff --quiet -- "${REST[@]}" || differs=$?
  case $differs in
    0) ;;
    1) return 0 ;;
    *) exit "$differs" ;;
  esac
  untracked=$(git ls-files --others --exclude-standard -- "${REST[@]}") || exit
  [ -n "$untracked" ]
}

# ── A first commit (O6) ─────────────────────────────────────────────────────
# git cannot stash before the first commit. With no HEAD, the hook refuses
# before any change when something under platform/ other than _redirects is
# unstaged or untracked; an unstaged _redirects alone needs no stash (D3).
if ! git rev-parse -q --verify HEAD >/dev/null && rest_dirty; then
  cat >&2 <<'EOF'
[pre-commit] ✗ This is the repository's first commit, and something under platform/ is
[pre-commit]   unstaged or untracked. git cannot stash before the first commit, so every
[pre-commit]   change under platform/ must be staged for it: stage it with git add (or remove
[pre-commit]   what should stay out), then run git commit again. Nothing was changed.
EOF
  exit 1
fi

TOP=$(git rev-parse --show-toplevel)
WORK=$(mktemp -d "${TMPDIR:-/tmp}/wxl-pre-commit.XXXXXX")
WORK=$(CDPATH= cd -- "$WORK" && pwd -P)
OWN_ENTRY=""
# Set once the stash push may have started, with refs/stash as it was before.
PUSH_STARTED=false
before=""
# STASH_SUBJECT is the message the hook gives its stash, and HK9 prints it. In front of STASH_WORDS stands the mark
# of this run, the random part of its folder's name: it tells the entry from one that another worktree's hook, or an
# earlier run, made on the same HEAD (0012 D28).
STASH_WORDS='pre-commit: stash unstaged changes'
STASH_SUBJECT="${WORK##*.} $STASH_WORDS"
HEAD_ID=''
# Where the push left no entry of the hook's: `yes` when what it may take is not all where it was, or the hook
# cannot tell; `no`; empty while that is not judged.
TAKEN=''
WROTE=false
STAGED=false
WT_EXISTED=false
# True once the version of _redirects from before the commit is safe: copied, or there was none to copy.
SAVED=false
# Something else than that was there just before the hook wrote, and has a copy of its own; FOUND is what
# the hook knows of it.
REPLACED=false
FOUND=''
# The hook's folder stays, because a message names something in it.
KEEP_WORK=false

# True when a directory above the path, up to and including platform/, is a
# symbolic link: removing or writing the path could then reach outside
# platform/. Paths are relative to the top level, so this needs no `dirname`.
behind_link() {
  local dir=$1
  while [ "${dir%/*}" != "$dir" ]; do
    dir=${dir%/*}
    [ -L "$dir" ] && return 0
  done
  return 1
}

# Put the working tree back from the hook's own stash entry, without touching
# the index: tracked files from the entry's working-tree commit, untracked
# files from its third parent, and files the teacher had deleted from the
# working tree removed again. Then every stashed regular file gets its raw
# bytes back from the copy in $WORK/raw. No path behind a symbolic link is
# removed or written: git itself refuses to remove one, and the hook skips and
# reports any such path before asking git to.
restore_entry() {
  git restore --source="$OWN_ENTRY" --worktree -- "${REST[@]}" || return 1
  if git rev-parse -q --verify "$OWN_ENTRY^3" >/dev/null; then
    GIT_INDEX_FILE="$WORK/untracked-index" git read-tree "$OWN_ENTRY^3" || return 1
    GIT_INDEX_FILE="$WORK/untracked-index" git checkout-index --all --force || return 1
  fi
  local result=0
  ( : > "$WORK/remove" ) || return 1 # a subshell, for the reason given in look_at
  # What a loop skipped is said before anything else is done, also when the loop failed.
  list_removed || result=1
  say_skipped "$LEFT_ALONE"
  [ "$result" -eq 0 ] || return 1
  # Restoring the listed paths from the empty tree removes them from the
  # working tree only. git reads each one as a literal path.
  if [ -s "$WORK/remove" ]; then
    GIT_LITERAL_PATHSPECS=1 git restore --quiet --source="$(git hash-object -t tree /dev/null)" --worktree \
      --pathspec-from-file="$WORK/remove" --pathspec-file-nul || return 1
  fi
  put_copies || result=1
  say_skipped "$NOT_PUT_BACK"
  return "$result"
}

# The two loops of the restore. Functions of their own, so that `return 1` in the middle of one is its answer:
# a `break` would end the loop with status 0, and the hook would drop an entry it had not put back.
list_removed() {
  local path
  while IFS= read -r -d '' path; do
    if behind_link "$path"; then
      skip "$path" "$LEFT_ALONE"
    else
      printf '%s\0' "$path" >> "$WORK/remove" || return 1
    fi
  done < "$WORK/deleted" || return 1
}
put_copies() {
  local path result=0
  while IFS= read -r -d '' path; do
    if behind_link "$path"; then
      skip "$path" "$NOT_PUT_BACK"
      result=1
      continue
    fi
    cp -p -- "$WORK/raw/$path" "$path" || return 1
  done < "$WORK/copied" || return 1
  return "$result"
}

# HK4, a line for each path that was skipped. The paths of one loop are collected in a file and said together,
# so that Node, which puts them in plain form, starts once. A path that cannot be put on that list is said at once.
LEFT_ALONE='left alone, because a directory above it is a symbolic link. The hook removes nothing outside platform/.'
NOT_PUT_BACK='not put back, because a directory above it is a symbolic link. The hook writes nothing outside platform/.'
skip() {
  ( printf '%s\0' "$1" >> "$WORK/skipped" ) 2>/dev/null || say "[pre-commit] $(bash_quoted "$1"): $2"
}
say_skipped() {
  [ -s "$WORK/skipped" ] || return 0
  local path shown forms="$WORK/forms"
  rm -f -- "$forms"
  ( plain_forms < "$WORK/skipped" > "$forms" ) 2>/dev/null || :
  [ -r "$forms" ] || forms=/dev/null
  # A line for each path, in order: an empty one for a path that is not UTF-8, none where Node did not run.
  while IFS= read -r -d '' path; do
    if ! IFS= read -r shown <&3; then
      shown='A path under platform/'
    elif [ -z "$shown" ]; then
      shown=$(bash_quoted "$path")
    fi
    say "[pre-commit] $shown: $1"
  done < "$WORK/skipped" 3< "$forms"
  rm -f -- "$WORK/skipped"
}

# True when this id is the entry this run made: not what refs/stash named before the push; a stash, so a commit
# with two parents or more; the first of them HEAD as it was; and a subject that ends with this run's. git's own
# format would follow the teacher's settings, so the commit is read as it is stored.
own_entry() {
  [ -n "$1" ] && [ "$1" != "$before" ] || return 1
  local text header subject first
  text=$(git cat-file commit "$1" 2>/dev/null) || return 1
  # The header ends at the first empty line; the subject is the line after it, and no other.
  header=${text%%$'\n\n'*}
  subject=${text#*$'\n\n'}
  subject=${subject%%$'\n'*}
  case $header in *$'\nparent '*$'\nparent '*) ;; *) return 1 ;; esac
  first=${header#*$'\nparent '}
  [ "${first%%$'\n'*}" = "$HEAD_ID" ] || return 1
  case $subject in *": $STASH_SUBJECT") ;; *) return 1 ;; esac
}

# What the push may take, in three files named after $1: the working tree's difference from the index (with the
# full ids, so that a changed binary file differs too), the untracked files, and the index's entries. Not the
# bytes of the index file, which git writes anew when it refreshes what it knows of the files. Fails with git's
# exit status, or bash's when a file cannot be written. As at the push, git does not warn of line ends.
record() {
  git -c core.safecrlf=false diff --no-ext-diff --no-textconv --full-index -- "${REST[@]}" > "$WORK/$1.diff" || return
  git ls-files -z --others --exclude-standard -- "${REST[@]}" > "$WORK/$1.untracked" || return
  git ls-files -s -z -- "${REST[@]}" > "$WORK/$1.index"
}

# True when all that the push may take is where it was. git's answers do not show a change of line ends alone,
# so where they are the same, every copy is compared with its file, through no link and waiting for no FIFO.
# What cannot be compared counts as gone (ADR-0011).
as_before_push() {
  local part path
  record after 2>/dev/null || return 1
  for part in diff untracked index; do
    cmp -s -- "$WORK/before.$part" "$WORK/after.$part" || return 1
  done
  while IFS= read -r -d '' path; do
    ! behind_link "$path" && [ ! -L "$path" ] && [ -f "$path" ] && cmp -s -- "$WORK/raw/$path" "$path" || return 1
  done < "$WORK/copied" || return 1
}
# Set at the end only: a signal in between leaves it empty, and the way out judges then.
judge_taken() { if as_before_push; then TAKEN=no; else TAKEN=yes; fi; }

# Drop the hook's own entry, found by its commit id. Fails when git's list cannot be read or does not hold it.
# git drops by name, not by id, so the name is asked for its id once more just before. Should another program
# stash in the instant between that and the drop, its entry goes and the hook's stays, with no word (TB1).
drop_entry() {
  local n=0 id ids
  ids=$(git stash list --format=%H 2>/dev/null) || return 1
  while IFS= read -r id; do
    if [ "$id" = "$OWN_ENTRY" ]; then
      # A list that left out a broken line would number the rest wrongly, and another program may have
      # stashed since: ask for this very name again.
      [ "$(git rev-parse -q --verify "refs/stash@{$n}")" = "$OWN_ENTRY" ] || return 1
      git stash drop --quiet "stash@{$n}"
      return
    fi
    n=$((n + 1))
  done <<< "$ids"
  return 1
}
# HK8. The files are back, so the exit status stays as it is.
dropped() {
  drop_entry || say "[pre-commit] The hook could not remove stash entry $OWN_ENTRY, which it made for your unstaged changes under platform/ other than $REDIRECTS. Those are back in the working tree, so you do not need the entry. To remove it, find the name beside that id with git stash list --format='%gd %H', then run git stash drop with that name right away: without a name git removes the newest entry, and the names shift when an entry is added. If the listing fails or does not show that id, leave it; nothing needs to be done."
}

# The pathspecs of the commands W9 prints: everything under platform/ except
# _redirects, read from the top level (`:(top)`) whatever directory the
# teacher runs them in.
PRINTED_REST="':(top)platform/' ':(top,exclude)$REDIRECTS'"

# The commands W9 prints to put every file back from the entry without
# touching the index: tracked files from its working-tree commit, untracked
# files from its third parent. They overwrite what is there, which W9 says.
restore_commands() {
  local remedy="git restore --source=$OWN_ENTRY --worktree -- $PRINTED_REST"
  if git rev-parse -q --verify "$OWN_ENTRY^3" >/dev/null 2>&1; then
    remedy="$remedy && git restore --overlay --source=$OWN_ENTRY^3 --worktree -- ':(top)platform/'"
  fi
  printf '%s\n' "$remedy"
}

# W9, for O7: the entry stays, and the message says how to apply it. A restore
# that stopped partway leaves some files back, and `git stash apply` then
# refuses ("would be overwritten", "already exists"), so the commands that put
# the files back without the index are printed too.
keep_entry() {
  say "[pre-commit] ✗ Could not put your unstaged changes under platform/ back: $1. They are kept in stash entry $OWN_ENTRY; once the cause is fixed, run: git stash apply $OWN_ENTRY. If it refuses because some of those files are already back, use the commands below instead. They overwrite the files under platform/ with the entry's, so run them before you change anything there; to put them back without touching the index, run: $(restore_commands)"
}

# W9 for a missing index. The files git commit had staged still hold those
# changes, so `git stash apply` can refuse ("would be overwritten").
keep_entry_without_index() {
  say "[pre-commit] ✗ Could not put your unstaged changes under platform/ back: the index this commit ran on is gone (git removes it when an interrupted commit ends). They are kept in stash entry $OWN_ENTRY. git stash apply $OWN_ENTRY can refuse here, since the files the commit had staged still hold those changes. The commands below overwrite the files under platform/ with the entry's, so run them before you change anything there; to put them back without touching the index, run: $(restore_commands)"
}

# True when the index under platform/ is the one the entry recorded (its index
# commit). git stash push with a pathspec stores the entry first, then runs
# `git add`, `git apply --index -R` and `git checkout --no-overlay` (git
# 2.54.0), so a push stopped between those steps leaves the index changed. A
# failed comparison counts as a change.
index_as_stashed() {
  git diff --cached --quiet "$OWN_ENTRY^2" -- "${REST[@]}"
}

# W9's first form gains this line when the push also changed the repository's
# own index: once the files are back, the entry's index commit gives back what
# was staged. The line ends with its command, as the first form's does.
keep_index_too() {
  say "[pre-commit]   The stash push also stopped partway and changed the index: stash entry $OWN_ENTRY keeps what was staged. Once the files are back, the command below overwrites what is staged under platform/, so run it before you stage anything there; to put the index back without touching the working tree, run: git restore --staged --source=$OWN_ENTRY^2 -- $PRINTED_REST"
}

# True when the file GIT_INDEX_FILE names is gone: git removes its index.lock
# when an interrupted commit ends.
index_gone() {
  [ -n "${GIT_INDEX_FILE+set}" ] && [ ! -e "$GIT_INDEX_FILE" ]
}

# W9 when the files are back but the index is not: the entry's index commit
# holds what was staged.
keep_entry_for_index() {
  say "[pre-commit] ✗ Could not put your staged changes under platform/ back: the stash push stopped partway and changed the index. Your unstaged changes and untracked files are back in the working tree, so git stash apply $OWN_ENTRY is not needed; stash entry $OWN_ENTRY keeps what was staged. The command below overwrites what is staged under platform/, so run it before you stage anything there; to put the index back without touching the working tree, run: git restore --staged --source=$OWN_ENTRY^2 -- $PRINTED_REST"
}

# The NUL separated paths on stdin in plain form, one a line (0012 R10).
plain_forms() { node --experimental-strip-types scripts/generate-redirects.ts --plain-form 2>/dev/null; }
# A path as bash or zsh would read it, in ASCII alone, and saying so.
bash_quoted() ( LC_ALL=C; printf '%q (bash-quoted; paste it whole into bash or zsh)' "$1" )

# The absolute path of something in the hook's folder, which then stays, in SHOWN: in plain form, or, when Node
# cannot run or the path is not UTF-8, as `bash_quoted` has it.
keep_and_show() {
  KEEP_WORK=true
  SHOWN=$(printf '%s\0' "$WORK/$1" | plain_forms) || SHOWN=''
  [ -n "$SHOWN" ] || SHOWN=$(bash_quoted "$WORK/$1")
}

# X25: what git said, from a file. Its lines are marked, so that none can pass for one of the hook's.
relay() {
  [ -s "$1" ] || return 0
  local text
  if text=$(node --experimental-strip-types scripts/generate-redirects.ts --relayed < "$1" 2>/dev/null); then
    say "$text"
  else
    say "[pre-commit] git's message is not shown, because Node did not start."
  fi
}

# HK9: the push left no entry of the hook's, and what it may take is not all where it was. It prints two of the four
# things that `own_entry` asks for, so that the teacher can tell this run's entry from any commit made without knowing
# this run's mark (TB1). The folder of the copies is asked for, not their list: the list may be what is gone.
say_taken() {
  local ending=" The hook has no copies of them."
  if [ -d "$WORK/raw" ]; then
    keep_and_show raw
    ending=" The hook's copies of the regular files among those changes are in $SHOWN; nothing else, such as a link or a deletion, is among them."
  fi
  say "[pre-commit] ✗ The hook started git stash push for your unstaged changes under platform/ other than $REDIRECTS and then found no stash entry of its own, so it put nothing back; some of those changes may be missing from the working tree, and what was staged there may have changed too.
[pre-commit]   Before you change anything under platform/, look for this commit's stash entry, if there is one: first in git stash list, then among the commits that git fsck --no-reflogs lists (README.en.md has a line that filters them). Check each one with git show -s --format='%s%n%P%n%H' <id>, where a name such as stash@{0} will do for <id>. Take it for this commit's only if the first line ends with
[pre-commit]     $STASH_SUBJECT
[pre-commit]   and the second line begins with
[pre-commit]     $HEAD_ID
[pre-commit]   which is HEAD as the hook read it before the push; the second line lists the parents, the first one first. Leave every other one alone, whatever its date: it can be from an earlier run, another worktree or someone else's branch. Use git stash apply <id> only for the one where both are right, with the id on the third line for <id>: never with a name such as stash@{0}, which can come to mean another entry when something else stashes, and never without the <id>; it may fail or conflict, and does not bring back what was staged. There may be none, if the push took nothing.$ending"
}

# HK3: the version from before the commit is not in the working tree.
keep_saved() {
  keep_and_show saved
  say "[pre-commit] ✗ $1 $2, so the version of _redirects from before this commit was not put back; it is kept at $SHOWN."
}

# How _redirects compares with the version from before the commit, in SEEN: `same`, or what to say of it.
# A comparison that failed is not a difference, and is not called one.
NOT_COMPARED="could not be compared with the hook's copy"
compare_with_saved() {
  local result=0
  cmp -s -- "$WORK/saved" "$REDIRECTS" || result=$?
  case $result in
    0) SEEN=same ;;
    1) SEEN='was changed while the hook ran' ;;
    *) SEEN=$NOT_COMPARED ;;
  esac
}

# Give _redirects the permissions of its saved copy, and touch nothing else of it.
restore_mode() {
  local want have
  want=$(ls -ld -- "$WORK/saved") && have=$(ls -ld -- "$REDIRECTS") || return 1
  # Not through a link that came since the look.
  [ "${have:0:1}" = - ] || return 1
  want=${want:1:9}
  [ "$want" != "${have:1:9}" ] || return 0
  want="u=${want:0:3},g=${want:3:3},o=${want:6:3}"
  chmod "${want//-/}" "$REDIRECTS" 2>/dev/null
}

# Before `git add` succeeded, leave the version from before the commit in the working tree, or, where
# another program's stands there and the hook has not written, that one. Fails, having said so, when the
# version from before the commit is then not there as it was, or the hook cannot tell: its copy stays.
put_back() {
  if [ "$WT_EXISTED" = false ]; then
    [ "$WROTE" = true ] || return 0
    if look_at_target; then
      if [ "$LOOK_ABSENT" = true ] || rm -f -- "$REDIRECTS" 2>/dev/null; then return 0; fi
      LOOK_STATE='could not be removed'
    fi
    say "[pre-commit] ✗ $LOOK_PATH $LOOK_STATE, so the generated _redirects was not removed."
    return 1
  fi
  if ! look_at_target; then
    keep_saved "$LOOK_PATH" "$LOOK_STATE"
    return 1
  fi
  if [ "$LOOK_ABSENT" = false ]; then
    compare_with_saved
    if [ "$SEEN" = same ]; then
      # The bytes are there, and are not written again.
      if [ "$WROTE" = false ] || restore_mode; then return 0; fi
      keep_and_show saved
      say "[pre-commit] ✗ $REDIRECTS has the bytes it had before this commit, but could not be given its permissions back; a copy that has them is kept at $SHOWN."
      return 1
    fi
    if [ "$WROTE" = false ]; then
      if [ "$SEEN" = "$NOT_COMPARED" ]; then
        keep_and_show saved
        say "[pre-commit] ✗ $REDIRECTS $SEEN, so the hook could not confirm that the version from before this commit is in place; its copy is kept at $SHOWN."
      else
        keep_saved "$REDIRECTS" "$SEEN"
      fi
      return 1
    fi
  fi
  if mkdir -p platform/public 2>/dev/null && cp -p -- "$WORK/saved" "$REDIRECTS" 2>/dev/null; then return 0; fi
  keep_saved "$REDIRECTS" 'could not be written'
  return 1
}

finish() {
  local status=$?
  # Nothing interrupts the restore: signals are ignored from here on, and the
  # processes the restore starts inherit that. Under `set +e` each step looks
  # at its own failure.
  trap '' INT TERM HUP QUIT PIPE
  set +e
  # A signal, or a failed read of refs/stash, can end the run after the push
  # started and before the entry was recorded. The entry of this run that
  # refs/stash gained is still the hook's own. Where there is none, git answers
  # the same for no stash and for a broken refs/stash, so the hook looks at
  # what the push may have taken instead (0012 D28).
  if [ -z "$OWN_ENTRY" ] && [ "$PUSH_STARTED" = true ]; then
    # Once judged, an entry on top is someone else's.
    if [ -z "$TAKEN" ]; then
      local top
      top=$(git rev-parse -q --verify refs/stash 2>/dev/null) || top=""
      if own_entry "$top"; then OWN_ENTRY=$top; else judge_taken; fi
    fi
    if [ "$TAKEN" = yes ]; then
      say_taken
      [ "$status" -ne 0 ] || status=1
    fi
  fi
  if [ -n "$OWN_ENTRY" ]; then
    # The hook never drops its entry when the index is missing: git removes its
    # index.lock when an interrupted `git commit -a` ends, and the commit the
    # hook ran for is gone with it. The entry then stays, as when the restore
    # fails, and W9 says how to apply it. git can remove the lock after this
    # check, while the restore runs (a SIGINT to `git commit -p`); a restore
    # on no index does not remove the files the teacher deleted, so the index
    # is checked again after it, and the entry stays the same way.
    if index_gone; then
      keep_entry_without_index
      [ "$status" -ne 0 ] || status=1
    elif ! restore_entry; then
      keep_entry "the restore failed (see git's message above)"
      # A push that stopped partway can have changed the repository's own
      # index as well; git discards a changed index.lock itself.
      if [ "$ON_LOCK" = false ] && ! index_as_stashed; then keep_index_too; fi
      [ "$status" -ne 0 ] || status=1
    elif index_gone; then
      keep_entry_without_index
      [ "$status" -ne 0 ] || status=1
    elif ! index_as_stashed; then
      if [ "$ON_LOCK" = true ]; then
        # On index.lock (`-a`, `-i`, `-p`) the changed index is git's lock,
        # which git discards when the hook fails: the repository's index never
        # changed, so the entry is not needed and W9 is not printed. The status
        # stays non-zero, so git does discard the lock.
        [ "$status" -ne 0 ] || status=1
        dropped
      else
        # The entry's index commit is then the only record of what was staged.
        keep_entry_for_index
        [ "$status" -ne 0 ] || status=1
      fi
    else
      dropped
    fi
  fi
  # Only now: putting the stash back can turn a link above _redirects into the folder again. Also when
  # that failed. Once the generated file is staged, it stays (0007 O5, O7).
  if [ "$STAGED" = false ] && [ "$SAVED" = true ]; then
    put_back || [ "$status" -ne 0 ] || status=1
    # HK6. Before the hook began to write, what it found is still in its place.
    if [ "$REPLACED" = true ] && [ "$WROTE" = true ]; then
      keep_and_show replaced
      say "[pre-commit] ✗ $REDIRECTS $FOUND; the hook saved what it found there, and that copy is kept at $SHOWN."
    fi
  fi
  [ "$KEEP_WORK" = true ] || rm -rf "$WORK"
  exit "$status"
}
# A signal ends the run through finish with 128 + its number, the same under
# bash 3.2 and bash 5. bash runs the trap once the foreground command (the
# generator, or git), which got the same signal, has ended.
on_signal() {
  # Between the start of finish and its own `trap`: let it go on.
  case " ${FUNCNAME[*]} " in *' finish '*) return 0 ;; esac
  trap '' INT TERM HUP QUIT PIPE
  exit "$1"
}
trap finish EXIT
trap '' PIPE
trap 'on_signal 129' HUP
trap 'on_signal 130' INT
trap 'on_signal 131' QUIT
trap 'on_signal 143' TERM

# The commit id refs/stash names, or nothing when there is no stash. Any other
# failure ends the run: an unread refs/stash would make the teacher's newest
# entry look like the hook's own.
stash_top() {
  local id status=0
  id=$(git rev-parse -q --verify refs/stash) || status=$?
  case $status in
    0) printf '%s\n' "$id" ;;
    1) ;;
    *) exit "$status" ;;
  esac
}

# ── The versions of _redirects before the hook ──────────────────────────────
# Each is a blob id, or `none` when absent. An absent version is HEAD's when
# HEAD has no _redirects either.
blob_of() { git rev-parse -q --verify "$1" 2>/dev/null || echo none; }
HEAD_BLOB=$(blob_of "HEAD:$REDIRECTS")
INDEX_BLOB=$(blob_of ":$REDIRECTS")
WT_BLOB=none
# The first look has seen that it is a regular file, or absent.
if [ -e "$REDIRECTS" ]; then
  cp -p -- "$REDIRECTS" "$WORK/saved"
  WT_EXISTED=true
  WT_BLOB=$(git hash-object -- "$REDIRECTS")
fi
SAVED=true

# Untracked brief and declaration folders directly under a challenge tree, for W4. Ignored
# directories are not listed. The list is written, NUL separated, before the stash takes the
# files off the disk; --describe-untracked words the messages (W4a, W4b), since only Node knows
# which locales the range has. Each git listing below is written to a file first: a failure
# inside `< <( )` would escape `set -e`, and the loop would read an empty list.
# (The pathspecs are the trees themselves, not a glob: with --directory and a glob git lists the
# files of a folder it could have collapsed.)
git ls-files -z --others --exclude-standard --directory --no-empty-directory -- "${TREES[@]}" > "$WORK/untracked-dirs"

# True when the path (ending in `/`) is a folder directly under a challenge tree, platform/challenge/<slug>/
# or platform/<folder>/challenge/<slug>/, and, for a tree other than the declaration tree, holds a
# regular file index.md: a folder without one is no brief (D127). It is no slug yet, so no W4 names it.
untracked_tree_child() {
  case "$1" in */) ;; *) return 1 ;; esac
  local dir=${1%/} slashes
  slashes=${dir//[!\/]/}
  case "$dir" in
    platform/challenge/*) [ "${#slashes}" -eq 2 ] ;;
    platform/*/challenge/*) [ "${#slashes}" -eq 3 ] && [ -f "$1index.md" ] && [ ! -L "$1index.md" ] ;;
    *) return 1 ;;
  esac
}
# When no file under a locale's brief tree platform/<L>/challenge/ is tracked, git lists that tree
# itself, and no folder under it (S50 clause 1, S50-q3): the tree is expanded here, before the stash takes the
# files off the disk (D65), into the briefs it holds, one per `<tree><slug>/index.md` at exactly that
# depth. The listing keeps git's ignore rules and reads `-z` output, so a newline in a name splits
# nothing. platform/challenge/ is no brief tree: while a file under platform/challenge/ is in the
# index, git lists the declaration folders inside it.
: > "$WORK/untracked-list"
while IFS= read -r -d '' path; do
  if untracked_tree_child "$path"; then
    printf '%s\0' "$path" >> "$WORK/untracked-list"
    continue
  fi
  for tree in "${TREES[@]}"; do
    [ "$path" = "$tree" ] && [ "$tree" != platform/challenge/ ] || continue
    git ls-files -z --others --exclude-standard -- "$tree" > "$WORK/tree-files"
    while IFS= read -r -d '' file; do
      case ${file#"$tree"} in
        */index.md) ;;
        *) continue ;;
      esac
      brief=${file%index.md}
      rest=${brief#"$tree"}
      case ${rest%/} in */*) continue ;; esac
      if untracked_tree_child "$brief"; then printf '%s\0' "$brief" >> "$WORK/untracked-list"; fi
    done < "$WORK/tree-files"
  done
done < "$WORK/untracked-dirs"

# ── Stash everything else under platform/ ───────────────────────────────────
# Files the index adds (HEAD has no file at the path, perhaps a directory) and
# the working tree has deleted are not recorded by git stash; they are listed
# here and removed again after the restore. A deleted file that HEAD holds as
# a file is recorded, and git's restore removes it. git also lists a path
# behind a symbolic link as deleted.
: > "$WORK/deleted"
git diff -z --name-only --diff-filter=D -- "${REST[@]}" > "$WORK/deleted-all"
while IFS= read -r -d '' path; do
  [ "$(git cat-file -t "HEAD:$path" 2>/dev/null)" = blob ] || printf '%s\0' "$path" >> "$WORK/deleted"
done < "$WORK/deleted-all"
: > "$WORK/copied"
if rest_dirty; then
  # A raw copy of every regular file the stash takes, modified or untracked,
  # for the restore. Symbolic links are stored by git as they are.
  git diff -z --name-only --diff-filter=MT -- "${REST[@]}" > "$WORK/to-copy"
  git ls-files -z --others --exclude-standard -- "${REST[@]}" >> "$WORK/to-copy"
  while IFS= read -r -d '' path; do
    if [ -f "$path" ] && [ ! -L "$path" ]; then
      mkdir -p "$WORK/raw/$(dirname "$path")"
      cp -p -- "$path" "$WORK/raw/$path"
      printf '%s\0' "$path" >> "$WORK/copied"
    fi
  done < "$WORK/to-copy"
  before=$(stash_top)
  # core.safecrlf=false: the conversion is undone by the raw copy, so git neither
  # warns about it nor, when the setting is true, refuses it.
  #
  # S50 clause 3 (T-0058 item 1, D58): when the working tree under platform/ already equals HEAD
  # (a `git rm -r --cached` left the folder on disk, untracked), the patch git's push reverses
  # after it saved its entry is empty, and git stops with `No valid patches in input`. The
  # push's own `git add` is replayed on a throwaway index first to see that state: HEAD's tree with
  # the whole working tree under platform/ added. Only in that state is the push's stderr held back;
  # if it fails after the entry was gained and the index under platform/ equals HEAD (the push's
  # `git add` put the untracked files in), the one step git left undone, putting the working tree
  # and the index back to the entry's staged tree, is done here. The hook does not check that the
  # failure was the empty patch: in that state any failure of the push that left an entry and an
  # index equal to HEAD under platform/ is treated so, and its stderr is not printed. Every push
  # outside that state is what it was.
  EMPTY_PATCH=false
  GIT_INDEX_FILE="$WORK/probe-index" git read-tree HEAD
  GIT_INDEX_FILE="$WORK/probe-index" git -c core.safecrlf=false add -A -- "${REST[@]}"
  if GIT_INDEX_FILE="$WORK/probe-index" git diff-index --quiet --cached HEAD -- "${REST[@]}"; then
    EMPTY_PATCH=true
  fi
  pushed=0
  # Complete before the push counts as started; where it cannot be made, the run ends here, nothing changed.
  HEAD_ID=$(git rev-parse -q --verify HEAD)
  record before
  PUSH_STARTED=true
  if [ "$EMPTY_PATCH" = true ]; then
    git -c core.safecrlf=false stash push --keep-index --include-untracked --quiet -m "$STASH_SUBJECT" -- "${REST[@]}" 2> "$WORK/push-err" || pushed=$?
  else
    git -c core.safecrlf=false stash push --keep-index --include-untracked --quiet -m "$STASH_SUBJECT" -- "${REST[@]}" || pushed=$?
  fi
  after=$(stash_top)
  # The hook's own entry is the one of this run that refs/stash gained, even
  # when the push then reported a failure. A push that saved nothing leaves refs/stash alone, and
  # then there is nothing to restore; but a broken refs/stash looks the same.
  if own_entry "$after"; then
    OWN_ENTRY=$after
  else
    judge_taken
  fi
  if [ "$pushed" -ne 0 ] && [ "$EMPTY_PATCH" = true ] && [ -n "$OWN_ENTRY" ] && git diff-index --quiet --cached HEAD -- "${REST[@]}"; then
    git checkout --quiet --no-overlay "$OWN_ENTRY^2" -- "${REST[@]}"
    pushed=0
  fi
  if [ "$pushed" -ne 0 ]; then
    if [ "$EMPTY_PATCH" = true ]; then relay "$WORK/push-err"; fi
    exit "$pushed"
  fi
  # The way out says HK9.
  [ "$TAKEN" != yes ] || exit 1
fi

# ── Validate ────────────────────────────────────────────────────────────────
# Avoid `xargs` because GNU xargs (Linux/CI) translates any child exit in 1–125
# into 123, while BSD xargs (macOS) forwards the child code unchanged. The list
# is built with a `read` loop (bash 3.2-compatible, unlike `mapfile`) and the
# validator is skipped when it is empty: bash 3.2 under `set -u` rejects the
# expansion of an empty array.
git diff --cached --name-only -z --diff-filter=ACMRD -- "${TREES[@]}" > "$WORK/validate"
# A type change (T) is validated too, in the declaration tree only: a source file may have become a link (0012 D7).
git diff --cached --name-only -z --diff-filter=T -- platform/challenge/ >> "$WORK/validate"
VALIDATE=()
while IFS= read -r -d '' path; do
  VALIDATE+=("$path")
done < "$WORK/validate"
if [ ${#VALIDATE[@]} -gt 0 ]; then
  validation=0
  node --experimental-strip-types scripts/challenge-lint-staged.ts "${VALIDATE[@]}" || validation=$?
  [ "$validation" -eq 0 ] || exit "$validation"
fi

# ── The brief check (D64, D121) ─────────────────────────────────────────────
# The check that used to sit here in bash (an orphan brief, 0007 D12) is the generator's: `--staged`
# below refuses a brief fault before it prints anything, reading the index and the index's
# range.json (D67), so the bash names no locale tree.

# ── Generate, then write and stage ──────────────────────────────────────────
node --experimental-strip-types scripts/generate-redirects.ts --staged --root "$TOP" > "$WORK/expected" || exit 1
# The second look (HK2): validation and generation took their time, and the stash may have changed the tree.
look_at_target || refuse_target ''
# Another program may have written _redirects meanwhile. That version gets a copy of its own before the
# hook writes over it; without one the hook does not write (HK7).
if [ "$LOOK_ABSENT" = false ]; then
  if [ "$WT_EXISTED" = true ]; then compare_with_saved; else SEEN='appeared while the hook ran'; fi
  if [ "$SEEN" != same ]; then
    if ! cp -p -- "$REDIRECTS" "$WORK/replaced" 2>/dev/null; then
      say "[pre-commit] ✗ $REDIRECTS $SEEN, and the hook could not save what it found there, so it stopped before writing the generated _redirects."
      exit 1
    fi
    FOUND=$SEEN
    REPLACED=true
  fi
fi
mkdir -p platform/public
# Before the copy, not after it: a copy that stops partway has written.
WROTE=true
cp "$WORK/expected" "$REDIRECTS"
git add -- "$REDIRECTS"
STAGED=true

# ── W3, W4 ──────────────────────────────────────────────────────────────────
# W3 when the hook replaced a version, in the index or in the working tree,
# that was neither HEAD's nor the expected one. It says what was done, not who
# made that version: the hook does not know (0012 D12). Node's words for W4 go
# through a variable: failing to find them stops the commit, as ever; failing
# to print them does not.
EXPECTED_BLOB=$(blob_of ":$REDIRECTS")
teachers() { [ "$1" != "$HEAD_BLOB" ] && [ "$1" != "$EXPECTED_BLOB" ]; }
if teachers "$INDEX_BLOB" || teachers "$WT_BLOB"; then
  say "[pre-commit] platform/public/_redirects: replaced with the version generated from the staged challenges. This file is generated: to change it, change the challenges."
  if [ -s "$WORK/untracked-list" ]; then
    described=0
    W4=$(node --experimental-strip-types scripts/generate-redirects.ts --describe-untracked "$WORK/untracked-list" --root "$TOP" 2>&1) || described=$?
    [ -z "$W4" ] || say "$W4"
    [ "$described" -eq 0 ] || exit "$described"
  fi
fi

exit 0
