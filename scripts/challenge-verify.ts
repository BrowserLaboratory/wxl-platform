/**
 * challenge-verify.ts
 *
 * Layered release-blocking gate for a wxl challenge.
 *
 * Layers:
 *   L1  the name, the declaration (challenge.yaml), the briefs, and git's ignore rules (delegates to validateChallenge())
 *   L2  content analysis (a problem fails it, a hint is only printed) + keygen + wasm-tools validate
 *   L3  Playwright e2e via tests/challenges/<slug>.spec.ts
 *   L4  blind solve via scripts/challenge-verify-blind.ts (opt-in, --blind)
 *
 * Usage:
 *   pnpm challenge:verify <slug> [--blind] [--agents <list>] [--layers L1,L2,L3,L4] [--json]
 *
 * Exit codes:
 *   0  every requested layer passed, whether or not hints were printed
 *   1  at least one layer failed
 *   2  L4 inconclusive (run succeeded but no verdict — no other failure)
 */

import { parseArgs, stripVTControlCharacters } from 'node:util'
import { existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync, type SpawnSyncOptions } from 'node:child_process'
import { readPrimaryLocale } from '../.vitepress/primary-locale.ts'
import { errorText, jsonLine, plainForm, relayedText, SiteLayoutError } from '../.vitepress/layout-error.ts'
import type { Locale } from '../.vitepress/locales.ts'
import type { AskGit } from './ask-git.ts'
import { isDeclarationLinked, validateChallenge as l1Validate } from './challenge-validate.ts'
import {
  analyzeChallenge,
  validateChallenge as analyzeValidate,
  discoverChallenges as discoverForAnalyze,
} from './challenge-analyze.ts'
import {
  KNOWN_RUNTIMES,
  resolveRuntimes,
  UnknownRuntimeError,
  type RuntimeName,
} from './wxl-solver/spawn-runtime.ts'
import type { PerAgentOutcome } from './wxl-solver/aggregate-cross-agent.ts'
import type { Verdict } from './wxl-solver/extract-flag.ts'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
export const PROJECT_ROOT = resolve(__dirname, '..')

export type LayerName = 'L1' | 'L2' | 'L3' | 'L4'
export const ALL_LAYERS: readonly LayerName[] = ['L1', 'L2', 'L3', 'L4']

export type LayerStatus = 'pass' | 'fail' | 'inconclusive' | 'skip'

export interface L4Aggregate {
  verdict: Verdict
  divergent: boolean
  exitCode: number
}

export interface LayerOutcome {
  layer: LayerName
  status: LayerStatus
  /** Unescaped, but for the values that its text held in escaped form when it was composed (0012, "Schemas"). */
  reason: string | null
  /** The reason carries lines this repository did not write: a child's or the YAML library's. Not in the JSON. */
  isRelayed?: true
  /** L2 only, when the content analysis has something to point out; it changes no status. Unescaped. */
  hints?: string[]
  /** Populated only on multi-runtime L4 outcomes. */
  perAgent?: PerAgentOutcome[]
  aggregate?: L4Aggregate
}

export interface VerifyArgs {
  slug: string
  blind: boolean
  layers?: LayerName[]
  agents?: RuntimeName[]
  json: boolean
}

export interface VerifyResult {
  slug: string
  layersRun: LayerName[]
  results: LayerOutcome[]
  summary: 'verified' | 'failed' | 'inconclusive'
  failedAt: LayerName | null
  exitCode: number
}

export interface VerifyJsonResultEntry {
  layer: LayerName
  status: LayerStatus
  reason: string | null
  hints?: string[]
  perAgent?: PerAgentOutcome[]
  aggregate?: L4Aggregate
}

export interface VerifyJsonOutput {
  slug: string
  layers_run: LayerName[]
  results: VerifyJsonResultEntry[]
  summary: 'verified' | 'failed' | 'inconclusive'
  failed_at: LayerName | null
}

export class VerifyArgError extends Error {
  constructor(message: string, public readonly exitCode: number = 1) {
    super(message)
    this.name = 'VerifyArgError'
  }
}

// ─── CLI parsing ────────────────────────────────────────────────────────────

