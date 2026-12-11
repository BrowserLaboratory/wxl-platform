// T-0081's legacy-range fixtures (the plan's Conventions). LB is a legacy tree (before the
// move); NT is the new tree written by hand, not derived from LB. Paths are relative to the
// range root; text is UTF-8.

const EN_BODY = '\n# S1\n\nbody 1\nbody 2\nbody 3\n'
const ZH_BODY = '\n# 甲\n\n內文 1\n內文 2\n內文 3\n'

export const LB = Object.freeze({
  'platform/index.md': '# Home\n\nline A\nline B\nline C\n',
  'platform/guide/a.md': '# A\n\nline 1\nline 2\nline 3\nline 4\nline 5\n',
  'platform/challenge/s1/index.md':
    '---\ntitle: S1\nlayout: challenge\nnumber: 1\nbackend: flask\ntags: [ a, b ]\n---\n' + EN_BODY,
  'platform/challenge/s1/src/app.py': "print('s1')\n",
  'platform/zh-TW/challenge/s1/index.md':
    '---\ntitle: 甲\nlayout: challenge\nnumber: 1\nbackend: flask\ntags: [ a, b ]\n---\n' + ZH_BODY,
})

export const NT = Object.freeze({
  'platform/en/index.md': '# Home\n\nline A\nline B\nline C\n',
  'platform/en/guide/a.md': '# A\n\nline 1\nline 2\nline 3\nline 4\nline 5\n',
  'platform/en/challenge/s1/index.md': '---\ntitle: S1\nlayout: challenge\n---\n' + EN_BODY,
  'platform/challenge/s1/challenge.yaml': 'number: 1\nbackend: flask\ntags: [ a, b ]\n',
  'platform/challenge/s1/src/app.py': "print('s1')\n",
  'platform/zh-TW/challenge/s1/index.md': '---\ntitle: 甲\nlayout: challenge\n---\n' + ZH_BODY,
})

export const EN3 = Object.freeze([
  'platform/en/challenge/s1/index.md',
  'platform/en/guide/a.md',
  'platform/en/index.md',
])

// ---------------------------------------------------------------------------------------------
// Run support (wave 2): builds archives and a committed legacy/new range for `run(['upgrade'])`.

import { vi, expect } from 'vitest'
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { run } from '../../src/run.mjs'
import { createSpawnGitRunner } from '../../src/git-runner.mjs'
import { makeDeps, FIXED_COMMIT } from './deps.mjs'
import { makeIo } from './io.mjs'
import { makeTmpRoot } from './tmp.mjs'
import { makeRefFetchArchive, pristineArchive } from './ref-fetch-archive.mjs'
import { buildUpgradeFixtures } from './upgrade-fixtures.mjs'
import { PRISTINE_FIXTURE } from './fixtures.mjs'
import { snapshotTree, withoutRootMtime } from './snapshot.mjs'
import { verifyGit } from './real-git.mjs'
import * as engineModule from '../../../scripts/fork-init.ts'

export const BASE_COMMIT = '5'.repeat(40)
export const BASE_VERSION = '3.0.0'
export const TARGET_VERSION = '3.1.0'
export { FIXED_COMMIT }

/** `range.json`'s content for a range recorded at `commit` (version `3.0.0` unless given). */
export function recordFor(commit = BASE_COMMIT, version = BASE_VERSION) {
  return { upstream: { repository: engineModule.UPSTREAM_SLUG, version, commit } }
}

/** An archive entry list: `PRISTINE_FIXTURE`, then every missing parent directory entry (0o755,
 * parents first: `extractEntries` writes with no recursive mkdir), then `tree`'s files (0o644).
 * `packageVersion` replaces `package.json`'s version. */
export function archiveEntries(tree, { packageVersion } = {}) {
  const entries = PRISTINE_FIXTURE.map((e) => ({ ...e }))
  if (packageVersion !== undefined) {
    const pkg = entries.find((e) => e.path === 'package.json')
    pkg.content = JSON.stringify({ name: 'wxl', version: packageVersion }, null, 2) + '\n'
  }
  const have = new Set(entries.map((e) => e.path))
  for (const path of Object.keys(tree).sort()) {
    const parts = path.split('/')
    for (let i = 1; i < parts.length; i++) {
      const dir = parts.slice(0, i).join('/') + '/'
      if (!have.has(dir)) {
        have.add(dir)
        entries.push({ path: dir, type: 'dir', mode: 0o755 })
      }
    }
  }
  for (const [path, content] of Object.entries(tree)) {
    entries.push({ path, type: 'file', mode: 0o644, content })
  }
  return entries
}

/** A range repo whose `o` is pristine-derived (`buildUpgradeFixtures({ branches: [] })`), plus
 * `range`'s files committed on top; `base`/`target` are the archives' page trees. */
export async function buildMoveFixture({ range, base, target, rangeJson, basePackageVersion, targetPackageVersion }) {
  const fixture = await buildUpgradeFixtures({ branches: [], rangeJson })
  for (const [path, content] of Object.entries(range)) {
    const full = join(fixture.root, ...path.split('/'))
    await mkdir(dirname(full), { recursive: true })
    await writeFile(full, content)
  }
  await fixture.commit('legacy pages')
  fixture.baseEntries = archiveEntries(base, { packageVersion: basePackageVersion })
  fixture.targetEntries = archiveEntries(target, { packageVersion: targetPackageVersion })
  return fixture
}

