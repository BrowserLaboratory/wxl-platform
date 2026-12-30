/**
 * T-0100 第 5 階段的量測：真的 scripts/pre-commit.sh。
 * 用法：把這個檔複製成某個 checkout 的 tests/measure-T-0100.test.ts，執行
 *   SHARD=0/4 MEASURE_OUT=<檔案> npx vitest run tests/measure-T-0100.test.ts
 * 跑的是那個 checkout 自己的 hook：main 的，或套了 prototype-T-0100-hook.patch 的。只在暫存 repository 裡動作。
 */
import { appendFileSync, chmodSync, existsSync, mkdirSync, readFileSync, rmSync, symlinkSync, unlinkSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, it } from 'vitest'
import { HOOK, buildFixture, cloneFixture, fakeTool, git, gitRun, leftInTemp, markerDir, removeRepo, runHook, startGroup, commit, stashList, waitForFile, write, writeBrief, type Fixture, type Rule } from './__helpers__/preCommitRepo'

const OUT = process.env.MEASURE_OUT as string
const PUSH = '-c core.safecrlf=false stash push '
const NOTE = 'platform/en/guide/notes.md'
const out = (name: string, ...text: string[]) => appendFileSync(OUT, [`## ${name}`, ...text, ''].join('\n') + '\n')
const said = (r: Fixture, stderr: string) => stderr.split('\n').filter((l) => l !== '' && !/ExperimentalWarning|trace-warnings/.test(l)).slice(0, 5).map((l) => `  > ${l.split(r.base).join('<暫存>').slice(0, 260)}`)
const refs = (r: Fixture) => git(r, ['fsck', '--no-reflogs', '--connectivity-only'], {}).split('\n').filter((l) => l.includes('commit')).length

/** 沒有 stash 觸發條件以外的東西：stage 一個宣告的改動。 */
const stageDoor = (r: Fixture) => { write(r, 'platform/challenge/door/src/extra.py', 'x = 1\n'); git(r, ['add', 'platform/challenge/door']) }
const NEST = (r: Fixture) => { const n = 'platform/nested'; mkdirSync(join(r.dir, n)); git(r, ['init', '-q', n]); write(r, `${n}/f`, 'n\n'); git(r, ['-C', n, 'add', 'f']); git(r, ['-C', n, 'commit', '-qm', 'n']) }
const BREAK = 'echo garbage > .git/refs/stash'

const fixture = buildFixture('en')
afterAll(() => removeRepo(fixture))
// SHARD=<第幾份>/<共幾份>：分開跑，各寫各的 MEASURE_OUT。
const [part, parts] = (process.env.SHARD ?? '0/1').split('/').map(Number)
const mine = <T,>(all: readonly T[]): T[] => all.filter((_, i) => i % parts === part)

