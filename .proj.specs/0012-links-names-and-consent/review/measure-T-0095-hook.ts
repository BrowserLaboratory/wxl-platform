/**
 * T-0095 第 5 階段的量測：真的 scripts/pre-commit.sh 遇到壞掉的 platform/public/_redirects 時做了什麼。
 * 用法：把這個檔複製成某個 checkout 的 tests/measure-T-0095.test.ts，執行
 *   SHARD=0/4 MEASURE_OUT=<檔案> npx vitest run tests/measure-T-0095.test.ts
 * 結果寫進 MEASURE_OUT。它只在 preCommitRepo 的暫存 repository 裡動作，執行那個 checkout 自己的 hook。
 */
import { appendFileSync, chmodSync, existsSync, lstatSync, mkdirSync, readFileSync, readlinkSync, rmSync, symlinkSync, writeFileSync, readdirSync, unlinkSync, statSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
import { it } from 'vitest'
import { HOOK, REDIRECTS, buildFixture, git, markerDir, removeRepo, stashList, write, type Fixture } from './__helpers__/preCommitRepo'

const OUT = process.env.MEASURE_OUT as string
const realGit = spawnSync('sh', ['-c', 'command -v git'], { encoding: 'utf8' }).stdout.trim()
const PUBLIC = 'platform/public'
const NOTE = 'platform/en/guide/notes.md'

const kind = (path: string): string => {
  let s
  try { s = lstatSync(path, { throwIfNoEntry: false }) } catch (e) { return `看不到（${(e as NodeJS.ErrnoException).code}）` }
  if (s === undefined) return '不存在'
  if (s.isSymbolicLink()) return `連結 -> ${readlinkSync(path).split('/').slice(-1)}`
  if (s.isDirectory()) return '資料夾'
  if (!s.isFile()) return '其他'
  try { return `檔案 ${JSON.stringify(readFileSync(path, 'utf8').slice(0, 24))}` } catch (e) { return `讀不到 ${(e as Error).message.slice(0, 6)}` }
}

const modeOf = (path: string): string => { try { return (lstatSync(path).mode & 0o7777).toString(8) } catch { return '—' } }

/** 一個名叫 git 的 script：參數符合 `when` 時先執行 `before`，再執行真的 git（除非 `fail`），再執行 `after`。 */
function fakeGit(r: Fixture, when: string, { before = ':', after = ':', fail = false }: { before?: string; after?: string; fail?: boolean }): NodeJS.ProcessEnv {
  const bin = join(markerDir(r), 'bin')
  mkdirSync(bin, { recursive: true })
  writeFileSync(join(bin, 'git'), `#!/bin/bash\ncase "$*" in\n  ${when})\n    ${before}\n    ${fail ? 'exit 1' : `"${realGit}" "$@"; s=$?; ${after}; exit $s`} ;;\nesac\nexec "${realGit}" "$@"\n`, { mode: 0o755 })
  return { PATH: `${bin}:${r.env.PATH}` }
}

type Setup = (r: Fixture, outside: string) => NodeJS.ProcessEnv | void
const stageChange = (r: Fixture) => { write(r, 'platform/challenge/door/src/app.py', 'line 1 changed\n'); git(r, ['add', '-A', '--', 'platform/challenge/door']) }
const dirty = (r: Fixture) => write(r, NOTE, 'unstaged\n')
const mine = (r: Fixture) => write(r, REDIRECTS, 'mine\n')
const invalid = (r: Fixture) => { rmSync(join(r.dir, 'platform/challenge/door/challenge.yaml')); git(r, ['add', '-A', '--', 'platform/challenge/door']) }
const swapIndex = (r: Fixture, mode: string, text: string) => {
  git(r, ['rm', '-rq', '--cached', PUBLIC])
  const id = spawnSync('git', ['hash-object', '-w', '--stdin'], { cwd: r.dir, env: r.env, input: text, encoding: 'utf8' }).stdout.trim()
  git(r, ['update-index', '--add', '--cacheinfo', `${mode},${id},${PUBLIC}`])
  for (const f of readdirSync(join(r.dir, PUBLIC))) if (f !== '_redirects') rmSync(join(r.dir, PUBLIC, f), { recursive: true })
}
const LATER = (text: string) => `printf '%s\\n' ${text} > ${REDIRECTS}`
/** 驗證由 hook 自己的 node 執行；這個假 node 在驗證（或產生）時先做一件事。 */
function fakeNode(r: Fixture, when: string, before: string, env: NodeJS.ProcessEnv = {}): NodeJS.ProcessEnv {
  const bin = join(markerDir(r), 'bin')
  mkdirSync(bin, { recursive: true })
  writeFileSync(join(bin, 'node'), `#!/bin/bash\ncase "$*" in ${when}) ${before} ;; esac\nexec "${process.execPath}" "$@"\n`, { mode: 0o755 })
  return { ...env, PATH: `${bin}:${r.env.PATH}` }
}
/** 一個放在 PATH 最前面、名叫 `name` 的 script：先執行 `body`，再執行真的那一個。 */
function fakeTool(r: Fixture, name: string, body: string, env: NodeJS.ProcessEnv = {}): NodeJS.ProcessEnv {
  const bin = join(markerDir(r), 'bin')
  mkdirSync(bin, { recursive: true })
  const real = spawnSync('sh', ['-c', `command -v ${name}`], { encoding: 'utf8' }).stdout.trim()
  writeFileSync(join(bin, name), `#!/bin/bash\n${body}\nexec "${real}" "$@"\n`, { mode: 0o755 })
  return { ...env, PATH: `${bin}:${r.env.PATH}` }
}
const LINT = '*challenge-lint-staged*'
const GENERATE = '*--staged*'
/** 怎麼跑：直接執行（預設）、輸出端先關閉、或經由真的 git commit。 */
const RUN = '_RUN'
const PUSH = '*"stash push"*'
const ADD = `"add -- ${REDIRECTS}"`
const LOSE = `rm -rf ${PUBLIC}`

const CASES: Array<[string, Setup]> = [
  ['L21 _redirects 連到外面的檔案', (r, o) => { stageChange(r); unlinkSync(join(r.dir, REDIRECTS)); symlinkSync(join(o, 'file'), join(r.dir, REDIRECTS)) }],
  ['L21 _redirects 是斷掉的連結', (r) => { stageChange(r); unlinkSync(join(r.dir, REDIRECTS)); symlinkSync('nowhere', join(r.dir, REDIRECTS)) }],
  ['L21 _redirects 是資料夾', (r) => { stageChange(r); unlinkSync(join(r.dir, REDIRECTS)); mkdirSync(join(r.dir, REDIRECTS)) }],
  ['L21 _redirects 是 FIFO', (r) => { stageChange(r); unlinkSync(join(r.dir, REDIRECTS)); spawnSync('mkfifo', [join(r.dir, REDIRECTS)]) }],
  ['L21 _redirects 沒有讀取權限', (r) => { stageChange(r); chmodSync(join(r.dir, REDIRECTS), 0) }],
  ['L22 platform/public 是連到外面的連結', (r, o) => { stageChange(r); rmSync(join(r.dir, PUBLIC), { recursive: true }); symlinkSync(o, join(r.dir, PUBLIC)) }],
  ['L22 platform/public 是檔案', (r) => { stageChange(r); rmSync(join(r.dir, PUBLIC), { recursive: true }); writeFileSync(join(r.dir, PUBLIC), 'f') }],
  ['L23 platform/public 沒有搜尋權限', (r) => { stageChange(r); chmodSync(join(r.dir, PUBLIC), 0o644) }],
  ['L26 index 是連結，工作目錄是資料夾', (r) => { stageChange(r); swapIndex(r, '120000', '../../outside'); mine(r); dirty(r) }],
  ['L26 index 是檔案，工作目錄是資料夾', (r) => { stageChange(r); swapIndex(r, '100644', 'f'); mine(r); dirty(r) }],
  ['index 是連結，工作目錄沒有這個資料夾', (r) => { stageChange(r); swapIndex(r, '120000', '../../outside'); rmSync(join(r.dir, PUBLIC), { recursive: true }) }],
  ['L27 寫入後變成連結，git add 失敗，原本有', (r, o) => { stageChange(r); mine(r); return fakeGit(r, ADD, { before: `rm ${REDIRECTS}; ln -s "${o}/file" ${REDIRECTS}`, fail: true }) }],
  ['L27 寫入後變成連結，git add 失敗，原本沒有', (r, o) => { stageChange(r); rmSync(join(r.dir, REDIRECTS)); return fakeGit(r, ADD, { before: `rm ${REDIRECTS}; ln -s "${o}/file" ${REDIRECTS}`, fail: true }) }],
  ['L27 寫入後 platform/public 變成連結，原本有', (r, o) => { stageChange(r); mine(r); return fakeGit(r, ADD, { before: `mv ${PUBLIC} "${o}/moved"; ln -s "${o}" ${PUBLIC}`, fail: true }) }],
  ['L27 那時 platform/public 不可寫，_redirects 已不在', (r) => { stageChange(r); mine(r); return fakeGit(r, ADD, { before: `rm ${REDIRECTS}; chmod 555 ${PUBLIC}`, fail: true }) }],
  ['L27 那時 platform/public 不可寫，原本沒有', (r) => { stageChange(r); rmSync(join(r.dir, REDIRECTS)); return fakeGit(r, ADD, { before: `chmod 555 ${PUBLIC}`, fail: true }) }],
  ['L31 stash 弄丟資料夾，驗證拒絕', (r) => { invalid(r); mine(r); dirty(r); return fakeGit(r, PUSH, { after: LOSE }) }],
  ['L31 stash 弄丟資料夾，push 自己失敗', (r) => { stageChange(r); mine(r); dirty(r); return fakeGit(r, PUSH, { after: `${LOSE}; s=1` }) }],
  ['L31 stash 弄丟資料夾，放不回 stash', (r) => { invalid(r); mine(r); dirty(r); return fakeGit(r, `"restore --source="*) exit 1 ;;\n  ${PUSH}`, { after: LOSE }) }],
  ['L31 stash 弄丟資料夾，又換成連結（HK2 或 HK3）', (r, o) => { stageChange(r); mine(r); dirty(r); return fakeGit(r, PUSH, { after: `${LOSE}; ln -s "${o}" ${PUBLIC}` }) }],
  ['L31 不必 stash，git add 失敗，原本有', (r) => { stageChange(r); mine(r); return fakeGit(r, ADD, { fail: true }) }],
  ['L31 不必 stash，git add 失敗，原本沒有', (r) => { stageChange(r); rmSync(join(r.dir, REDIRECTS)); return fakeGit(r, ADD, { fail: true }) }],
  ['L31 驗證拒絕，_redirects 沒變而且唯讀', (r) => { invalid(r); dirty(r); chmodSync(join(r.dir, REDIRECTS), 0o444) }],
  ['L29 第三次使用時看不到', (r) => { stageChange(r); mine(r); return fakeGit(r, ADD, { before: `chmod 000 ${PUBLIC}`, fail: true }) }],
  ['驗證期間 _redirects 被別的程式存了新內容，驗證拒絕', (r) => { invalid(r); mine(r); dirty(r); return fakeGit(r, PUSH, { after: `echo newer > ${REDIRECTS}` }) }],
  ['index 的 platform/public 是 gitlink', (r) => { stageChange(r); swapIndex(r, '100644', 'f'); git(r, ['update-index', '--cacheinfo', `160000,${git(r, ['rev-parse', 'HEAD']).trim()},${PUBLIC}`]); mine(r); dirty(r) }],
  ['E 不必 stash 的 HK2：驗證時換成連結', (r, o) => { stageChange(r); mine(r); return fakeNode(r, LINT, `rm ${REDIRECTS}; ln -s "${o}/file" ${REDIRECTS}`) }],
  ['E stash 弄丟資料夾，別的程式建立新版，驗證拒絕', (r) => { invalid(r); mine(r); dirty(r); return fakeGit(r, PUSH, { after: `${LOSE}; mkdir -p ${PUBLIC}; ${LATER('newer')}` }) }],
  ['E 不必 stash，驗證期間存了新版，驗證拒絕', (r) => { invalid(r); mine(r); return fakeNode(r, LINT, LATER('newer')) }],
  ['E 驗證期間存了新版，都通過，git add 失敗', (r) => { stageChange(r); mine(r); return fakeNode(r, LINT, LATER('newer'), fakeGit(r, ADD, { fail: true })) }],
  ['E 本來沒有，驗證期間有了新版，git add 失敗', (r) => { stageChange(r); rmSync(join(r.dir, REDIRECTS)); return fakeNode(r, LINT, LATER('newer'), fakeGit(r, ADD, { fail: true })) }],
  ['E 新版另存失敗（讀不到以外的原因：備份資料夾不可寫）', (r) => { stageChange(r); mine(r); return fakeNode(r, GENERATE, `${LATER('newer')}; chmod 555 "$TMPDIR"/wxl-pre-commit.*`) }],
  ['E 都通過，git add 成功', (r) => { stageChange(r); mine(r); return fakeNode(r, LINT, LATER('newer')) }],
  ['E git add 寫進 index 之後才失敗', (r) => { stageChange(r); mine(r); return fakeGit(r, ADD, { after: 's=1' }) }],
  ['權限 0600，stash 弄丟，驗證拒絕', (r) => { invalid(r); mine(r); chmodSync(join(r.dir, REDIRECTS), 0o600); dirty(r); return fakeGit(r, PUSH, { after: LOSE }) }],
  ['TMPDIR 是相對路徑，寫入後變成連結', (r, o) => { stageChange(r); mine(r); mkdirSync(join(r.dir, 'tmp'), { recursive: true }); return { ...fakeGit(r, ADD, { before: `rm ${REDIRECTS}; ln -s "${o}/file" ${REDIRECTS}`, fail: true }), TMPDIR: 'tmp' } }],
  ['stash drop 失敗，驗證拒絕', (r) => { invalid(r); dirty(r); return fakeGit(r, '"stash drop"*', { fail: true }) }],
  ['stash drop 失敗，其他都通過', (r) => { stageChange(r); dirty(r); return fakeGit(r, '"stash drop"*', { fail: true }) }],
  ['push 之後讀不到 refs/stash', (r) => { stageChange(r); dirty(r); const flag = join(markerDir(r), 'pushed'); return fakeGit(r, `*"--verify refs/stash") [ -e "${flag}" ] && exit 128; exec "${realGit}" "$@" ;;\n  ${PUSH}`, { after: `: > "${flag}"` }) }],
  ['push 沒有留下 entry 就失敗，資料夾已不見', (r) => { stageChange(r); mine(r); dirty(r); return fakeGit(r, PUSH, { before: LOSE, fail: true }) }],
  ['真的 stash 弄丟資料夾（檢查之後 index 才換成連結）', (r) => {
    stageChange(r); mine(r); dirty(r)
    for (const f of readdirSync(join(r.dir, PUBLIC))) if (f !== '_redirects') rmSync(join(r.dir, PUBLIC, f), { recursive: true })
    const swap = `"${realGit}" rm -rq --cached ${PUBLIC}; "${realGit}" update-index --add --cacheinfo "120000,$(printf ../../outside | "${realGit}" hash-object -w --stdin),${PUBLIC}"`
    return fakeGit(r, PUSH, { before: swap })
  }],
  ['index 多筆 stage：檔案與連結', (r) => { stageChange(r); swapIndex(r, '100644', 'f'); const id = (t: string) => spawnSync('git', ['hash-object', '-w', '--stdin'], { cwd: r.dir, env: r.env, input: t, encoding: 'utf8' }).stdout.trim(); spawnSync('git', ['update-index', '--index-info'], { cwd: r.dir, env: r.env, input: `0 ${'0'.repeat(40)}\t${PUBLIC}\n100644 ${id('f')} 1\t${PUBLIC}\n120000 ${id('x')} 2\t${PUBLIC}\n` }) }],
  ['git ls-files -s 失敗', (r) => { stageChange(r); mine(r); dirty(r); return fakeGit(r, '"ls-files -s"*', { fail: true }) }],
  ['QUIT，stash 弄丟資料夾之後', (r) => { stageChange(r); mine(r); dirty(r); return fakeGit(r, PUSH, { after: `${LOSE}; kill -QUIT $PPID` }) }],
  ['輸出端關閉：W3，直接執行', (r) => { stageChange(r); mine(r); dirty(r); return { [RUN]: 'closed' } }],
  ['輸出端關閉：W3 與 W4，直接執行', (r) => { stageChange(r); mine(r); mkdirSync(join(r.dir, 'platform/challenge/draft')); write(r, 'platform/challenge/draft/challenge.yaml', 'x\n'); return { [RUN]: 'closed' } }],
  ['輸出端關閉：HK2', (r, o) => { stageChange(r); mine(r); dirty(r); return { ...fakeNode(r, GENERATE, `rm ${REDIRECTS}; ln -s "${o}/file" ${REDIRECTS}`), [RUN]: 'closed' } }],
  ['輸出端關閉：stash 弄丟資料夾而且放不回去', (r) => { stageChange(r); mine(r); dirty(r); return { ...fakeGit(r, `"restore --source="*) exit 1 ;;\n  ${PUSH}`, { after: `${LOSE}; s=1` }), [RUN]: 'closed' } }],
  ['git commit 2>&1 | head -1', (r) => { stageChange(r); mine(r); dirty(r); git(r, ['config', 'maintenance.auto', 'false']); git(r, ['config', 'gc.auto', '0']); return { [RUN]: 'commit' } }],
  ['假 git 放在 PATH 最前面，經由 git commit', (r) => { stageChange(r); dirty(r); git(r, ['config', 'maintenance.auto', 'false']); return { ...fakeGit(r, PUSH, { before: 'echo CALLED >&2' }), [RUN]: 'commit' } }],
  ['假 git 放在 GIT_EXEC_PATH，經由 git commit', (r) => {
    stageChange(r); dirty(r); git(r, ['config', 'maintenance.auto', 'false'])
    const env = fakeGit(r, PUSH, { before: 'echo CALLED >&2' })
    const bin = join(markerDir(r), 'bin')
    const real = spawnSync('git', ['--exec-path'], { env: r.env, encoding: 'utf8' }).stdout.trim()
    for (const f of readdirSync(real)) if (f !== 'git') symlinkSync(join(real, f), join(bin, f))
    delete env.PATH
    return { GIT_EXEC_PATH: bin, [RUN]: 'commit' }
  }],
  ['比較失敗而位元組相同，驗證拒絕', (r) => { invalid(r); mine(r); return fakeTool(r, 'cmp', 'exit 2') }],
  ['比較失敗而位元組相同，git add 失敗', (r) => { stageChange(r); mine(r); return fakeTool(r, 'cmp', '[ -e "$(dirname "$0")/adding" ] || exit 2', fakeGit(r, ADD, { before: ': > "$(dirname "$0")/adding"', fail: true })) }],
  ['內容相同、權限不同，chmod 失敗', (r) => { stageChange(r); chmodSync(join(r.dir, REDIRECTS), 0o600); dirty(r); return fakeTool(r, 'chmod', 'exit 1', fakeGit(r, `${ADD}) exit 1 ;;\n  ${PUSH}`, { after: `rm ${REDIRECTS}` })) }],
  ['內容相同、權限不同，可以補回', (r) => { stageChange(r); chmodSync(join(r.dir, REDIRECTS), 0o600); dirty(r); return fakeGit(r, `${ADD}) exit 1 ;;\n  ${PUSH}`, { after: `rm ${REDIRECTS}` }) }],
  ...['echo garbage > .git/refs/stash', 'chmod 000 .git/refs/stash', 'rm .git/refs/stash'].map((breakIt): [string, Setup] => [`真的 git，push 之後：${breakIt}`, (r) => { stageChange(r); mine(r); dirty(r); return fakeGit(r, PUSH, { after: breakIt }) }]),
  ['真的 git，push 之後 refs/stash 壞掉，之前沒有 stash，只有連結沒 stage', (r) => { stageChange(r); git(r, ['stash', 'clear']); unlinkSync(join(r.dir, NOTE)); symlinkSync('x', join(r.dir, NOTE)); return fakeGit(r, PUSH, { after: 'echo garbage > .git/refs/stash' }) }],
  ['push 說成功而什麼都沒收', (r) => { stageChange(r); dirty(r); return fakeGit(r, PUSH, { before: 'exit 0' }) }],
  ['hook 的 entry 不在最上面，drop 失敗，又有 HK3', (r, o) => { invalid(r); mine(r); dirty(r); return fakeGit(r, `"stash drop"*) exit 1 ;;\n  "restore --source="*`, { before: `"${realGit}" stash store -m other $("${realGit}" rev-parse refs/stash^2) 2>/dev/null; echo newer > ${REDIRECTS}` }) }],
  ['refs/stash 好的而 reflog 不見：drop 找不到', (r) => { stageChange(r); dirty(r); return fakeGit(r, '"stash list"*', { before: 'rm .git/logs/refs/stash' }) }],
  ['HK3，Node 對那一次呼叫啟動不了', (r, o) => { stageChange(r); mine(r); const env = fakeGit(r, ADD, { before: `rm ${REDIRECTS}; ln -s "${o}/file" ${REDIRECTS}`, fail: true }); writeFileSync(join(markerDir(r), 'bin/node'), `#!/bin/bash\ncase "$*" in *--plain-form*) exit 1 ;; esac\nexec "${process.execPath}" "$@"\n`, { mode: 0o755 }); return env }],
]

// SHARD=<第幾份>/<共幾份>：分開跑，各寫各的 MEASURE_OUT。
const [part, parts] = (process.env.SHARD ?? '0/1').split('/').map(Number)
it.each(CASES.filter((_, i) => i % parts === part))('%s', (name, setup) => {
  const r = buildFixture('en')
  try {
    const outside = join(markerDir(r), 'outside')
    mkdirSync(outside, { recursive: true })
    writeFileSync(join(outside, 'file'), 'OUTSIDE\n')
    writeFileSync(join(outside, '_redirects'), 'OUTSIDE\n')
    const tmp = join(markerDir(r), 'tmp')
    mkdirSync(tmp)
    const env = { ...r.env, TMPDIR: tmp, ...setup(r, outside) }
    const note = kind(join(r.dir, NOTE))
    const stash = stashList(r).length
    const how = (env as NodeJS.ProcessEnv)[RUN]
    delete (env as NodeJS.ProcessEnv)[RUN]
    const head = git(r, ['rev-parse', 'HEAD'])
    const status = join(markerDir(r), 'status')
    const piped = (command: string, reader: string) => ['-c', `{ ${command}; echo $? > "${status}"; } 2>&1 | ${reader}`, HOOK]
    const argv = how === 'closed' ? piped('bash "$0"', ':') : how === 'commit' ? piped('git commit -qm x', how === 'commit' && name.startsWith('假') ? 'cat >&2' : 'head -1') : [HOOK]
    const run = spawnSync('bash', argv, { cwd: r.dir, env, encoding: 'utf8', timeout: 20_000, killSignal: 'SIGKILL' })
    const at = (p: string) => kind(join(r.dir, p))
    let below = ''
    try { chmodSync(join(r.dir, PUBLIC), statSync(join(r.dir, PUBLIC)).mode | 0o700) } catch { /* 不在，或在連結後 */ }
    if (!lstatSync(join(r.dir, PUBLIC), { throwIfNoEntry: false })?.isSymbolicLink()) below = at(REDIRECTS)
    const kept = readdirSync(tmp).map((d) => ['saved', 'replaced', 'raw'].filter((f) => existsSync(join(tmp, d, f))).map((f) => (f === 'raw' ? 'raw/' : `${f} ${JSON.stringify(readFileSync(join(tmp, d, f), 'utf8').slice(0, 12))}`)).join('，'))
    appendFileSync(OUT, [`## ${name}`,
      `- 結束：${how ? readFileSync(status, 'utf8').trim() : run.status ?? run.signal}${how === 'commit' ? (git(r, ['rev-parse', 'HEAD']) === head ? '（沒有 commit）' : '（有 commit）') : ''}；index 的 _redirects：${JSON.stringify((spawnSync('git', ['show', `:${REDIRECTS}`], { cwd: r.dir, env: r.env, encoding: 'utf8' }).stdout ?? '').slice(0, 10))}；mode ${modeOf(join(r.dir, REDIRECTS))}；platform/public：${at(PUBLIC)}；_redirects：${below || '（在連結後）'}`,
      `- 外面：file ${kind(join(outside, 'file'))}，_redirects ${kind(join(outside, '_redirects'))}；其他未 stage 的檔案${kind(join(r.dir, NOTE)) === note ? '沒變' : '變了'}；stash 多了 ${stashList(r).length - stash}；留下的備份：${kept.join('、') || '無'}`,
      ...run.stderr.split('\n').filter((l) => l !== '' && !/ExperimentalWarning|trace-warnings/.test(l)).slice(0, 6).map((l) => `  > ${l.split(markerDir(r)).join('<暫存>').slice(0, 900)}`), ''].join('\n') + '\n')
  } finally {
    spawnSync('chmod', ['-R', 'u+rwx', markerDir(r)])
    removeRepo(r)
  }
}, 60_000)