/** Runs `create-wxl upgrade` against `fixture`; base at BASE_COMMIT (tag `3.0.0` names it), target
 * at FIXED_COMMIT (and at `CREATE_WXL_COMMIT` when `env` sets it). */
export async function runMoveUpgrade(fixture, { argv = ['upgrade'], env = {}, fs, signals, runGit, checkpoint } = {}) {
  const tmpRoot = await makeTmpRoot('create-wxl-upgrade-tmp-')
  const byRef = {
    [BASE_COMMIT]: { body: pristineArchive(BASE_COMMIT, { entries: fixture.baseEntries }) },
    [FIXED_COMMIT]: { body: pristineArchive(FIXED_COMMIT, { entries: fixture.targetEntries }) },
  }
  if (env.CREATE_WXL_COMMIT !== undefined) {
    byRef[env.CREATE_WXL_COMMIT] = { body: pristineArchive(env.CREATE_WXL_COMMIT, { entries: fixture.targetEntries }) }
  }
  const fetchArchive = makeRefFetchArchive(byRef, { releases: { [BASE_VERSION]: BASE_COMMIT } })
  const git = runGit ?? vi.fn(createSpawnGitRunner())
  const overrides = {
    cwd: fixture.root,
    tmpRoot,
    env: { ...fixture.env, ...env },
    runGit: git,
    packageVersion: TARGET_VERSION,
    source: { version: TARGET_VERSION },
    fetchArchive,
  }
  // `fs` may be a function of the run's `tmpRoot`, for a wrapper that matches paths inside it.
  if (fs !== undefined) overrides.fs = typeof fs === 'function' ? fs(tmpRoot) : fs
  if (signals !== undefined) overrides.signals = signals
  if (checkpoint !== undefined) overrides.checkpoint = checkpoint
  const deps = makeDeps(overrides)
  const ioHelper = makeIo()
  const exitCode = await run(argv, ioHelper.io, deps)
  const lines = (text) => (text === '' ? [] : text.replace(/\n$/, '').split('\n'))
  return {
    exitCode,
    stdout: ioHelper.stdoutText,
    stderr: ioHelper.stderrText,
    stdoutLines: lines(ioHelper.stdoutText),
    stderrLines: lines(ioHelper.stderrText),
    fetchArchive,
    runGit: git,
    deps,
    tmpRoot,
    leftovers: (await readdir(tmpRoot)).filter((n) => n.startsWith('create-wxl-upgrade-')),
  }
}

function withoutGit(snapshot) {
  return Object.fromEntries(Object.entries(withoutRootMtime(snapshot)).filter(([k]) => k !== '.git' && !k.startsWith('.git/')))
}

/** What NW compares against: the tree (outside `.git`) and `range.json`'s bytes, before the run. */
export async function captureBefore(fixture) {
  const head = await verifyGit(['rev-parse', 'HEAD'], { cwd: fixture.root, env: fixture.env })
  return {
    head: head.stdout,
    tree: withoutGit(await snapshotTree(fixture.root)),
    rangeJson: await readFile(join(fixture.root, 'range.json')).catch(() => null),
  }
}

/** The plan's NW: porcelain empty, tree and `range.json` unchanged, no temporary directory. */
export async function expectNW(before, fixture, tmpRoot) {
  const status = await verifyGit(['status', '--porcelain=v1', '--untracked-files=all'], { cwd: fixture.root, env: fixture.env })
  expect(status.stdout).toBe('')
  // Criterion 4: HEAD is unchanged (and, with the empty porcelain, so is the index).
  expect((await verifyGit(['rev-parse', 'HEAD'], { cwd: fixture.root, env: fixture.env })).stdout).toBe(before.head)
  expect(withoutGit(await snapshotTree(fixture.root))).toEqual(before.tree)
  expect(await readFile(join(fixture.root, 'range.json')).catch(() => null)).toEqual(before.rangeJson)
  expect((await readdir(tmpRoot)).filter((n) => n.startsWith('create-wxl-upgrade-'))).toEqual([])
}

export async function cleanupMoveFixture(fixture, tmpRoot) {
  await rm(fixture.root, { recursive: true, force: true })
  await rm(fixture.env.HOME, { recursive: true, force: true })
  if (tmpRoot) await rm(tmpRoot, { recursive: true, force: true })
}

/** Builds a fixture from `fixtureOptions`, runs one upgrade with `runOptions`, hands
 * `(fixture, result, before)` to `check`, and always cleans up. `fixtureOptions.prepare`, when given,
 * runs after the fixture is built and before the NW snapshot. */
export async function withMoveRun(fixtureOptions, runOptions, check) {
  const { prepare, ...buildOptions } = fixtureOptions
  const fixture = await buildMoveFixture(buildOptions)
  let tmpRoot
  try {
    // Wave 8: `prepare(fixture)` adds what a case needs on top of the committed range (links,
    // submodules, exclude rules, untracked files, extra commits) before NW's snapshot.
    if (prepare !== undefined) await prepare(fixture)
    const before = await captureBefore(fixture)
    const result = await runMoveUpgrade(fixture, runOptions)
    tmpRoot = result.tmpRoot
    await check(fixture, result, before)
  } finally {
    await cleanupMoveFixture(fixture, tmpRoot)
  }
}
