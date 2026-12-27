// Spec 0011 (T-0087): one create run on the fixture that has short links, for the cases that choose
// a primary locale; the literal `range.json` they compare with; and the text the repository's own
// redirects generator gives.

import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { onTestFinished } from 'vitest'
import { run } from '../../src/run.mjs'
import { generateRedirects } from '../../../scripts/generate-redirects.ts'
import * as engineModule from '../../../scripts/fork-init.ts'
import { makeDeps, FIXED_COMMIT, PACKAGE_VERSION } from './deps.mjs'
import { makeIo } from './io.mjs'
import { makeFetchArchive } from './archive.mjs'
import { REDIRECTS_FIXTURE } from './fixtures.mjs'
import { recordingFs } from './fs-recorder.mjs'
import { makePromptDriver } from './prompts.mjs'
import { snapshotTree } from './snapshot.mjs'
import { makeTmpRoot } from './tmp.mjs'

/** The three setup flags a non-interactive run needs. */
export const REQUIRED = ['--author', 'Ada', '--repo', 'alice/r', '--host', 'github-pages']

/** A temporary folder that goes away with the test. */
export async function tmpFor(prefix) {
  const dir = await makeTmpRoot(prefix)
  onTestFinished(() => rm(dir, { recursive: true, force: true }))
  return dir
}

/** `range.json` as a literal, not as the code builds it (spec 0011 "Schema: `range.json`"). Without a
 * `primaryLocale` it is a pristine range's (D5). */
export function recordText(primaryLocale, { version = PACKAGE_VERSION, commit = FIXED_COMMIT } = {}) {
  const upstream =
    '{\n' +
    '  "upstream": {\n' +
    `    "repository": "${engineModule.UPSTREAM_SLUG}",\n` +
    `    "version": "${version}",\n` +
    `    "commit": "${commit}"\n` +
    '  }'
  return primaryLocale === undefined ? `${upstream}\n}\n` : `${upstream},\n  "primaryLocale": "${primaryLocale}"\n}\n`
}

/** Writes the fixture's `platform/` to a tree of its own. */
export async function platformTree(fixture) {
  const root = await tmpFor('create-wxl-tree-')
  for (const entry of fixture) {
    if (entry.type !== 'file' || !entry.path.startsWith('platform/')) continue
    await mkdir(dirname(join(root, entry.path)), { recursive: true })
    await writeFile(join(root, entry.path), entry.content)
  }
  return root
}

/** What `pnpm redirects:generate` would write for the fixture in a range whose record names `locale`. */
export async function realRedirects(locale, fixture = REDIRECTS_FIXTURE) {
  const root = await platformTree(fixture)
  await writeFile(join(root, 'range.json'), JSON.stringify({ primaryLocale: locale }))
  return generateRedirects(root)
}

/**
 * Runs `create-wxl range <argv>`. With `answers` it is interactive, and input ends after the last one.
 * `prepare({ deps, io, parent, target })` runs last before the run; `runner` is another
 * instance of `run`, when modules were mocked; `overrides` go to `makeDeps`.
 */
export async function createRun(argv, { answers, fixture = REDIRECTS_FIXTURE, fsOverrides, prepare, runner = run, ...overrides } = {}) {
  const parent = await tmpFor('create-wxl-create-')
  const target = join(parent, 'range')
  const output = makeIo({ interactive: answers !== undefined })
  const { fs, calls } = recordingFs(fsOverrides)
  const deps = makeDeps({
    cwd: parent,
    fs,
    fetchArchive: makeFetchArchive(fixture, { commit: FIXED_COMMIT }),
    ...(answers === undefined ? {} : { checkpoint: makePromptDriver(output.io.stdin, answers) }),
    ...overrides,
  })
  await prepare?.({ deps, io: output.io, parent, target })
  const before = await snapshotTree(parent)
  const exitCode = await runner(['range', ...argv], output.io, deps)
  return {
    exitCode,
    stdout: output.stdoutText,
    stderr: output.stderrText,
    deps,
    calls,
    parent,
    target,
    before,
    // Only when asked: after a real `git commit` a walk through `.git` can meet a file that comes and goes.
    snapshot: () => snapshotTree(parent),
    read: (path) => readFile(join(target, path), 'utf8'),
  }
}
