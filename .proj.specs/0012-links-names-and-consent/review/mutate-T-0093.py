"""T-0093: change one place of glossary.test.ts, run glossary-range.test.ts, restore, print the red rows.
Run from the repository root, on a clean tree: python3 -I .proj.specs/0012-links-names-and-consent/review/mutate-T-0093.py"""
import subprocess,re
P='tests/unit/site/glossary.test.ts'
if subprocess.run(['git','diff','--quiet','HEAD','--',P]).returncode: raise SystemExit(P+' has changes: commit them first')
read=lambda: open(P,encoding='utf-8',newline='').read()
def write(s):
  with open(P,'w',encoding='utf-8',newline='') as f: f.write(s)
o=read()
COND="upstreamOnlySkipReason(process.env.GITHUB_REPOSITORY, readManifest(ROOT), isGitWorkTree(ROOT), hasRootRangeJson(ROOT))"
D="describe.skipIf(CORPUS_SKIP !== undefined)(upstreamOnlyTitle('Chinese terms are backed by the corpus or declared as coined', CORPUS_SKIP), () => {"
M=[
('M0 today: plain describe',[(D,"describe('Chinese terms are backed by the corpus or declared as coined', () => {")]),
('M1 manifest read from the wrong place',[(COND,COND.replace("readManifest(ROOT)","readManifest(join(ROOT, 'tests'))"))]),
('M2 work tree hard-coded false',[(COND,COND.replace("isGitWorkTree(ROOT)","false"))]),
('M3 also skip without range.json',[(COND,COND+" ?? (hasRootRangeJson(ROOT) ? undefined : 'x')")]),
('M4 any GITHUB_REPOSITORY is upstream',[(COND,"process.env.GITHUB_REPOSITORY ? undefined : "+COND)]),
('M5 asks only for range.json',[(COND,"hasRootRangeJson(ROOT) ? 'not upstream: this tree has its own range.json (a range)' : undefined")]),
('M6 describe.skip',[(D,D.replace("describe.skipIf(CORPUS_SKIP !== undefined)","describe.skip"))]),
('M7 ignores GITHUB_REPOSITORY',[(COND,COND.replace("process.env.GITHUB_REPOSITORY","undefined"))]),
('M8 definitions suite skipped too',[("describe('definitions carry no implementation fact'","describe.skipIf(CORPUS_SKIP !== undefined)('definitions carry no implementation fact'"),("const CORPUS_SKIP = "+COND+"\n",""),("const ROOT = resolve(__dirname, '../../..')\n","const ROOT = resolve(__dirname, '../../..')\nconst CORPUS_SKIP = "+COND+"\n")]),
('M9 corpus read everywhere',[("CORPUS_SKIP === undefined ? collectCorpus() : ''","collectCorpus()")]),
('M10 title without the reason',[("upstreamOnlyTitle('Chinese terms are backed by the corpus or declared as coined', CORPUS_SKIP)","'Chinese terms are backed by the corpus or declared as coined'")]),
('M11 corpus never read',[("CORPUS_SKIP === undefined ? collectCorpus() : ''","''")]),
('M12 unreadable upstream file swallowed',[("CORPUS_SKIP === undefined ? collectCorpus() : ''","(() => { try { return CORPUS_SKIP === undefined ? collectCorpus() : '' } catch { return '' } })()")]),
('M13 one direction skipped (it.skip.each)',[("  it.each(entries.map(e => [e.term, e]))('%s is in use or declares itself new'","  it.skip.each(entries.map(e => [e.term, e]))('%s is in use or declares itself new'")]),
('M14 work tree hard-coded true',[(COND,COND.replace("isGitWorkTree(ROOT)","true"))]),
]
try:
  for n,rs in M:
    s=o
    for a,b in rs:
      assert s.count(a)==1,(n,s.count(a),a); s=s.replace(a,b)
    write(s)
    r=subprocess.run("pnpm vitest run tests/unit/site/glossary-range.test.ts --reporter=verbose",shell=True,capture_output=True,text=True).stdout
    red=sorted(set(re.findall(r"^\s*× .*? > (T\w+) \(",r,re.M))); half=[('range' if 'in a range' in l else 'upstream') for l in re.findall(r"^\s*× .*> T7 .*",r,re.M)]
    print(f"{n}: red {red} {half or ''} | {re.search(r'Tests .*',r).group(0)}",flush=True)
finally: write(o)