function parseAgentsList(raw: string): RuntimeName[] {
  const tokens = raw
    .split(',')
    .map((t) => t.trim().toLowerCase())
    .filter((t) => t.length > 0)
  const seen = new Set<RuntimeName>()
  const out: RuntimeName[] = []
  for (const tok of tokens) {
    if (!(KNOWN_RUNTIMES as readonly string[]).includes(tok)) {
      throw new VerifyArgError(
        `Invalid --agents entry "${plainForm(tok)}". Accepted: ${KNOWN_RUNTIMES.join(', ')}.`,
        1,
      )
    }
    if (!seen.has(tok as RuntimeName)) {
      seen.add(tok as RuntimeName)
      out.push(tok as RuntimeName)
    }
  }
  return out
}

export function parseVerifyArgs(argv: string[]): VerifyArgs {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      blind: { type: 'boolean', default: false },
      layers: { type: 'string' },
      agents: { type: 'string' },
      json: { type: 'boolean', default: false },
      help: { type: 'boolean', short: 'h' },
    },
  })

  if (values.help) {
    throw new VerifyArgError(formatHelp(), 0)
  }

  const slug = positionals[0]
  if (!slug) {
    throw new VerifyArgError('Missing <slug>.\n' + formatHelp(), 1)
  }

  let layers: LayerName[] | undefined
  if (values.layers !== undefined) {
    layers = values.layers
      .split(',')
      .map((l) => l.trim().toUpperCase())
      .filter((l) => l.length > 0) as LayerName[]
    for (const l of layers) {
      if (!(ALL_LAYERS as readonly string[]).includes(l)) {
        throw new VerifyArgError(
          `Invalid --layers entry "${plainForm(l)}". Accepted: ${ALL_LAYERS.join(', ')}.`,
          1,
        )
      }
    }
  }

  let agents: RuntimeName[] | undefined
  if (values.agents !== undefined) {
    agents = parseAgentsList(values.agents)
    if (values.blind !== true) {
      throw new VerifyArgError(
        '`--agents` requires `--blind`. Multi-runtime cross-check only applies to L4.',
        1,
      )
    }
  }

  return {
    slug,
    blind: values.blind === true,
    layers,
    agents,
    json: values.json === true,
  }
}

function formatHelp(): string {
  return [
    'Usage: pnpm challenge:verify <slug> [flags]',
    '',
    'Flags:',
    '  --blind                            Include the L4 blind-solve gate',
    '  --agents <list>                    Comma-separated runtimes for L4 cross-check',
    '                                     (requires --blind). Accepted: claude, codex, gemini.',
    '  --layers L1,L2,L3,L4               Run only the listed subset (debug)',
    '  --json                             Emit a single JSON object instead of human stdout',
    '  -h, --help                         Show this help',
    '',
    'Exit codes: 0 verified | 1 at least one layer failed | 2 L4 inconclusive',
  ].join('\n')
}

// ─── Layer selection ────────────────────────────────────────────────────────

export function selectLayers(args: VerifyArgs): LayerName[] {
  if (args.layers !== undefined) {
    // Preserve user-specified order (debug-friendly).
    return args.layers
  }
  return args.blind ? ['L1', 'L2', 'L3', 'L4'] : ['L1', 'L2', 'L3']
}

// ─── Agent resolution ───────────────────────────────────────────────────────

/**
 * Resolve the runtime list for L4 using the precedence:
 *   1. `--agents` (highest)
 *   2. list-form `WXL_VERIFY_RUNTIME`
 *   3. default `['claude']`
 *
 * Throws `VerifyArgError` on an unknown runtime supplied via env.
 */
export function resolveAgentsForL4(
  fromFlag: RuntimeName[] | undefined,
  fromEnv: string | undefined,
): RuntimeName[] {
  if (fromFlag && fromFlag.length > 0) return fromFlag
  try {
    return resolveRuntimes(fromEnv)
  } catch (err) {
    if (err instanceof UnknownRuntimeError) {
      // As it is: it becomes L4's reason, which `--json` gives back and the screen escapes (0012, "Schemas").
      throw new VerifyArgError(err.message, 1)
    }
    throw err
  }
}