const THEIRS = 'git stash store -m theirs "$(git commit-tree -p HEAD -p "stash@{0}^2" -m theirs "HEAD^{tree}")"'
type State = [name: string, setup: (r: Fixture) => void, rules: Rule[], noStash?: boolean]
const push = (after: string): Rule => ({ args: PUSH, prefix: true, after })
const STATES: State[] = [
  ...[BREAK, 'chmod 000 .git/refs/stash', 'rm .git/refs/stash'].map((b): State => [`push 之後 ${b}`, (r) => write(r, NOTE, 'w\n'), [push(b)]]),
  ['之前沒有 stash，只有刪除', (r) => unlinkSync(join(r.dir, NOTE)), [push(BREAK)], true],
  ['只有權限', (r) => chmodSync(join(r.dir, NOTE), 0o755), [push(BREAK)]],
  ['刪除，旁邊有未追蹤的巢狀 repository', (r) => { NEST(r); unlinkSync(join(r.dir, NOTE)) }, [push(BREAK)]],
  ['刪除，push 之後別的程式新增檔案', (r) => unlinkSync(join(r.dir, NOTE)), [push(`${BREAK}; echo n > platform/other-new`)]],
  ['push 說成功而什麼都沒收', (r) => write(r, NOTE, 'w\n'), [{ args: PUSH, prefix: true, instead: 'exit 0' }]],
  ['push 自己失敗（真的收走之後），refs/stash 壞掉', (r) => write(r, NOTE, 'w\n'), [push(`${BREAK}; status=7`)]],
  ['push 自己失敗，什麼都沒收', (r) => write(r, NOTE, 'w\n'), [{ args: PUSH, prefix: true, instead: 'exit 7' }]],
  ['refs/stash 指到不存在的物件', (r) => write(r, NOTE, 'w\n'), [push("printf '%040d\\n' 1 > .git/refs/stash")]],
  ['push 之後別的程式也 stash，它的在最上面', (r) => write(r, NOTE, 'w\n'), [push(THEIRS)]],
  ['push 之後別的程式刪掉 hook 的 entry 再放自己的', (r) => write(r, NOTE, 'w\n'), [push(`git stash drop -q; ${THEIRS}`)]],
  ['push 之前讀不到 refs/stash，push 失敗，之後又讀得到', (r) => { write(r, NOTE, 'w\n'); chmodSync(join(r.dir, '.git/refs/stash'), 0) }, [{ args: PUSH, prefix: true, instead: 'chmod 600 .git/refs/stash; exit 1' }]],
  ['LF 換成 CRLF 的 blob，push 之後壞掉', (r) => { write(r, NOTE, 'x\r\n'); write(r, '.gitattributes', '* -text\n'); git(r, ['add', NOTE, '.gitattributes']); git(r, ['commit', '-q', '--no-verify', '-m', 'crlf']); write(r, '.gitattributes', '* text eol=lf\n'); git(r, ['add', '.gitattributes']); git(r, ['commit', '-q', '--no-verify', '-m', 'attr']); write(r, NOTE, 'x\n'); write(r, 'platform/challenge/door/src/more.py', 'y = 1\n'); git(r, ['add', 'platform/challenge/door']) }, [push(BREAK)]],
  ['刪除之前（最後一次確認之後）別的程式 stash', (r) => write(r, NOTE, 'w\n'), [{ args: 'stash drop --quiet stash@{0}', before: THEIRS }]],
  ['push 之後別的程式把 hook 的 entry 收走（drop）', (r) => write(r, NOTE, 'w\n'), [push('git stash drop -q')]],
  ['cached-only 的 git rm（空 patch），refs/stash 壞掉', (r) => { git(r, ['rm', '-rq', '--cached', 'platform/zh-TW/challenge/door']) }, [push(BREAK)]],
]
it.each(mine(STATES))('%s', async (name, setup, rules, noStash) => {
  const r = cloneFixture(fixture)
  try {
    if (noStash) git(r, ['stash', 'clear'])
    if (!name.startsWith('cached')) stageDoor(r)
    setup(r)
    const status = () => gitRun(r, ['status', '--porcelain=v1', '--untracked-files=all', '--', ':(exclude)platform/public/_redirects']).stdout
    const list = () => { const l = gitRun(r, ['stash', 'list', '--format=%gs']); return l.status === 0 ? l.stdout.split('\n').filter((x) => x !== '').map((x) => x.replace(/^On main: /, '')).join('｜') || '空' : `讀不到（${l.status}）` }
    const before = status()
    const fake = fakeTool(r, 'git', rules)
    const run = runHook(r, fake.env)
    const kept = leftInTemp(r).map((d) => (existsSync(join(d, 'raw')) ? '有 raw' : '沒有 raw'))
    const same = status() === before
    out(name, `- 結束碼 ${run.status}；假 git 被呼叫 ${fake.calls().length} 次；工作目錄與 index ${same ? '和之前相同' : '變了'}；git stash list：${list()}；暫存資料夾：${kept.join('、') || '沒有'}`, ...said(r, run.stderr))
  } finally { removeRepo(r) }
}, 60_000)

