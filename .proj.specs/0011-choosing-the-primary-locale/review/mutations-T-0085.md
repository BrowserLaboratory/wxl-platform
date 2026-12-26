# T-0085：mutation 的腳本與結果

test plan 的 13 個 mutation（MU12 分成兩個執行，共 14 次）。在 `create-wxl/` 裡執行下面的腳本；要先裝好相依套件。它逐一套用、確認檔案的 SHA-256 變了、跑指名的測試檔、還原並比對內容，不留下變更。中途被中止時可能來不及還原，所以要在乾淨的工作樹上跑，結尾的 `git diff --exit-code` 會指出殘留的變更。

```bash
cd create-wxl && sed -n '/^```python$/,/^```$/p' ../.proj.specs/0011-choosing-the-primary-locale/review/mutations-T-0085.md | sed '1d;$d' | python3 -I -; git diff --exit-code -- src
```

```python
import subprocess,re,hashlib
h=lambda x:hashlib.sha256(x.encode()).hexdigest()[:12]
U='src/upgrade.mjs';R='src/upgrade-report.mjs';G='src/merge-plan.mjs';T=['test/upgrade-redirects-line.test.mjs']
TB=['test/upgrade-base.test.mjs','test/upgrade-move-record.test.mjs']
C="if (!crossing && ops.some((op) => op.merged && op.path === REDIRECTS_PATH)) {"
CALL="buildR4Lines(lang2, { ops, attention, hasDeployWorkflow, crossing })"
SIG="function buildR4Lines(lang2, { ops, attention, hasDeployWorkflow, crossing = false }) {"
def cond(new): return [(R,CALL,CALL.replace('crossing }','crossing, moved: moveOps.length > 0 }')),(R,SIG,SIG.replace('crossing = false }','crossing = false, moved }')),(R,C,C.replace('!crossing',new))]
src=open(R,encoding='utf8',newline='').read()
i=src.index("  // 0011 D13: both sides"); j=src.index("  lines.push(zh ? 'R4: build 並測試'"); blk=src[i:j]; build=src[j:src.index('\n',j)+1]
start="  const ops = []\n  const attention = []\n  const mergeDirRef = {}\n"
diff="{ const oo = await readFileOrNull(deps.fs, join(rangeRoot, ...path.split('/'))); if (path === 'platform/public/_redirects' && !eq(oo, b)) globalThis.__mut = true }"
P2="      if (eq(b, t)) continue // P-2: leave o as it is, unreported\n"
OWN="!Object.prototype.hasOwnProperty.call(rangeJsonResult.value, 'upstream')"
FROM="    if (COMMIT_RE.test(parsed.from)) {\n"
def only(new): return [(R,C,C.replace("!crossing && ops.some((op) => op.merged && op.path === REDIRECTS_PATH)",new))]
W="op.path === REDIRECTS_PATH"
muts={
 'MU1':[(U,OWN,"rangeJsonResult.value.upstream == null")],
 'MU2':[(U,FROM,"    if (!rangeJsonResult.absent && "+OWN+") {\n      io.stderr.write(t2['UP-E04']() + '\\n')\n      return 1\n    }\n"+FROM)],
 'MU3':only("!crossing && ops.some((op) => op.action === 'write' && "+W+")"),
 'MU4':only("!crossing && ops.some((op) => op.merged)"),
 'MU5':only("!crossing && ops.some((op) => op.merged && op.report === undefined && "+W+")"),
 'MU6':only("ops.some((op) => op.merged && "+W+")"),
 'MU7':only("!crossing && attention.some((i) => i.code === 'UP-A1' && i.path === REDIRECTS_PATH)"),
 'MU10':only("!crossing && ops.some((op) => "+W+")"),
 'MU12a':only("!crossing"),
 'MU8':[(R,blk+build,build+blk)],
 'MU9':cond('!moved'),
 'MU13':cond('!(crossing && moved)'),
 'MU11':[(G,start,start+"  globalThis.__mut = false\n"),(G,P2,P2+"      "+diff+"\n"),(R,C,"if (!crossing && globalThis.__mut) {")],
 'MU12b':[(G,start,start+"  globalThis.__mut = false\n"),(G,P2,"      "+diff+"\n"+P2),(R,C,"if (!crossing && globalThis.__mut) {")],
}
for mid,eds in muts.items():
    orig={f:open(f,encoding='utf8',newline='').read() for f in {e[0] for e in eds}}
    cur=dict(orig)
    for f,a,b in eds:
        assert cur[f].count(a)==1,(mid,f,cur[f].count(a),a); cur[f]=cur[f].replace(a,b)
    try:
        for f in cur:
            open(f,'w',encoding='utf8',newline='').write(cur[f]); print(f'## {mid} {f} {h(orig[f])} -> {h(open(f,encoding="utf8",newline="").read())}')
        o=subprocess.run(['npx','--no','vitest','run',*(TB if mid in ('MU1','MU2') else T+['test/upgrade-report.test.mjs'] if mid=='MU4' else T)],stdin=subprocess.DEVNULL,capture_output=True,text=True); o=o.stdout+o.stderr
    finally:
        for f in orig: open(f,'w',encoding='utf8',newline='').write(orig[f])
    for l in o.splitlines():
        if re.match(r'^ +× ',l) or 'Tests  ' in l: print(re.sub(r' \d+ms$','',l)[:200])
    print('ReferenceError/CW-E14 seen:', bool(re.search('ReferenceError|CW-E14|is not defined',o)))
    print('restored', all(open(f,encoding='utf8',newline='').read()==orig[f] for f in orig))
```