// ─── Default layer runners ──────────────────────────────────────────────────

export interface L4RunnerOpts {
  agents?: RuntimeName[]
}

export interface LayerRunners {
  L1: (slug: string) => Promise<LayerOutcome>
  L2: (slug: string) => Promise<LayerOutcome>
  L3: (slug: string) => Promise<LayerOutcome>
  L4: (slug: string, opts?: L4RunnerOpts) => Promise<LayerOutcome>
}

interface DefaultRunnerDeps {
  projectRoot: string
  /** What asks git which files it ignores (L1); `askGit` unless a test replaces it. */
  git: AskGit
  spawn: (cmd: string, args: string[], opts?: SpawnSyncOptions) => {
    status: number | null
    stdout: string | Buffer
    stderr: string | Buffer
    error?: Error
  }
}

function l4StatusFromExit(code: number): LayerStatus {
  if (code === 0) return 'pass'
  if (code === 2) return 'inconclusive'
  return 'fail'
}

/**
 * The primary locale P, read first by every runner that needs it (D123). A range.json fault
 * (PL-E01..PL-E06) becomes the layer's failure, carrying the first line of the error.
 */
function readPrimary(projectRoot: string): { primary: Locale } | { fault: string } {
  try {
    return { primary: readPrimaryLocale(join(projectRoot, 'range.json')) }
  } catch (err) {
    if (err instanceof SiteLayoutError) return { fault: err.message.split('\n')[0] }
    throw err
  }
}

/** What begins L2's reason when the content analysis found a problem (0012, VA3). */
const ANALYZE = 'analyze: '

/** What a child printed, without the empty lines around it. Its first line keeps its beginning, which may be a mark. */
const outputOf = (text: string | Buffer): string => String(text).replace(/^\s*\n/, '').trimEnd()

/** How much of each of Playwright's two streams L3 shows: lines from either end, and characters of a line. */
const SHOWN_LINES = 40
const SHOWN_CHARACTERS = 300

/**
 * One stream of Playwright's output as L3's reason holds it (T-0104, M4): without the colour codes, which it prints
 * into a pipe too, whatever the environment says, and cut, because a failed match prints the whole page.
 */
function shownOutput(stream: string | Buffer): string[] {
  const text = outputOf(stripVTControlCharacters(String(stream)))
  if (text === '') return []
  const lines = text.split('\n')
  const left = lines.length - 2 * SHOWN_LINES
  const kept = left > 0 ? [...lines.slice(0, SHOWN_LINES), `… (${left} lines left out)`, ...lines.slice(-SHOWN_LINES)] : lines
  return kept.map((line) => {
    const characters = [...line]
    const more = characters.length - SHOWN_CHARACTERS
    return more > 0 ? `${characters.slice(0, SHOWN_CHARACTERS).join('')}… (${more} more characters)` : line
  })
}

