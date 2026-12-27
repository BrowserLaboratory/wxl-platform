#!/usr/bin/env bash
# T-0089's text checks on the four wxl-create files (the ticket's plan table names each one).
# Run from the repository root. With a commit as the argument it reads the files at that commit.
# Prints one line per failure; exit status 0 when there is none, 1 otherwise.
# It checks wording, not meaning: the rows marked "read" in the plan are for a reader.
set -u
ref="${1:-}"
base=2293b4c8f86c8cf979d9bc3692c0f34858af38d0
rc=0
fail() { echo "FAIL $*"; rc=1; }
show() { if [ -n "$ref" ]; then git show "$ref:$1"; else cat "$1"; fi; }
# The text of one "### Step N" section, read from stdin.
section() { awk -v n="$1" '/^##+ /{p=0} $0 ~ "^### Step " n "(:|：)"{p=1} p'; }
# The text after a "## <name>" heading, up to the next one.
part() { awk -v h="## $1" '/^## /{p=0} $0==h{p=1} p'; }
ticks() { grep -oE '`[^`]+`' | sort -u; }

en=SKILL.md
zh=SKILL.zhTW.md
for tree in .claude .agents; do
  for name in $en $zh; do
    f="$tree/skills/wxl-create/$name"
    text=$(show "$f") || { fail "$f: cannot be read"; continue; }
    has() { printf '%s\n' "$2" | grep -qF -- "$3" || fail "$1 $f: missing $3"; }
    none() {
      local hits
      hits=$(printf '%s\n' "$text" | grep -nE -- "$2") && fail "$1 $f:" $'\n'"$(printf '%s\n' "$hits" | cut -c1-150)"
    }

    # A1: Steps 0 to 8, each once, in order.
    steps=$(printf '%s\n' "$text" | grep -oE '^### Step [0-9]+' | grep -oE '[0-9]+' | tr '\n' ' ')
    [ "$steps" = "0 1 2 3 4 5 6 7 8 " ] || fail "A1 $f: steps are $steps"
    # A2: PAT1, the spec's definition of a numbered menu.
    none A2 '(^ *|`|  )[0-9]\) '
    # A3: what PAT1 does not see: an answer given as a digit, and other ways to number an option.
    none A3 'with a number|(on|with|回|回覆) ?`[0-9]`|(^ *|`|  )([0-9]|１|２|３) ?(\.|．|、|\)|）|:|：) ?(<option|flask|fastapi|php|easy|medium|hard|confirm|change|none|確認|修改)'
    # A4: "exit status N" is the only form.
    none A4 '[Ee]xit[- ][Cc]ode|[Ee]xits? [0-9]'

    s1=$(printf '%s\n' "$text" | section 1)
    # shellcheck disable=SC2016
    for t in '`confirm`' '`change`' "the option's name or a custom value"; do has A5 "$s1" "$t"; done
    s7=$(printf '%s\n' "$text" | section 7)
    for t in 'exit status 1' 'exit status 0' 'Step 8'; do has A6 "$s7" "$t"; done
    s8=$(printf '%s\n' "$text" | section 8)
    # shellcheck disable=SC2016
    for t in 'pnpm create:translation --name <slug> --locale <L>' '`none`' '.vitepress/locales.ts' \
      'platform/<L>/challenge/<slug>' "grep -n '^> TODO' platform/<L>/challenge/<slug>/index.md" 'pnpm challenge:validate <slug>' 'pnpm redirects:generate' 'Step 4' 'Step 7'; do
      has A7 "$s8" "$t"
    done
    for n in 0 1 2 3; do
      printf '%s\n' "$s8" | grep -qi "exit status $n" || fail "A7 $f: missing exit status $n"
    done
    # A8: the diagram's edge into the new node, and the closing list.
    has A8 "$text" 'handoff -> translate'
    has A8 "$(printf '%s\n' "$text" | part Verification)" 'Step 8'

    # A12: the completion summary is printed from one place, Step 8.
    n=$(printf '%s\n' "$text" | grep -c '建立完成！')
    m=$(printf '%s\n' "$s8" | grep -c '建立完成！')
    [ "$n$m" = 11 ] || fail "A12 $f: completion summary $n time(s), $m in Step 8"

    # A9: Steps 0 and 2 to 6 keep the text they had at the base commit.
    old=$(git show "$base:$f")
    for n in 0 2 3 4 5 6; do
      [ "$(printf '%s\n' "$text" | section "$n")" = "$(printf '%s\n' "$old" | section "$n")" ] || fail "A9 $f: Step $n changed"
    done
  done
  # A10: the literals of Step 8 are the same in both languages.
  a=$(show "$tree/skills/wxl-create/$en" | section 8 | ticks)
  b=$(show "$tree/skills/wxl-create/$zh" | section 8 | ticks)
  if [ -z "$a" ] || [ "$a" != "$b" ]; then
    fail "A10 $tree: Step 8's literals differ or are absent"
    diff <(printf '%s\n' "$a") <(printf '%s\n' "$b")
  fi
done
# A11 (K1): each file is byte-identical in the two trees.
for name in $en $zh; do
  cmp -s <(show ".claude/skills/wxl-create/$name") <(show ".agents/skills/wxl-create/$name") || fail "A11 $name differs between the trees"
done
exit $rc
