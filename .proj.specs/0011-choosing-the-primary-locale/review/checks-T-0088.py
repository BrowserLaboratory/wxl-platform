"""Text checks of T-0088's documents (block C). Run from the repository root:

    python3 .proj.specs/0011-choosing-the-primary-locale/review/checks-T-0088.py

One line per check, `FAIL` with the result per file (README.md, README.en.md; or the .claude and the
.agents copy of wxl-fork-init); exit status 0 when none fails. D1-D14 fail at a6307b5; G1-G4 are guards.
They see words, not meaning: what a sentence says is read at stage 6.
"""
import re
def sec(t,h):
    i=t.index('\n'+h+'\n')+1; r=t[i+len(h):]; m=re.search(r'\n#{2,4} ',r); return r[:m.start()] if m else r
def line(t,*pats): return any(all(re.search(p,l) for p in pats) for l in t.split('\n'))
Z=open('README.md',encoding='utf8').read(); E=open('README.en.md',encoding='utf8').read()
K=[open(f'{d}/skills/wxl-fork-init/SKILL.md',encoding='utf8').read() for d in ('.claude','.agents')]
F,P=r'fork:init',r'--primary-locale'
def step(k,a,b): return k[k.index(a):k.index(b)]
def head(s): return s[:s.index('*/')]
eng=head(open('scripts/fork-init.ts',encoding='utf8').read())
C={
'D1 C2 record section names fork:init --primary-locale':[line(sec(Z,'### 設定紀錄與主語系'),F,P),line(sec(E,'### The setup record and the primary locale'),F,P)],
'D2 C2/C3 "no tool" sentences gone':['沒有工具代勞' not in Z,not re.search(r'[Nn]o tool (sets|changes)',E)],
'D3 C2 only the primary home page is required':[line(sec(Z,'### 設定紀錄與主語系'),'--site-name','主語系的?首頁'),line(sec(E,'### The setup record and the primary locale'),'--site-name',"primary locale's home page")],
'D4 C2 "both home pages" gone everywhere':[not re.search('兩個首頁|兩份首頁|兩個語系的首頁',Z),not re.search('both home pages|requires both',E)],
'D5 C2 a linked _redirects stops generate and build':[line(sec(Z,'### 設定紀錄與主語系'),'_redirects','連結','redirects:generate','pnpm build'),line(sec(E,'### The setup record and the primary locale'),'_redirects','link','redirects:generate','pnpm build')],
'D6 C3 rerun with the flag after a dry run':[line(sec(Z,'#### 之後改主語系'),F,P,'--dry-run'),line(sec(E,'#### Changing the primary locale later'),F,P,'--dry-run')],
'D7 C3 create:translation before the change':[line(sec(Z,'#### 之後改主語系'),'create:translation'),line(sec(E,'#### Changing the primary locale later'),'create:translation')],
'D8 C4 fork section: --rebrand refuses it':[line(sec(Z,'### fork 之後：改寫專案身分'),'--rebrand',P),line(sec(E,'### After forking: rewrite the project identity'), '--rebrand',P)],
'D9 C4 command table row':[line(Z,r'^\| `pnpm fork:init` \|.*'+P),line(E,r'^\| `pnpm fork:init` \|.*'+P)],
'D10 C11 step 7 names the flag':[line(sec(Z,'### 搬到語系資料夾'),'^7\\.',F,P+' en'),line(sec(E,'### Moving to the locale folders'),'^7\\.',F,P+' en')],
'D11 K5 parameters / rebrand / Step 3':[P in step(k,'### Step 1','`host`／`base` 決策') and line(step(k,'### Step 1','### Step 2'),'--rebrand',P) and P in step(k,'### Step 3','### Step 4') for k in K],
'D12 K5 the range.json sentence':['根目錄的 `range.json`（設定紀錄）的 `upstream` 是例外：兩種模式都不會改寫它' in k for k in K],
'D13 C9 header: usage, A10, A11, pinned sentence':[P in eng,'A10' in eng and 'A11' in eng,"range.json (create-wxl's setup record) is never rewritten in B mode" in re.sub(r'\s*\n \*\s*',' ',eng)],
'D14 C9 header: "both home pages" gone':["both home pages" not in eng],
'G1 guard C4 create:translation row and Node line':[line(Z,'^\\| `pnpm create:translation`.*翻譯骨架') and line(Z,'^- \\*\\*Node.*create:translation'),line(E,'^\\| `pnpm create:translation`') and line(E,'^- \\*\\*Node.*create:translation')],
'G2 guard C2 upstream sentence names UP-E04':[line(sec(Z,'### 設定紀錄與主語系'),'upstream','UP-E04'),line(sec(E,'### The setup record and the primary locale'),'upstream','UP-E04')],
'G3 guard C11 no UP-E06':['UP-E06' not in Z,'UP-E06' not in E],
'G4 guard K5 trees identical':[K[0]==K[1]],
}
bad=0
for n,r in C.items():
    bad+=not all(r); print('ok  ' if all(r) else 'FAIL',n,r)
raise SystemExit(bad>0)