export function makeDefaultRunners(deps: Partial<DefaultRunnerDeps> = {}): LayerRunners {
  const projectRoot = deps.projectRoot ?? PROJECT_ROOT
  const spawn = deps.spawn ?? ((cmd, args, opts) => spawnSync(cmd, args, { encoding: 'utf8', ...opts }))

  /** The rest of L2, after the analysis: keygen, then `wasm-tools validate` on what it wrote. */
  const buildRuntime = (slug: string): LayerOutcome => {
    const keygen = spawn('pnpm', ['challenge:keygen', slug], { cwd: projectRoot, encoding: 'utf8' })
    if (keygen.error) {
      return { layer: 'L2', status: 'fail', reason: `keygen spawn error: ${keygen.error.message}`, isRelayed: true }
    }
    if ((keygen.status ?? 1) !== 0) {
      return { layer: 'L2', status: 'fail', reason: `keygen exit ${keygen.status}: ${outputOf(keygen.stderr)}`, isRelayed: true }
    }

    // wasm-tools validate — keygen writes to platform/public/challenge/<slug>/runtime.wasm
    const wasmPath = resolve(projectRoot, 'platform', 'public', 'challenge', slug, 'runtime.wasm')
    if (!existsSync(wasmPath)) {
      return { layer: 'L2', status: 'fail', reason: `runtime.wasm not produced at ${wasmPath}` }
    }
    const wasmTools = spawn('wasm-tools', ['validate', wasmPath], { cwd: projectRoot, encoding: 'utf8' })
    if (wasmTools.error) {
      return { layer: 'L2', status: 'fail', reason: `wasm-tools spawn error: ${wasmTools.error.message}`, isRelayed: true }
    }
    if ((wasmTools.status ?? 1) !== 0) {
      return { layer: 'L2', status: 'fail', reason: `wasm-tools validate exit ${wasmTools.status}: ${outputOf(wasmTools.stderr)}`, isRelayed: true }
    }

    return { layer: 'L2', status: 'pass', reason: null }
  }

  return {
    L1: async (slug) => {
      const read = readPrimary(projectRoot)
      if ('fault' in read) return { layer: 'L1', status: 'fail', reason: read.fault }
      const declarationPath = resolve(projectRoot, 'platform', 'challenge', slug, 'challenge.yaml')
      // A dangling link is not "not found": validation names it, and does not look behind one.
      if (!isDeclarationLinked(projectRoot, slug) && !existsSync(declarationPath)) {
        return { layer: 'L1', status: 'fail', reason: `challenge.yaml not found: ${declarationPath}` }
      }
      const result = l1Validate(projectRoot, slug, read.primary, deps.git)
      if (result.allPassed) return { layer: 'L1', status: 'pass', reason: null }
      const failedLabels = result.checks.filter((c) => !c.passed).map((c) => c.label).join(', ')
      return { layer: 'L1', status: 'fail', reason: `validate failed: ${failedLabels}` }
    },

    L2: async (slug) => {
      const read = readPrimary(projectRoot)
      if ('fault' in read) return { layer: 'L2', status: 'fail', reason: read.fault }
      const declarationPath = resolve(projectRoot, 'platform', 'challenge', slug, 'challenge.yaml')
      if (!existsSync(declarationPath)) {
        return { layer: 'L2', status: 'fail', reason: `challenge.yaml not found: ${declarationPath}` }
      }
      const challenges = discoverForAnalyze(projectRoot, read.primary, slug)
      if (challenges.length === 0) {
        return { layer: 'L2', status: 'fail', reason: `analyze could not discover slug ${slug}` }
      }
      // What the rest of L2 cannot do without: a usable declaration, src/, the app and the flag.
      const contentErrors = analyzeValidate(challenges[0])
      if (contentErrors.length > 0) {
        return { layer: 'L2', status: 'fail', reason: `analyze errors: ${contentErrors.join('; ')}`, isRelayed: true }
      }
      // The hook calls the same function (0012 D22): a problem fails, a hint is carried along.
      const { problems, hints } = analyzeChallenge(challenges[0])
      const built = problems.length > 0
        ? { layer: 'L2' as const, status: 'fail' as const, reason: `${ANALYZE}${problems.join('; ')}` }
        : buildRuntime(slug)
      return hints.length > 0 ? { ...built, hints } : built
    },

    L3: async (slug) => {
      const specPath = resolve(projectRoot, 'tests', 'challenges', `${slug}.spec.ts`)
      if (!existsSync(specPath)) {
        return { layer: 'L3', status: 'fail', reason: `spec not found: tests/challenges/${slug}.spec.ts` }
      }
      const playwright = spawn(
        'pnpm',
        ['exec', 'playwright', 'test', `tests/challenges/${slug}.spec.ts`],
        // Node's own limit is 1 MiB; past it the child is stopped and its output is lost.
        { cwd: projectRoot, encoding: 'utf8', maxBuffer: 64 * 2 ** 20 },
      )
      if (playwright.error) {
        return { layer: 'L3', status: 'fail', reason: `playwright spawn error: ${playwright.error.message}`, isRelayed: true }
      }
      if ((playwright.status ?? 1) !== 0) {
        // Why a test failed is on stdout, why the server did not start on stderr.
        const output = [...shownOutput(playwright.stdout), ...shownOutput(playwright.stderr)]
        const ended = playwright.status === null ? 'playwright ended without an exit status' : `playwright exit ${playwright.status}`
        const reason = output.length > 0 ? `${ended}:\n${output.join('\n')}` : `${ended}, with no output to show`
        return { layer: 'L3', status: 'fail', reason, isRelayed: true }
      }
      return { layer: 'L3', status: 'pass', reason: null }
    },

    L4: async (slug, opts) => {
      // Resolve runtime list (precedence: --agents > list-form env > [claude]).
      let agents: RuntimeName[]
      try {
        agents = resolveAgentsForL4(opts?.agents, process.env.WXL_VERIFY_RUNTIME)
      } catch (err) {
        if (err instanceof VerifyArgError) {
          return { layer: 'L4', status: 'fail', reason: err.message }
        }
        throw err
      }
      const isMulti = agents.length > 1

      // Spawn env: when --agents was supplied (or precedence picked it up),
      // pin WXL_VERIFY_RUNTIME for the child so it sees the same list. Pass
      // WXL_VERIFY_BLIND_JSON=1 for multi-runtime so blind emits structured
      // output we can re-export through --json. Single-runtime path leaves env
      // untouched to preserve byte-for-byte back-compat.
      const spawnEnv: NodeJS.ProcessEnv | undefined = isMulti
        ? {
            ...process.env,
            WXL_VERIFY_RUNTIME: agents.join(','),
            WXL_VERIFY_BLIND_JSON: '1',
          }
        : opts?.agents
          ? { ...process.env, WXL_VERIFY_RUNTIME: agents.join(',') }
          : undefined

      const child = spawn('pnpm', ['challenge:verify:blind', slug], {
        cwd: projectRoot,
        encoding: 'utf8',
        ...(spawnEnv ? { env: spawnEnv } : {}),
      })

      if (child.error) {
        return {
          layer: 'L4',
          status: 'inconclusive',
          reason: `blind spawn error: ${child.error.message}`,
          isRelayed: true,
        }
      }

      if (!isMulti) {
        // Single-runtime — legacy behavior, byte-identical with pre-change.
        const code = child.status ?? 2
        if (code === 0) return { layer: 'L4', status: 'pass', reason: null }
        if (code === 2)
          return {
            layer: 'L4',
            status: 'inconclusive',
            reason: outputOf(child.stderr) || 'see run.log',
            isRelayed: true,
          }
        return {
          layer: 'L4',
          status: 'fail',
          reason: outputOf(child.stderr) || `blind exit ${code}`,
          isRelayed: true,
        }
      }

      // Multi-runtime: parse the JSON line blind emitted on stdout.
      const stdout = String(child.stdout).trim()
      const lastLine = stdout.split('\n').filter((l) => l.trim().length > 0).pop() ?? ''
      let parsed: { perAgent?: PerAgentOutcome[]; aggregate?: L4Aggregate } | null = null
      try {
        const obj = JSON.parse(lastLine)
        if (obj && Array.isArray(obj.perAgent) && obj.aggregate) {
          parsed = obj
        }
      } catch {
        parsed = null
      }
      if (!parsed) {
        return {
          layer: 'L4',
          status: 'inconclusive',
          reason: 'blind did not emit a parseable cross-agent JSON line',
        }
      }
      const code = child.status ?? 2
      const status = l4StatusFromExit(code)
      const reason =
        status === 'pass'
          ? null
          : parsed.aggregate!.divergent
            ? 'divergent: see cross-agent report'
            : `blind aggregate ${parsed.aggregate!.verdict}`
      return {
        layer: 'L4',
        status,
        reason,
        perAgent: parsed.perAgent,
        aggregate: parsed.aggregate,
      }
    },
  }
}

