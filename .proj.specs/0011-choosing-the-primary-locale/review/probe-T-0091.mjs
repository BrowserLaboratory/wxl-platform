// T-0091: where the three kinds of old link open, on a zh-TW-primary and an en-primary build of one tree.
// Run in a throwaway clone (node_modules, .vitepress/wasm in place), from its root:
//   1. add platform/en/only-en.md and platform/zh-TW/only-zh.md (a title and a heading each);
//      pnpm redirects:generate && pnpm challenge:keygen && pnpm docs:build; cp -R .vitepress/dist ../distA
//   2. pnpm fork:init --author Ada --repo ada/r --primary-locale en; pnpm docs:build; cp -R .vitepress/dist ../distB
//   3. Cloudflare Pages' local runtime: npx wrangler pages dev ../distA --port 8811 --inspector-port 9311
//      --compatibility-date 2026-08-18, and ../distB on 8813 / 9313, each from a working directory of its own
//   4. a host that only has 404.html: node <this file> --serve <absolute distA> 8812, and distB on 8814
//   5. node <this file>
// Each row: site | opened | statuses of the document requests | where the browser ends | lang | title
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.wasm': 'application/wasm' }
if (process.argv[2] === '--serve') {
  const [dir, port] = process.argv.slice(3)
  http.createServer((req, res) => {
    const p = decodeURIComponent(req.url.split('?')[0])
    const file = [path.join(dir, p), path.join(dir, `${p}.html`), path.join(dir, p, 'index.html')]
      .find((f) => f.startsWith(dir) && fs.existsSync(f) && fs.statSync(f).isFile())
    const sent = file ?? path.join(dir, '404.html')
    res.writeHead(file ? 200 : 404, { 'content-type': TYPES[path.extname(sent)] ?? 'application/octet-stream' })
    fs.createReadStream(sent).pipe(res)
  }).listen(Number(port), '127.0.0.1')
} else {
  const { chromium } = await import('@playwright/test')
  const SITES = [['zh-TW cloudflare', 'http://localhost:8811'], ['zh-TW other', 'http://127.0.0.1:8812'], ['en cloudflare', 'http://localhost:8813'], ['en other', 'http://127.0.0.1:8814']]
  const URLS = ['/challenges', '/challenge/just-a-preview/', '/only-zh', '/only-en',
    ...['zh-TW', 'en'].flatMap((l) => ['/', '/challenges', '/challenge/just-a-preview/', '/only-zh', '/only-en', '/c/008'].map((u) => `/${l}${u}`))]
  const jobs = SITES.flatMap(([site, origin]) => [
    ...URLS.map((url) => ({ site, origin, url, stored: null })),
    // a stored locale preference for the translation, on a link with the primary locale's prefix
    { site, origin, url: site.startsWith('en') ? '/en/challenges' : '/zh-TW/challenges', stored: site.startsWith('en') ? 'zh-TW' : 'en' },
  ])
  const browser = await chromium.launch()
  const rows = new Array(jobs.length)
  let next = 0
  await Promise.all(Array.from({ length: 6 }, async () => {
    while (next < jobs.length) {
      const i = next++
      const { site, origin, url, stored } = jobs[i]
      const context = await browser.newContext({ locale: 'zh-TW' })
      if (stored) await context.addInitScript((v) => { if (!sessionStorage.seeded) { sessionStorage.seeded = '1'; localStorage.setItem('wxl-locale', v) } }, stored)
      const page = await context.newPage()
      const statuses = []
      page.on('response', (r) => { if (r.request().isNavigationRequest() && r.frame() === page.mainFrame()) statuses.push(r.status()) })
      await page.goto(origin + url, { waitUntil: 'networkidle' })
      await page.waitForTimeout(1000)
      const seen = await page.evaluate(() => `${document.documentElement.lang} | ${document.title.split(' | ')[0]}`)
      rows[i] = [site, stored ? `${url} (stored ${stored})` : url, statuses.join('>'), new URL(page.url()).pathname, seen].join(' | ')
      await context.close()
    }
  }))
  await browser.close()
  console.log(rows.join('\n'))
}
