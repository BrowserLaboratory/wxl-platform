/**
 * Temporary ranges and repositories for the tests that let a command ask git (spec 0012, area N).
 * Nothing of the machine's git configuration reaches them, and no repository above the temporary folder.
 */
import { execFileSync, spawnSync } from 'node:child_process'
import { chmodSync, mkdirSync, mkdtempSync, readdirSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { isolatedEnv } from './preCommitRepo'

export const WINDOWS = process.platform === 'win32'
/** Modes stop nobody who is root, and Windows has none. */
export const NO_MODES = WINDOWS || process.getuid?.() === 0

/** Whether this machine cannot make a symbolic link, as Windows without the right for it. */
export const NO_LINKS = ((): boolean => {
  const dir = mkdtempSync(join(tmpdir(), 'wxl-links-'))
  try {
    symlinkSync('nowhere', join(dir, 'link'))
    return false
  } catch {
    return true
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})()

/** Whether the temporary folder keeps a name in the Unicode form it was written in; some file systems rewrite it. */
export const KEEPS_FORMS = ((): boolean => {
  const dir = mkdtempSync(join(tmpdir(), 'wxl-forms-'))
  try {
    const names = ['a\u00e9', 'be\u0301']
    for (const name of names) writeFileSync(join(dir, name), '')
    return names.every((name) => readdirSync(dir).includes(name))
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})()

export interface Lab {
  /** An empty folder, as a real path; every path below is under it. */
  base: string
  /** The environment for git and for commands; `core.excludesFile` is `<base>/global.ignore`, which is empty. */
  env: NodeJS.ProcessEnv
  /** Write files, `/` in their names, below `base`. */
  put(files: Record<string, string>): void
  git(folder: string, ...args: string[]): string
  /** `git init` in `folder` below `base`, which is made. */
  repository(folder: string): string
  link(target: string, path: string): void
  fifo(path: string): void
  /** An executable shell script. Not on Windows, where git is only `git.exe`. */
  script(path: string, text: string): string
  remove(): void
}

export function makeLab(prefix = 'wxl-git-'): Lab {
  const base = mkdtempSync(join(realpathSync.native(tmpdir()), prefix))
  const home = join(base, 'home')
  mkdirSync(home)
  const env = isolatedEnv(home)
  env.GIT_CEILING_DIRECTORIES = dirname(base)
  writeFileSync(join(base, 'global.ignore'), '')
  writeFileSync(
    env.GIT_CONFIG_GLOBAL!,
    `[user]\n\tname = t\n\temail = t@example.invalid\n[core]\n\texcludesFile = ${JSON.stringify(join(base, 'global.ignore').replaceAll('\\', '/'))}\n[protocol "file"]\n\tallow = always\n[maintenance]\n\tauto = false\n[gc]\n\tauto = 0\n`,
  )
  const at = (path: string): string => {
    const full = join(base, path)
    mkdirSync(dirname(full), { recursive: true })
    return full
  }
  const lab: Lab = {
    base,
    env,
    put(files) {
      for (const [path, text] of Object.entries(files)) writeFileSync(at(path), text)
    },
    git(folder, ...args) {
      const r = spawnSync('git', args, { cwd: join(base, folder), env, encoding: 'utf8' })
      if (r.status !== 0) throw new Error(`git ${args.join(' ')} failed: ${r.stderr}`)
      return r.stdout
    },
    repository(folder) {
      mkdirSync(join(base, folder), { recursive: true })
      lab.git(folder, 'init', '-q')
      return join(base, folder)
    },
    link(target, path) {
      symlinkSync(target, at(path))
    },
    fifo(path) {
      execFileSync('mkfifo', [at(path)])
    },
    script(path, text) {
      const full = at(path)
      writeFileSync(full, `#!/bin/bash\n${text}\n`)
      chmodSync(full, 0o755)
      return full
    },
    remove() {
      rmSync(base, { recursive: true, force: true })
    },
  }
  return lab
}
