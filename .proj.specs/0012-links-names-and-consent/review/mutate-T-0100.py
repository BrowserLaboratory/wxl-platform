#!/usr/bin/env python3
"""T-0100 的逐項 mutation。用法：python3 mutate-T-0100.py <checkout> <暫存資料夾> [名稱的一部分]
每一項在自己的拋棄式複本裡把一段程式換掉，只跑指名的案例；先確認沒改時同一組案例全綠。輸出 Markdown 的列。"""
import json, os, re, shutil, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
ROOT, TMP = sys.argv[1:3]
ONLY = sys.argv[3] if len(sys.argv) > 3 else ''
H, G = 'scripts/pre-commit.sh', 'scripts/generate-redirects.ts'
T = 'tests/pre-commit-sh.test.ts'
A, B, C, E = 'L35, A\\) ', 'D28, B\\) ', 'C1–C6\\) ', 'N50, E\\) '
M = [
 # 名稱、檔案、原文、換成、要跑的案例
 ('放回位元組的 cp 失敗不看', H, 'cp -p -- "$WORK/raw/$path" "$path" || return 1', 'cp -p -- "$WORK/raw/$path" "$path" || :', C + 'C1'),
 ('copied 開不了不看', H, 'done < "$WORK/copied" || return 1\n  return "$result"', 'done < "$WORK/copied"\n  return "$result"', C + 'C2'),
 ('deleted 開不了不看', H, 'done < "$WORK/deleted" || return 1', 'done < "$WORK/deleted"', C + 'C2'),
 ('看 index 的迴圈失敗不看', H, 'done <<< "$entries" || exit 1', 'done <<< "$entries" || :', C + 'C3'),
 ('改權限時跟著連結', H, '  [ "${have:0:1}" = - ] || return 1\n', '', C + 'C4'),
 ('善後不忽略訊號', H, "  # at its own failure.\n  trap '' INT TERM HUP QUIT PIPE\n", "  # at its own failure.\n", C + 'C5'),
 ('備份的迴圈接 || exit 1', H, 'done < "$WORK/to-copy"', 'done < "$WORK/to-copy" || exit 1', C + 'C6'),
 ('解碼不會失敗', G, 'fatal: true, ', '', 'plain'),
 ('吃掉 BOM', G, ', ignoreBOM: true', '', 'plain'),
 ('紀錄不含差異', H, 'for part in diff untracked index', 'for part in untracked index', A + 'A[236]'),
 ('紀錄不含未追蹤清單', H, 'for part in diff untracked index', 'for part in diff index', A + 'A3'),
 ('紀錄不含 index', H, 'for part in diff untracked index', 'for part in diff untracked', A + 'A3'),
 ('只看還有沒有變更留著', H, '  record after 2>/dev/null || return 1\n', '  rest_dirty; return\n', A + 'A2: what'),
 ('比 index 檔案的位元組', H, 'git ls-files -s -z -- "${REST[@]}" > "$WORK/$1.index"', 'cat "$(git rev-parse --git-path index)" > "$WORK/$1.index"', A + 'A5'),
 ('沒有 entry 就停下', H, 'if as_before_push; then TAKEN=no; else TAKEN=yes; fi', 'TAKEN=yes', A + 'A5'),
 ('不比對備份', H, 'cmp -s -- "$WORK/raw/$path" "$path" || return 1', ': || return 1', A + 'A4'),
 ('比對備份時跟著連結', H, '! behind_link "$path" && [ ! -L "$path" ] && [ -f "$path" ]', '[ -f "$path" ]', A + 'A4'),
 ('備份清單開不了不看', H, 'done < "$WORK/copied" || return 1\n}', 'done < "$WORK/copied"\n  return 0\n}', A + 'A4'),
 ('用清單判斷有沒有備份', H, 'if [ -d "$WORK/raw" ]; then', 'if [ -s "$WORK/copied" ]; then', A + 'A4'),
 ('結束碼蓋掉較早的', H, '      say_taken\n      [ "$status" -ne 0 ] || status=1', '      say_taken\n      status=1', A + 'A7'),
 ('第一份紀錄的結束碼變成 1', H, '"$WORK/$1.diff" || return\n', '"$WORK/$1.diff" || return 1\n', A + 'A10'),
 ('先登記 push 再寫紀錄', H, '  record before\n  PUSH_STARTED=true\n', '  PUSH_STARTED=true\n  record before\n', A + 'A10'),
 ('一開始就設成被收走', H, 'judge_taken() { if', 'judge_taken() { TAKEN=yes; if', A + 'A11'),
 ('善後重新判斷', H, '    if [ -z "$TAKEN" ]; then\n      local top', '    if true; then\n      local top', A + 'A11'),
 ('善後之後才出現的也認領', H, '      if own_entry "$top"; then OWN_ENTRY=$top; else judge_taken; fi', '      if [ -n "$top" ] && [ "$top" != "$before" ]; then OWN_ENTRY=$top; else judge_taken; fi', B + 'B1: the same'),
 ('認領不看上一代的數目', H, "  case $header in *$'\\nparent '*$'\\nparent '*) ;; *) return 1 ;; esac\n", '', B + 'B1, B2'),
 ('認領不看第一個上一代', H, '  [ "${first%%$\'\\n\'*}" = "$HEAD_ID" ] || return 1\n', '', B + 'B1, B2'),
 ('認領不看主旨', H, 'case $subject in *": $STASH_SUBJECT") ;; *) return 1 ;; esac', ':', B + 'B1, B2'),
 ('認領不看識別碼', H, '*": $STASH_SUBJECT") ;;', '*"$STASH_WORDS") ;;', B + 'B[12]'),
 ('主旨跨行比對', H, 'case $subject in *": $STASH_SUBJECT")', 'case $text in *": $STASH_SUBJECT")', B + 'B1, B2'),
 ('認領不和之前的比', H, '[ -n "$1" ] && [ "$1" != "$before" ] || return 1', '[ -n "$1" ] || return 1', B),
 ('任何改動都觸發', H, '        [ -n "$LINKS" ] || exit 0\n', '', E + 'E[25]'),
 ('只要名稱含那幾個數字就算連結', H, "$'s/^:[0-7]* 120000 .*\\t//p'", "$'/ 120000 /s/.*\\t//p'", E + 'E5'),
 ('不看是不是連結', H, "$'s/^:[0-7]* 120000 .*\\t//p'", "$'s/^:.*\\t//p'", E + 'E2'),
 ('不看由檔案變成連結的', H, '--raw --no-renames --diff-filter=AT', '--raw --no-renames --diff-filter=A', E + 'E1'),
 ('連結的搬移當成改名', H, '--raw --no-renames --diff-filter=AT', '--raw --diff-filter=AT', E + 'E1'),
 ('只比對第一份備份', H, 'cmp -s -- "$WORK/raw/$path" "$path" || return 1', 'cmp -s -- "$WORK/raw/$path" "$path"; return', A + 'A4'),
 ('善後認領時不看上一代的數目', H, '      if own_entry "$top"; then', '      if own_entry "$top" || { [ -n "$top" ] && git log -1 --format=%s "$top" | grep -q ": $STASH_SUBJECT\\$" && [ "$(git rev-parse "$top^1")" = "$HEAD_ID" ]; }; then', B + 'B1, B2'),
 ('備份不保留權限', H, 'cp -p -- "$path" "$WORK/raw/$path"', 'cp -- "$path" "$WORK/raw/$path"', A + 'A6'),
 ('連結的判斷移到預篩之前', H, 'changed=0\ngit diff --cached --quiet --no-renames -- "${PRESCREEN[@]}"', 'LINKS=$(links_above)\nchanged=0\ngit diff --cached --quiet --no-renames -- "${PRESCREEN[@]}"', E + 'E5'),
 ('找到 entry 也做第二份', H, '    OWN_ENTRY=$after\n', '    OWN_ENTRY=$after; record after\n', E + 'E5'),
 ('預篩命中時不看連結', H, '        [ "$above" = true ] || exit 0\n', '        exit 0\n', E + 'E[13]'),
 ('stash 之前不先問產生器', H, '[ "$above" = false ] || node', 'true || node', E + 'E1'),
 ('產生器不看連結', G, 'if (linked.length > 0) throw linkedPathsError(linked)', '', E + 'E[134]'),
 ('產生器看所有連結', G, 'above.filter((path) => links.has(path))', '[...links]', E),
 ('看工作目錄而不是 index', G, 'const links = new Set(indexLinks(root))', "const links = new Set(above.filter((p) => lstatSync(join(root, p), { throwIfNoEntry: false })?.isSymbolicLink()))", E + 'E1'),
]
M = [m for m in M if ONLY in m[0]]
def run(name, m):
    d = os.path.join(TMP, 'mut-' + re.sub(r'\W', '_', name))
    shutil.rmtree(d, ignore_errors=True)
    os.makedirs(d)
    for x in subprocess.check_output(['git', 'ls-files'], cwd=ROOT, text=True).split('\n'):
        if x and not x.startswith(('.proj', 'chall-wasm', 'create-wxl')) and os.path.isfile(os.path.join(ROOT, x)):
            os.makedirs(os.path.dirname(os.path.join(d, x)), exist_ok=True); shutil.copy2(os.path.join(ROOT, x), os.path.join(d, x), follow_symlinks=False)
    os.symlink(os.path.join(os.path.realpath(ROOT), 'node_modules'), os.path.join(d, 'node_modules'))
    for a in (['init', '-q'], ['add', '-A'], ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', '-c', 'gc.auto=0', 'commit', '-qm', 'x', '--no-verify']): subprocess.run(['git', *a], cwd=d, check=True)
    pat = m[4]
    if m[2] is not None:
        p = os.path.join(d, m[1]); s = open(p).read()
        assert s.count(m[2]) == 1, (name, s.count(m[2]))
        open(p, 'w').write(s.replace(m[2], m[3]))
    f = 'tests/unit/site/redirects.test.ts' if pat == 'plain' else T
    out = d + '.json'
    subprocess.run(['npx', 'vitest', 'run', f, '-t', 'plain-form' if pat == 'plain' else pat, '--reporter=json', '--outputFile=' + out], cwd=d, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    t = [a for r in json.load(open(out))['testResults'] for a in r['assertionResults'] if a['status'] in ('passed', 'failed')]
    shutil.rmtree(d)
    return len(t), [a['title'] for a in t if a['status'] == 'failed']
with ThreadPoolExecutor(5) as ex:
    base = {p: ex.submit(run, 'base' + str(i), (None, None, None, None, p)) for i, p in enumerate(dict.fromkeys(m[4] for m in M))}
    bad = {p: r.result() for p, r in base.items() if r.result()[1] or not r.result()[0]}
    print('沒改時：' + ('全綠' if not bad else f'**有失敗** {bad}'), sum(r.result()[0] for r in base.values()), '個案例', flush=True)
    jobs = [(m[0], ex.submit(run, m[0], m)) for m in M]
    for name, j in jobs:
        n, f = j.result()
        print(f"| {name} | {'**存活**' if not f else f'{len(f)}／{n}'} | {'；'.join(x[:70] for x in f[:2])}{'；…' if len(f) > 2 else ''} |", flush=True)
