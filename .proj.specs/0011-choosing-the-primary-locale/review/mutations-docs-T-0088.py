#!/usr/bin/env python3
"""T-0088's mutations of the documents (test plan, block C). Each one is applied to a copy of the files that
`checks-T-0088.py` reads, in a temporary folder; the checkout is only read. Run from the repository root:

    python3 .proj.specs/0011-choosing-the-primary-locale/review/mutations-docs-T-0088.py

MC16 came with stage 6. MC6-MC8 change the meaning and not the words the checks look for: they must survive, which is why those
rows are read at stage 6.
"""
import os
import shutil
import subprocess
import sys
import tempfile

ROOT = os.getcwd()
CHECKS = os.path.join(ROOT, '.proj.specs/0011-choosing-the-primary-locale/review/checks-T-0088.py')
ZH, EN, OQ = 'README.md', 'README.en.md', '.proj.specs/OPEN-QUESTIONS.md'
CLAUDE, AGENTS = (f'{d}/skills/wxl-fork-init/SKILL.md' for d in ('.claude', '.agents'))
FILES = [ZH, EN, OQ, 'GLOSSARY.md', 'scripts/fork-init.ts', CLAUDE, AGENTS]
NEW = '根目錄的 `range.json`（設定紀錄）的 `upstream` 是例外：'
OLD = '根目錄的 `range.json`（create-wxl 建立靶場時寫入的設定紀錄）是例外：'
LISTED = '`--host`／`--origin`／`--site-name`／`--primary-locale` 同時出現'
SHORT = '`--host`／`--origin`／`--site-name` 同時出現'


def skills(old, new, count=-1):
    return [(f, old, new, count) for f in (CLAUDE, AGENTS)]


# id -> (what, [(file, old, new, how many times)], the checks that must fail)
M = {
    'MC1': ('one skill tree edited', [(CLAUDE, NEW, NEW + ' ', -1)], ['G4']),
    'MC2': ('the old pinned sentence kept', skills(NEW, OLD), ['D12']),
    'MC3': ('the last sentence on both home pages kept', [(ZH, '設定網站標題與首頁的靶場名稱（翻譯', '設定網站標題與兩個首頁的靶場名稱（翻譯', -1)], ['D4']),
    'MC4': ('the parameters only, no refusal', skills(LISTED, SHORT), ['D11']),
    'MC5': ('step 7 left as it was', [(ZH, '執行 `pnpm fork:init`，加上 `--primary-locale en`，由它寫好', '執行 `pnpm fork:init`，由它寫好', -1)], ['D10']),
    'MC6': ('MEANING: create:translation after the change', [(ZH, '趁舊主語系還記著的時候', '在主語系改好之後', -1)], []),
    'MC7': ('MEANING: the skill always passes the flag', skills('使用者選了才帶', '一定要帶'), []),
    'MC8': ('MEANING: fork:init refuses a missing brief', [(ZH, '`fork:init` 不檢查有沒有缺；', '`fork:init` 會拒絕缺說明頁的靶場；', -1)], []),
    'MC9': ('one of the two refusals left', skills(LISTED, SHORT, 1), ['D11']),
    'MC10': ('the old sentence beside the new one', skills(NEW, OLD + NEW), ['D12']),
    'MC11': ('the locales offered under numbers', skills('    en\n    zh-TW\n    none', '    1) en\n    2) zh-TW\n    none'), ['G7', 'D18']),
    'MC12': ('OQ-020 without the other settings', [(OQ, 'writes the file only when it is given the flag. Every other setting', 'writes the file only when it is given the flag. Nothing else', -1)], ['D16']),
    'MC13': ('no word on --no-verify', skills('❌ **換主語系之後，用 `git commit --no-verify` 跳過 pre-commit hook。**', '❌ **換主語系之後跳過檢查。**'), ['D17']),
    'MC14': ('no create:translation before the change', skills('逐題執行 `pnpm create:translation --name <slug> --locale <新主語系>`，', '逐題'), ['D17']),
    'MC16': ('only the two files committed', [(ZH, '，以及第 1 步補上的說明頁都要 stage', '都要 stage', -1)], ['D19']),
    'MC15': ('the menu numbered', skills('    A — 沿用', '    1) A — 沿用'), ['D18']),
}


def failing(changes):
    folder = tempfile.mkdtemp(prefix='mutations-docs-T-0088-')
    try:
        texts = {f: open(os.path.join(ROOT, f), encoding='utf8').read() for f in FILES}
        for file, old, new, count in changes:
            assert old in texts[file], (file, old)
            texts[file] = texts[file].replace(old, new, count)
        for file, text in texts.items():
            os.makedirs(os.path.dirname(os.path.join(folder, file)) or folder, exist_ok=True)
            open(os.path.join(folder, file), 'w', encoding='utf8').write(text)
        done = subprocess.run([sys.executable, CHECKS], cwd=folder, capture_output=True, text=True)
        assert not done.stderr, done.stderr
        return [line.split()[1] for line in done.stdout.splitlines() if line.startswith('FAIL')]
    finally:
        shutil.rmtree(folder)


bad = 0 if not failing([]) else 1
print('unchanged:', failing([]) or 'no check fails')
for name, (what, changes, expected) in M.items():
    found = failing(changes)
    ok = all(check in found for check in expected) if expected else not found
    bad += not ok
    print(f"{name}: {'as planned' if ok else 'NOT AS PLANNED'}: {' '.join(found) or 'nothing'} ({what})")
raise SystemExit(1 if bad else 0)