// ─── 第二十三次決議：哪個 entry 是自己的 ───
// 在假 git 裡，$9 是 hook 交給 stash 的主旨。
const store = (parents: string, message: string, tree = 'HEAD^{tree}') => `git stash store -m x "$(git commit-tree ${parents} -m ${message} "${tree}")"`
const OLD = '"On main: pre-commit: stash unstaged changes"'
const OWN: State[] = [
  ['別的 worktree，同 HEAD、同一句主旨（沒有識別碼）', (r) => write(r, NOTE, 'w\n'), [push('(cd ../wt && echo theirs > platform/en/index.md && git stash push -q -m "pre-commit: stash unstaged changes")')]],
  ['別的 worktree，同 HEAD、另一次執行的識別碼', (r) => write(r, NOTE, 'w\n'), [push('(cd ../wt && echo theirs > platform/en/index.md && git stash push -q -m "AAAAAA pre-commit: stash unstaged changes")')]],
  ['同 HEAD 的舊 hook entry，push 之前讀不到、push 失敗、之後讀得到', (r) => { write(r, 'platform/en/index.md', 'old\n'); git(r, ['stash', 'push', '-q', '-m', 'pre-commit: stash unstaged changes', '--', 'platform/en/index.md']); write(r, NOTE, 'w\n'); chmodSync(join(r.dir, '.git/refs/stash'), 0) }, [{ args: PUSH, prefix: true, instead: 'chmod 600 .git/refs/stash; exit 1' }]],
  ['只違反結構：一個上一代，是 HEAD，主旨相符', (r) => write(r, NOTE, 'w\n'), [push('git update-ref --create-reflog refs/stash "$(git commit-tree -p HEAD -m "On main: $9" "HEAD^{tree}")"')]],
  ['只違反上一代：第二個才是 HEAD', (r) => write(r, NOTE, 'w\n'), [push(store('-p "$(git commit-tree -m other "HEAD^{tree}")" -p HEAD', '"On main: $9"'))]],
  ['只違反主旨：相符的字樣在內文最後一行', (r) => write(r, NOTE, 'w\n'), [push(store('-p HEAD -p "stash@{0}^2"', '"theirs" -m "On main: $9"'))]],
  ['只違反識別碼', (r) => write(r, NOTE, 'w\n'), [push(store('-p HEAD -p "stash@{0}^2"', OLD))]],
  ['比較途中 SIGINT，push 什麼都沒收', (r) => write(r, NOTE, 'w\n'), [{ args: PUSH, prefix: true, instead: ': > "$TMPDIR/pushed"; exit 0' }, { args: 'ls-files -s -z -- ', prefix: true, after: '[ ! -e "$TMPDIR/pushed" ] || { rm "$TMPDIR/pushed"; kill -INT "$PPID"; }' }]],
  ['第一份紀錄做不出來（128）', (r) => write(r, NOTE, 'w\n'), [{ args: 'ls-files -s -z -- ', prefix: true, instead: 'exit 128' }, { args: PUSH, prefix: true }]],
  ['assume-unchanged 的檔案改過，另有一個未暫存的變更', (r) => { git(r, ['update-index', '--assume-unchanged', NOTE]); write(r, NOTE, 'hidden\n'); write(r, 'platform/public/other.txt', 'w\n') }, [push(':')]],
]
it.each(mine(OWN))('自己的：%s', async (name, setup, rules) => {
  const r = cloneFixture(fixture)
  try {
    stageDoor(r); setup(r)
    git(r, ['worktree', 'add', '-q', '-b', 'wt', join(r.base, 'wt')])
    const index = git(r, ['ls-files', '-s'])
    const fake = fakeTool(r, 'git', rules)
    const run = runHook(r, fake.env)
    const subjects = gitRun(r, ['stash', 'list', '--format=%gs']).stdout.split('\n').filter(Boolean).map((l) => l.replace(/^On \w+: /, '').replace(/^\w{6} (?=pre-commit)/, '<識別碼> '))
    const w9 = /Could not put your/.test(run.stderr) ? 'W9' : ''
    const hk9 = /found no stash entry|HK9/.test(run.stderr) ? 'HK9' : ''
    out(`自己的：${name}`, `- 結束碼 ${run.status}；假 git ${fake.calls().length} 次；notes.md ${JSON.stringify(readFileSync(join(r.dir, NOTE), 'utf8'))}；index.md ${git(r, ['diff', '--name-only', '--', 'platform/en/index.md']) === '' ? '沒變' : '**變成別人的內容**'}；index 除 _redirects 外${index === git(r, ['ls-files', '-s']) ? '相同' : '不同'}；訊息：${[w9, hk9].filter(Boolean).join('、') || '沒有'}；清單：${subjects.join('｜')}`)
  } finally { removeRepo(r) }
}, 60_000)

