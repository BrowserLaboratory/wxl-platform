#!/usr/bin/env python3
"""T-0104 的 mutation：一次改一處，跑對應的測試，再還原。用法：python3 -I docs/reviews/mutate-T-0104.py（在 repository 根目錄）"""
import subprocess

V, X, P = 'scripts/challenge-verify.ts', 'scripts/wxl-solver/extract-flag.ts', 'scripts/wxl-solver/build-player-package.ts'
B = 'scripts/challenge-verify-blind.ts'
U = 'tests/unit/scripts/'
MUTATIONS = [
    ('K1 keygen：別的題目', V, "['challenge:keygen', slug]", "['challenge:keygen', 'other']", 'challenge-verify-L2'),
    ('K1 validate：別的模組', V, "['validate', wasmPath]", "['validate', '/dev/null']", 'challenge-verify-L2'),
    ('K2 keygen 沒有 cwd', V, "['challenge:keygen', slug], { cwd: projectRoot, encoding", "['challenge:keygen', slug], { encoding", 'challenge-verify-L2'),
    ('K2 validate 沒有 cwd', V, "['validate', wasmPath], { cwd: projectRoot, encoding", "['validate', wasmPath], { encoding", 'challenge-verify-L2'),
    ('B3 忽略 flagRegex', B, 'args.flagRegex ?? DEFAULT_FLAG_REGEX', 'DEFAULT_FLAG_REGEX', 'challenge-verify-blind-orchestration'),
    ('B4 META.yaml 不跳脫', P, '${JSON.stringify(meta.flag_regex)}', '"${meta.flag_regex}"', 'wxl-solver/build-player-package'),
    ('B9 只去掉一個 LF', X, "'utf8').trim()", "'utf8').replace(/\\n$/, '')", 'challenge-verify-blind-orchestration'),
    ('B9 只去掉後面', X, "'utf8').trim()", "'utf8').trimEnd()", 'challenge-verify-blind-orchestration'),
    ('B11 舊的句子', X, 'does not match the value in', 'does not byte-match', 'wxl-solver/extract-flag-compare'),
    ('L1 不印 stdout', V, '...shownOutput(playwright.stdout), ', '', 'challenge-verify-L3'),
    ('L1 不印 stderr', V, ', ...shownOutput(playwright.stderr)]', ']', 'challenge-verify-L3'),
    ('L1 stderr 在前', V, '[...shownOutput(playwright.stdout), ...shownOutput(playwright.stderr)]', '[...shownOutput(playwright.stderr), ...shownOutput(playwright.stdout)]', 'challenge-verify-L3'),
    ('L1 沒有結束碼時印 null', V, "playwright.status === null ? 'playwright ended without an exit status' : ", '', 'challenge-verify-L3'),
    ('L3 只留尾巴', V, '[...lines.slice(0, SHOWN_LINES), ', '[', 'challenge-verify-L3'),
    ('L3 差一行', V, 'left > 0 ?', 'left > 1 ?', 'challenge-verify-L3'),
    ('L3 每端 20 行', V, 'const SHOWN_LINES = 40', 'const SHOWN_LINES = 20', 'challenge-verify-L3'),
    ('L3 差一個字元', V, 'more > 0 ?', 'more > 1 ?', 'challenge-verify-L3'),
    ('L3 依 UTF-16 切', V, 'const characters = [...line]', "const characters = line.split('')", 'challenge-verify-L3'),
    ('L4 不去顏色', V, 'stripVTControlCharacters(String(stream))', 'String(stream)', 'challenge-verify-L3'),
    ('L5 不標成轉述', V, "status: 'fail', reason, isRelayed: true }", "status: 'fail', reason }", 'challenge-verify-L3'),
    ('L6 用 Node 的上限', V, ", maxBuffer: 64 * 2 ** 20 }", ' }', 'challenge-verify-L3'),
    ('L7 改環境變數', V, "maxBuffer: 64 * 2 ** 20 }", "maxBuffer: 64 * 2 ** 20, env: { ...process.env, FORCE_COLOR: '0' } }", 'challenge-verify-L3'),
]
survived = 0
for label, path, old, new, test in MUTATIONS:
    with open(path, encoding='utf-8') as f:
        text = f.read()
    assert text.count(old) == 1, (label, text.count(old))
    try:
        with open(path, 'w', encoding='utf-8') as f:
            f.write(text.replace(old, new))
        r = subprocess.run(['pnpm', 'exec', 'vitest', 'run', f'{U}{test}.test.ts'], capture_output=True, text=True)
    finally:
        with open(path, 'w', encoding='utf-8') as f:
            f.write(text)
    survived += r.returncode == 0
    print('存活' if r.returncode == 0 else '抓到', label, flush=True)
print(f'{len(MUTATIONS)} 個，存活 {survived} 個')
