// 用法：node measure-t0096.mjs dev|preview <port> <截圖資料夾> <slug>...
import { spawn } from 'node:child_process'
import { chromium } from '@playwright/test'
const [mode, port, shots, ...slugs] = process.argv.slice(2)
const base = `http://localhost:${port}`
const server = spawn('node_modules/.bin/vitepress', [mode, '--port', port], { stdio: 'ignore', detached: true })
const stop = () => { try { process.kill(-server.pid) } catch {} }
process.on('exit', stop); process.on('SIGTERM', () => process.exit(1))
for (let i = 0; i < 60; i++) { try { await fetch(base); break } catch { await new Promise(r => setTimeout(r, 500)) } }
const browser = await chromium.launch()
const one = async (slug) => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } }); const page = await ctx.newPage(); const log = []
  page.setDefaultTimeout(5000)
  page.on('pageerror', e => log.push('pageerror: ' + e.message.trim().split('\n').pop().slice(0, 200)))
  page.on('requestfailed', r => log.push('failed: ' + r.url().slice(0, 140) + ' ' + r.failure()?.errorText))
  page.on('response', r => { if (r.status() >= 400) log.push(r.status() + ' ' + r.url().slice(0, 140)) })
  const t = Date.now()
  await page.goto(`${base}/challenge/${slug}/`, { timeout: 30000 })
  // 結束的條件：Browser 面板有 iframe，或 dispatch 回了不是「還在載入」的答案
  let last = null
  while (Date.now() - t < 50000) {
    await page.waitForTimeout(1000)
    last = await page.evaluate(async s => { if (typeof globalThis.__wxlDispatch !== 'function') return null; const x = await globalThis.__wxlDispatch(new Request(`https://challenge-${s}.localhost/`)); return { status: x.status, body: (await x.text()).slice(-160) } }, slug).catch(e => ({ status: 'throw', body: String(e).slice(0, 160) }))
    if (page.frames().length > 1 || (last && /Traceback|Error|Exit/.test(last.body))) break
  }
  await page.waitForTimeout(1500)
  const panel = []; for (const f of page.frames().slice(1)) panel.push((await f.locator('body').innerText().catch(() => '?')).slice(0, 120))
  await page.screenshot({ path: `${shots}/${mode}-${slug}-browser.png` })
  await page.getByText('Network', { exact: true }).first().click().catch(() => {})
  await page.waitForTimeout(500)
  await page.screenshot({ path: `${shots}/${mode}-${slug}-network.png` })
  await ctx.close()
  return { mode, slug, ms: Date.now() - t, dispatch: last, panel, log: log.slice(0, 8) }
}
await Promise.all(slugs.map(async s => console.log(JSON.stringify(await one(s).catch(e => ({ slug: s, error: String(e).slice(0, 300) })), null, 1))))
await browser.close(); stop(); process.exit(0)