// ─── git 呼叫次數 ───
it.each(mine([['只改 README.md', 'none'], ['觸發，沒有要 stash 的', 'staged'], ['觸發，有要 stash 的', 'dirty']] as const))('次數：%s', async (name, kind) => {
  const r = cloneFixture(fixture)
  try {
    if (kind === 'none') { write(r, 'README.md', 'x\n'); git(r, ['add', 'README.md']) } else stageDoor(r)
    if (kind === 'dirty') write(r, NOTE, 'w\n')
    const [g, n] = [fakeTool(r, 'git', [{ args: '', prefix: true }]), fakeTool(r, 'node', [{ args: '', prefix: true }])]
    const run = runHook(r, { PATH: [n.env.PATH!.split(':')[0], g.env.PATH].join(':') })
    const calls = g.calls()
    out(`次數：${name}`, `- 結束碼 ${run.status}；git ${calls.length} 次，node ${n.calls().length} 次；紀錄用的 git diff ${calls.filter((c) => c.includes('--full-index')).length} 次`)
  } finally { removeRepo(r) }
}, 60_000)

// ─── 善後中沒被看見的失敗（第十九次決議） ───
const UNSEEN: [name: string, tool: string, rules: Rule[]][] = [
  ['還原時 cp -p 失敗', 'cp', [{ args: '-p -- ', prefix: true, instead: 'case "$3" in */raw/*) exit 1 ;; esac; exec /bin/cp "$@"' }]],
  ['還原時 copied 不見', 'git', [{ args: 'restore --source=', prefix: true, after: 'rm -f "$TMPDIR"/*/copied' }]],
  ['還原時 deleted 不見', 'git', [{ args: 'restore --source=', prefix: true, after: 'rm -f "$TMPDIR"/*/deleted' }]],
  ['備份時 cp -p 寫出一個位元組就失敗', 'cp', [{ args: '-p -- platform/', prefix: true, instead: 'case "$4" in */raw/*) printf l > "$4"; exit 1 ;; esac; exec /bin/cp "$@"' }]],
  ['push 之前 to-copy 不見', 'git', [{ args: 'ls-files -z --others --exclude-standard -- platform/ :(exclude)platform/public/_redirects', after: 'rm -f "$TMPDIR"/*/to-copy' }]],
  ['驗證之前 validate 不見，stage 的題目少了 flag.txt', 'git', [{ args: 'diff --cached --name-only -z --diff-filter=T -- platform/challenge/', after: 'rm -f "$TMPDIR"/*/validate' }]],
  ['還原的子行程收到 SIGINT', 'git', [{ args: 'restore --source=', prefix: true, before: 'kill -INT $$; sleep 0.1' }]],
]
it.each(mine(UNSEEN))('善後：%s', async (name, tool, rules) => {
  const r = cloneFixture(fixture)
  try {
    stageDoor(r)
    write(r, NOTE, 'line\r\n') // git 會轉成 LF
    write(r, 'platform/added.txt', 'a\n'); git(r, ['add', 'platform/added.txt']); unlinkSync(join(r.dir, 'platform/added.txt')) // 只有 deleted 記得
    if (name.startsWith('驗證')) git(r, ['rm', '-q', '--cached', 'platform/challenge/door/src/flag.txt'])
    const fake = fakeTool(r, tool, rules)
    const run = runHook(r, fake.env)
    out(`善後：${name}`, `- 結束碼 ${run.status}；假 ${tool} 被呼叫 ${fake.calls().length} 次；notes.md ${JSON.stringify(readFileSync(join(r.dir, NOTE), 'utf8'))}（原本 "line\\r\\n"）；added.txt ${existsSync(join(r.dir, 'platform/added.txt')) ? '又出現' : '仍是刪除'}；stash 共 ${stashList(r).length}`, ...said(r, run.stderr))
  } finally { removeRepo(r) }
}, 60_000)

