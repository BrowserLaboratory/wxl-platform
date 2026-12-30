/**
 * A throwaway range whose commands run in processes of their own, for the tests that compare every byte a
 * command prints (spec 0012, area E). Nothing of the machine decides an answer: the module template is made
 * here, and wasm-tools and pnpm are the lab's stand-ins, first on a PATH that holds the system's own folders and nothing
 * else of the machine's. The range's folder has a direction mark in its name, so every absolute path shows whether it is escaped.
 */
import { spawnSync } from 'node:child_process'
import { cpSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { WINDOWS, makeLab, type Lab } from './rangeGit'

const REPO_ROOT = resolve(import.meta.dirname, '../..')

/** `a"b\c`, then ESC, a C1 control, a direction mark and a line separator: what a hostile name holds. */
export const EVIL = 'a"b\\c\u001b\u009b\u202e\u2028z'
export const EVIL_PLAIN = 'a"b\\c\\u001b\\u009b\\u202e\\u2028z'
export const EVIL_QUOTED = '"a\\"b\\\\c\\u001b\\u009b\\u202e\\u2028z"'
/** Where a line feed can stand in the value too. */
export const EVIL_LF = `${EVIL}\ny`
export const EVIL_LF_PLAIN = `${EVIL_PLAIN}\\ny`
/** A YAML double-quoted scalar of the value. */
export const yaml = (value: string): string => JSON.stringify(value).replace(/[\u007f-\u009f\u2028\u202e]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`)

/** The code points of the escape set in `text`, but for the line feed. */
export function rawIn(text: string): string[] {
  return [...text].filter((ch) => /[\p{Cc}\p{Cs}\p{Zl}\p{Zp}\p{Cf}]/u.test(ch) && !['\n', '\u200c', '\u200d'].includes(ch)).map((ch) => ch.codePointAt(0)!.toString(16))
}

export interface Ran {
  status: number | null
  stdout: string
  stderr: string
}

export interface CommandRange {
  lab: Lab
  root: string
  /** `root` as a command prints it, and its folder below the lab. */
  shown: string
  folder: string
  put(rel: string, text: string | Buffer): void
  read(rel: string): string
  /** A challenge that every command accepts, but for what `changes` puts in its place. */
  challenge(slug: string, changes?: { declaration?: string; brief?: string; app?: string }): void
  /** Runs `scripts/<name>.ts` and checks that nothing it printed holds a raw code point of the set. `rawToo` leaves
   *  that check to the case: a child that the command lets print by itself. */
  run(name: string, args?: string[], extraEnv?: NodeJS.ProcessEnv, rawToo?: boolean): Ran
  remove(): void
}

/** A module with nothing in it but a custom section, large enough for keygen's look at its size. */
export const EMPTY_MODULE = Buffer.concat([Buffer.from([0, 0x61, 0x73, 0x6d, 1, 0, 0, 0, 0, 102, 1, 0x70]), Buffer.alloc(100, 7)])

export const DECLARATION = 'number: 7\nbackend: flask\ndifficulty: easy\ncategory: web\napp: app.py\ntags: []\n'
export const BRIEF = '---\ntitle: T\nlayout: challenge\n---\n\nText.\n'

export function makeCommandRange(): CommandRange {
  const lab = makeLab('wxl-output-')
  const folder = WINDOWS ? 'range' : 'ran\u202ege'
  const root = join(lab.base, folder)
  mkdirSync(join(lab.base, 'tmp'))
  const env: NodeJS.ProcessEnv = { ...lab.env, PATH: `${join(lab.base, 'bin')}:/usr/bin:/bin`, TMPDIR: join(lab.base, 'tmp') }
  for (const key of Object.keys(env)) if (/^(WXL_|GITHUB_|LC_)|^(LANG|NODE_OPTIONS)$/.test(key)) delete env[key]
  for (const rel of ['package.json', 'scripts', '.vitepress']) {
    cpSync(join(REPO_ROOT, rel), join(root, rel), {
      recursive: true,
      filter: (path) => !['dist', 'cache', '.temp', 'wasm'].includes(relative(join(REPO_ROOT, '.vitepress'), path).split(sep)[0]),
    })
  }
  symlinkSync(join(REPO_ROOT, 'node_modules'), join(root, 'node_modules'))
  lab.script('bin/wasm-tools', 'in="$2"; while [ $# -gt 1 ]; do [ "$1" = -o ] && out="$2"; shift; done; cat "$in" > "$out"')
  lab.script('bin/node', `exec ${JSON.stringify(process.execPath)} "$@"`)
  const range: CommandRange = {
    lab,
    root,
    folder,
    shown: root.replace('\u202e', '\\u202e'),
    put(rel, text) {
      mkdirSync(dirname(join(root, rel)), { recursive: true })
      writeFileSync(join(root, rel), text)
    },
    read: (rel) => readFileSync(join(root, rel), 'utf8'),
    challenge(slug, { declaration = DECLARATION, brief = BRIEF, app = 'x = 1\n' } = {}) {
      range.put(`platform/challenge/${slug}/challenge.yaml`, declaration)
      range.put(`platform/challenge/${slug}/src/app.py`, app)
      range.put(`platform/challenge/${slug}/src/flag.txt`, 'FLAG{long_enough}\n')
      range.put(`platform/zh-TW/challenge/${slug}/index.md`, brief)
    },
    run(name, args = [], extraEnv = {}, rawToo = false) {
      const r = spawnSync(process.execPath, ['--import', 'tsx', `scripts/${name}.ts`, ...args], {
        cwd: root, env: { ...env, ...extraEnv }, encoding: 'utf8', timeout: 30_000, killSignal: 'SIGKILL',
      })
      const raw = [...rawIn(r.stdout), ...rawIn(r.stderr)]
      if (raw.length > 0 && !rawToo) throw new Error(`${name} printed raw code points of the escape set: ${raw.join(' ')}\n${JSON.stringify([r.stdout, r.stderr])}`)
      return { status: r.status, stdout: r.stdout, stderr: r.stderr }
    },
    remove: () => rmSync(lab.base, { recursive: true, force: true }),
  }
  range.put('.vitepress/wasm/virtual-fs/virtual_fs_bg.wasm', EMPTY_MODULE)
  range.put('.vitepress/wasm/template.wasm', EMPTY_MODULE)
  range.put('platform/zh-TW/index.md', '---\nlayout: home\n---\n# Home\n')
  return range
}
