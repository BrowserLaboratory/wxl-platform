// A second vitest setup file, put in a throwaway clone by checks.py. It records the 2000 ms timers that
// ShortLinkShare sets, and in ALIGN mode ends the file X ms before the last one is due, so that the
// environment is torn down first. It changes no test and no component.
import { afterAll, afterEach, expect } from 'vitest'
import { appendFileSync } from 'node:fs'

const st = globalThis.setTimeout, ct = globalThis.clearTimeout
const log = (line: string) => appendFileSync(process.env.PROBE_OUT!, line + '\n')
const live = new Map<unknown, number>()
globalThis.setTimeout = ((f: any, ms?: number, ...a: any[]) => {
  if (ms !== 2000 || !/ShortLinkShare/.test(new Error().stack ?? '')) return st(f, ms, ...a)
  const h: any = st(() => { live.delete(h); f(...a) }, ms)
  live.set(h, Date.now() + 2000)
  return h
}) as any
globalThis.clearTimeout = ((h: any) => { live.delete(h); ct(h) }) as any

if (process.env.X === undefined) {
  afterEach(() => {
    if (live.size) log(`leak\t${live.size}\t${expect.getState().testPath!.split('/').at(-1)}\t${expect.getState().currentTestName}`)
    live.clear()
  })
} else {
  let due = 0, gone = 0
  afterAll(async () => {
    if (!live.size) return log('no timer pending at the end of the file')
    due = Math.max(...live.values())
    const wait = due - Number(process.env.X) - Date.now()
    if (wait > 0) await new Promise((r) => st(r, wait))
  })
  setInterval(() => {
    if (typeof window !== 'undefined' || !due) return
    gone ||= Date.now()
    log(`due ${due - gone} ms after window went, worker alive ${Date.now() - gone} ms`)
  }, 1)
}