// ─── 只暫存一個新的上層連結 ───
type Link = [name: string, path: string, target: 'inside' | 'outside' | 'dangling', off?: boolean]
const LINKS: Link[] = [
  ['platform/zh-TW/challenge，連到裡面', 'platform/zh-TW/challenge', 'inside'],
  ['platform/zh-TW/challenge，連到外面', 'platform/zh-TW/challenge', 'outside'],
  ['platform/zh-TW/challenge，斷掉', 'platform/zh-TW/challenge', 'dangling'],
  ['platform/zh-TW', 'platform/zh-TW', 'outside'],
  ['platform/challenge', 'platform/challenge', 'outside'],
  ['platform/ja（不在清單上）', 'platform/ja', 'outside'],
]
it.each(mine(LINKS))('上層連結：%s', async (name, path, target) => {
  const r = cloneFixture(fixture)
  try {
    if (!path.endsWith('ja')) git(r, ['rm', '-rq', path === 'platform/challenge' ? path : 'platform/zh-TW'])
    rmSync(join(r.dir, path), { recursive: true, force: true })
    gitRun(r, ['commit', '-q', '--no-verify', '-m', 'without'])
    const outside = join(r.base, 'outside')
    mkdirSync(outside, { recursive: true })
    mkdirSync(join(r.dir, path, '..'), { recursive: true })
    symlinkSync(target === 'inside' ? '../en/challenge' : target === 'outside' ? outside : 'nowhere', join(r.dir, path))
    git(r, ['add', path])
    const head = git(r, ['rev-parse', 'HEAD'])
    const run = commit(r, ['-m', 'x'])
    const made = git(r, ['rev-parse', 'HEAD']) !== head
    let removal = ''
    if (!made) git(r, ['commit', '-q', '--no-verify', '-m', 'link'])
    git(r, ['rm', '-q', '--cached', path]); unlinkSync(join(r.dir, path))
    const gone = commit(r, ['-m', 'gone'])
    removal = `；之後只移除連結的 commit：${gone.status === 0 ? '成立' : `擋下 ${said(r, gone.stderr)[0]}`}`
    out(`上層連結：${name}`, `- commit ${made ? '**成立**' : '擋下'}（${run.status}）${removal}`, ...said(r, run.stderr))
  } finally { removeRepo(r) }
}, 60_000)

// ─── git commit -a，push 期間 SIGINT，git 刪掉 index.lock ───
it.each(mine([['entry 還沒存', true], ['entry 已存、讀得到', false]] as const))('commit -a：%s', async (name, instead) => {
  const r = cloneFixture(fixture)
  try {
    write(r, 'platform/challenge/door/src/app.py', 'changed\n')
    write(r, 'platform/notes.txt', 'x\n')
    const marker = join(markerDir(r), 'pushing')
    const wait = `trap 'exit 130' INT; : > '${marker}'; while :; do sleep 0.1; done`
    const fake = fakeTool(r, 'git', [instead ? { args: PUSH, prefix: true, instead: wait } : { args: PUSH, prefix: true, after: wait }], 'commit')
    const group = startGroup(r, 'git', ['commit', '-a', '-m', 'x'], fake.env)
    await waitForFile(marker)
    const lock = existsSync(join(r.dir, '.git/index.lock'))
    group.kill('SIGINT')
    const run = await group.done()
    out(`commit -a，SIGINT：${name}`, `- 結束 ${run.status ?? run.signal}；送訊號前 index.lock ${lock ? '在' : '不在'}，之後 ${existsSync(join(r.dir, '.git/index.lock')) ? '在' : '不在'}；notes.txt ${existsSync(join(r.dir, 'platform/notes.txt')) ? '在' : '不在'}；stash 共 ${stashList(r).length}`, ...said(r, run.stderr))
  } finally { removeRepo(r) }
}, 60_000)
void HOOK; void readFileSync; void refs; void writeBrief
