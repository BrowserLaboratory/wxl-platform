"""Text checks of T-0088's documents (block C). Run from the repository root:

    python3 .proj.specs/0011-choosing-the-primary-locale/review/checks-T-0088.py

One line per check, `FAIL` with the result per file (README.md, README.en.md; or the .claude and the
.agents copy of wxl-fork-init); exit status 0 when none fails. The D checks fail at a6307b5; the G checks
are guards. They see words, not meaning: what a sentence says is read at stage 6.
"""
import re


def read(path):
    return open(path, encoding='utf8').read()


def sec(text, heading):
    start = text.index('\n' + heading + '\n') + 1
    rest = text[start + len(heading):]
    end = re.search(r'\n#{2,4} ', rest)
    return rest[:end.start()] if end else rest


def units(text):
    """Paragraphs, list items and table rows, with a hard-wrapped one joined to one line."""
    out, fresh = [], True
    for line in text.split('\n'):
        starts = re.match(r'\s*(?:[-*+] |\d+\. |\||#|>|```)', line)
        if not line.strip():
            fresh = True
            continue
        if fresh or starts:
            out.append(line.strip())
        else:
            out[-1] += ' ' + line.strip()
        fresh = False
    return out


def one(text, *patterns):
    """One unit matches every pattern."""
    return any(all(re.search(p, u) for p in patterns) for u in units(text))


def between(text, first, last):
    start = text.index(first)
    return text[start:text.index(last, start)]


FLAGS = r'(`--[a-z-]+`(?:(?:／|、|, | or | and )`--[a-z-]+`)*)'


def refusals(text, lead, least):
    """Every list of the flags --rebrand refuses names the new one, and there are at least `least`."""
    lists = [m for m in re.findall(lead + FLAGS, text) if '--site-name' in m]
    return len(lists) >= least and all('--primary-locale' in m for m in lists)


Z, E = read('README.md'), read('README.en.md')
SKILLS = [read(f'{d}/skills/wxl-fork-init/SKILL.md') for d in ('.claude', '.agents')]
HEADER = re.sub(r'\s*\n \*\s*', ' ', read('scripts/fork-init.ts').split('*/')[0])
GLOSSARY = re.sub(r'(?m)^_Avoid_.*$', '', read('GLOSSARY.md'))  # an avoid line may quote the old sentence
OQ = between(read('.proj.specs/OPEN-QUESTIONS.md'), '\n## OQ-020', '\n## OQ-021')
OQ_NEW = [p for p in re.split(r'\n\n', OQ) if p.startswith('**Update on') and 'epic 0011' in p.split('**')[1]]
F, P = r'fork:init', r'--primary-locale'
RECORD = sec(Z, '### 設定紀錄與主語系'), sec(E, '### The setup record and the primary locale')
LATER = sec(Z, '#### 之後改主語系'), sec(E, '#### Changing the primary locale later')
MOVE = sec(Z, '### 搬到語系資料夾'), sec(E, '### Moving to the locale folders')
REQUIRED_BOTH = (
    '兩個語系的首頁都要留著|要求兩份首頁|標題與兩個首頁的',
    "must keep both home pages|requires both|and both home pages'",
)
NEW = '根目錄的 `range.json`（設定紀錄）的 `upstream` 是例外：兩種模式都不會改寫它'
OLD = '根目錄的 `range.json`（create-wxl 建立靶場時寫入的設定紀錄）是例外'
PAT1 = r'(?m)(^ *|`|  )[0-9]\) '
NUMBERED_LOCALE = r'[0-9０-９]\s*[.)、:：）]\s*`?(?:en|zh-TW)\b'