// ─── Orchestration ──────────────────────────────────────────────────────────

export async function runVerify(args: VerifyArgs, runners: LayerRunners): Promise<VerifyResult> {
  const layersToRun = selectLayers(args)
  const results: LayerOutcome[] = []
  let failedAt: LayerName | null = null
  let summary: VerifyResult['summary'] = 'verified'
  let exitCode = 0

  for (const layer of layersToRun) {
    const outcome =
      layer === 'L4'
        ? await runners.L4(args.slug, { agents: args.agents })
        : await runners[layer](args.slug)
    results.push(outcome)
    if (outcome.status === 'fail') {
      failedAt = layer
      summary = 'failed'
      exitCode = 1
      break
    }
    if (outcome.status === 'inconclusive') {
      failedAt = layer
      summary = 'inconclusive'
      exitCode = 2
      // Inconclusive halts the cascade — no other layer to run after L4.
      break
    }
  }

  return {
    slug: args.slug,
    layersRun: layersToRun.slice(0, results.length),
    results,
    summary,
    failedAt,
    exitCode,
  }
}

// ─── Output formatting ──────────────────────────────────────────────────────

/** A reason after the layer's words: a value stays on its line, lines from elsewhere are marked (0012, X9, X10). */
function shownReason({ reason, isRelayed }: LayerOutcome): string {
  if (reason === null) return '(no reason)'
  return isRelayed ? relayedText(reason) : plainForm(reason)
}