CHECKS = {
    'D1 C2 the record section names fork:init --primary-locale': [one(s, F, P) for s in RECORD],
    'D2 C2, C3 the "no tool" sentences are gone': ['沒有工具代勞' not in Z, not re.search('[Nn]o tool (sets|changes)', E)],
    'D3 C2 only the primary home page is required': [one(RECORD[0], '--site-name', '主語系的?首頁'), one(RECORD[1], '--site-name', "primary locale's home page")],
    'D4 C2 nothing says that both home pages are required, or always renamed': [not re.search(p, ' '.join(units(t))) for p, t in zip(REQUIRED_BOTH, (Z, E))],
    'D5 C2 a linked _redirects stops generate and build': [one(s, '_redirects', w, 'redirects:generate', 'pnpm build') for s, w in zip(RECORD, ('連結', 'link'))],
    'D6 C3 rerun with the flag after a dry run': [one(s, F, P, '--dry-run') for s in LATER],
    'D7 C3 create:translation is named': [one(s, 'create:translation') for s in LATER],
    'D8 C4 the refusal sentence itself names the flag': [refusals(Z, '不能和 ', 1), refusals(E, 'cannot be combined with ', 1)],
    'D9 C4 the command table row': [one(t, r'^\| `pnpm fork:init` \|.*' + P) for t in (Z, E)],
    'D10 C11 step 7 names the flag': [one(s, r'^7\.', F, P + ' en') for s in MOVE],
    'D11 K5 parameters, both refusals, Step 3': [
        P in between(k, '再收集：', 'B 另收集') and refusals(k, '不能和 ', 2) and P in between(k, '### Step 3', '### Step 4') for k in SKILLS],
    'D12 K5, D22 the new range.json sentence, and not the old one': [NEW in k and OLD not in k for k in SKILLS],
    'D13 C9 the header: usage, A10, A11': [P in HEADER, 'A10' in HEADER and 'A11' in HEADER],
    'D14 C9 the header: "both home pages" is gone': ['both home pages' not in HEADER],
    'D15 C6 the glossary: teachers no longer record it by hand only': ['主語系由老師自己記進去' not in GLOSSARY],
    'D16 C7 OQ-020: an update of epic 0011 with its three facts': [
        any(all(w in p for w in (F, 'create-wxl', 'primaryLocale', 'R2')) and re.search(r'[Ee]very other setting', p) for p in OQ_NEW)],
    'D17 K5 (Q5) the briefs first, and never past the hook': [
        all(w in between(k, '### Step 1', '### Step 2') for w in ('create:translation', '之後改主語系'))
        and one(between(k, '## Anti-patterns', '## Verification'), '^- ❌', '--no-verify') for k in SKILLS],
    'D18 K5 (Q1) the menu takes words': [not re.search(PAT1, k) and '`A` 或 `B`' in between(k, '### Step 1', '### Step 2') for k in SKILLS],
    'D19 C3, K5 the briefs go into the commit too': [
        one(LATER[0], r'^3\.', 'range.json', '第 1 步補上的說明頁', 'stage') and one(LATER[1], r'^3\.', 'range.json', 'briefs added in step 1', 'stage'),
        all('git add' in between(k, '### Step 1', '### Step 2') for k in SKILLS)],
    'G1 C4 the create:translation row and the Node.js line': [
        one(Z, r'^\| `pnpm create:translation`.*翻譯骨架') and one(Z, r'^- \*\*Node.*create:translation'),
        one(E, r'^\| `pnpm create:translation`') and one(E, r'^- \*\*Node.*create:translation')],
    'G2 C2 the upstream sentence names UP-E04': [one(s, 'upstream', 'UP-E04') for s in RECORD],
    'G3 C11 no UP-E06': ['UP-E06' not in t for t in (Z, E)],
    'G4 K5 the two copies are identical': [SKILLS[0] == SKILLS[1]],
    'G5 C12 the sentences on the create-wxl release stay (5 lines each)': [
        sum('4.0.0 之後' in x for x in Z.split('\n')) >= 5, sum('release after 4.0.0' in x for x in E.split('\n')) >= 5],
    'G6 C9 the header keeps its two pinned sentences': [
        "range.json (create-wxl's setup record) is never rewritten in B mode" in HEADER, 'carries a type-stripped copy of this file' in HEADER],
    'G7 K5 no locale is offered under a number': [not re.search(NUMBERED_LOCALE, k) for k in SKILLS],
    'G8 C7 OQ-020 stays open': ['**Status:** open' in OQ],
}

failed = [name for name, results in CHECKS.items() if not all(results)]
for name, results in CHECKS.items():
    print('FAIL' if name in failed else 'ok  ', name, results)
raise SystemExit(1 if failed else 0)