export function formatHuman(result: VerifyResult): string[] {
  const lines: string[] = []
  for (const r of result.results) {
    if (r.status === 'pass') {
      lines.push(`✓ ${r.layer} passed`)
    } else if (r.status === 'skip') {
      lines.push(`- ${r.layer} skipped`)
    } else if (r.status === 'inconclusive') {
      lines.push(`? ${r.layer} inconclusive: ${shownReason(r)}`)
    } else {
      lines.push(`✗ ${r.layer} failed: ${shownReason(r)}`)
    }
    for (const hint of r.hints ?? []) lines.push(`  hint: ${plainForm(hint)}`)
    // Surface per-agent breakdown when L4 ran multi-runtime.
    if (r.layer === 'L4' && r.perAgent && r.aggregate) {
      lines.push('  === Cross-Agent Report ===')
      for (const p of r.perAgent) {
        const flag = p.flag ?? '(no flag)'
        const reason = p.reason ? ` — ${p.reason}` : ''
        lines.push(plainForm(`    ${p.runtime}: ${p.verdict}  ${flag}${reason}`))
      }
      lines.push(plainForm(`    Aggregate: ${r.aggregate.verdict} (divergent: ${r.aggregate.divergent})`))
    }
  }
  if (result.summary === 'verified') {
    lines.push(`verified: ${plainForm(result.slug)} (${result.layersRun.join(' ')})`)
  } else if (result.summary === 'failed') {
    lines.push(`failed: ${plainForm(result.slug)} at ${result.failedAt}`)
  } else {
    lines.push(`inconclusive: ${plainForm(result.slug)} at ${result.failedAt}`)
  }
  return lines
}

export function formatJson(result: VerifyResult): VerifyJsonOutput {
  return {
    slug: result.slug,
    layers_run: result.layersRun,
    results: result.results.map((r) => {
      const entry: VerifyJsonResultEntry = { layer: r.layer, status: r.status, reason: r.reason }
      if (r.hints !== undefined && r.hints.length > 0) entry.hints = r.hints
      if (r.perAgent) entry.perAgent = r.perAgent
      if (r.aggregate) entry.aggregate = r.aggregate
      return entry
    }),
    summary: result.summary,
    failed_at: result.failedAt,
  }
}

// ─── Entry point ────────────────────────────────────────────────────────────

async function main(): Promise<void> {
  try {
    const args = parseVerifyArgs(process.argv.slice(2))
    const runners = makeDefaultRunners()
    const result = await runVerify(args, runners)
    if (args.json) {
      process.stdout.write(jsonLine(formatJson(result)) + '\n')
    } else {
      for (const line of formatHuman(result)) {
        process.stdout.write(line + '\n')
      }
    }
    process.exit(result.exitCode)
  } catch (err) {
    if (err instanceof VerifyArgError) {
      if (err.exitCode === 0) {
        console.log(err.message)
      } else {
        console.error(err.message)
      }
      process.exit(err.exitCode)
    }
    console.error(errorText(err))
    process.exit(1)
  }
}

const isMainModule =
  import.meta.url === `file://${process.argv[1]}` ||
  process.argv[1]?.endsWith('challenge-verify.ts')

if (isMainModule) {
  main()
}
