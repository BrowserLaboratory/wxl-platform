import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { hasRootRangeJson, isGitWorkTree, readManifest, upstreamOnlySkipReason, upstreamOnlyTitle } from '../../__helpers__/upstreamDecision'

// 0012 V15, V16, V19: what holds of upstream's own challenges and skills. A teacher may change either, so
// these run only upstream (S9), and nothing of them is read or imported outside a case: a range that has
// none of these files skips them instead of failing to load (`challenge-tools-range.test.ts`).
//
// The skills' cases hold words, not behaviour: whether an agent follows them is stage 8's to show (ADR-0010).

const ROOT = resolve(__dirname, '../../..')
const SKIP = upstreamOnlySkipReason(process.env.GITHUB_REPOSITORY, readManifest(ROOT), isGitWorkTree(ROOT), hasRootRangeJson(ROOT))
const TREES = ['.claude', '.agents']
const VERIFY = 'wxl-verify/SKILL.md'
const CREATE = ['wxl-create/SKILL.md', 'wxl-create/SKILL.zhTW.md']
const skill = (tree: string, file: string): string => readFileSync(join(ROOT, tree, 'skills', file), 'utf8')
/** The part from the heading that begins with `start` to the next heading of its level or above, without white space. */
function section(text: string, start: string): string {
  const lines = text.split('\n')
  const from = lines.findIndex((line) => line.startsWith(start))
  expect(from, `no heading ${start}`).toBeGreaterThanOrEqual(0)
  const level = start.indexOf(' ')
  const length = lines.slice(from + 1).findIndex((line) => /^#+ /.test(line) && line.indexOf(' ') <= level)
  return flat(lines.slice(from, length < 0 ? undefined : from + 1 + length).join('\n'))
}
const flat = (text: string): string => text.replace(/\s+/g, '')
const holds = (text: string, ...phrases: string[]): void => {
  for (const phrase of phrases) expect(text).toContain(flat(phrase))
}

describe.skipIf(SKIP !== undefined)(upstreamOnlyTitle('V15 (0012): the four challenges', SKIP), () => {
  it('have no problem and no hint', async () => {
    const { analyzeChallenge, discoverChallenges } = await import('../../../scripts/challenge-analyze')
    const results = discoverChallenges(ROOT, 'zh-TW').map(analyzeChallenge)
    expect(results.map((r) => r.slug)).toEqual(expect.arrayContaining(['door-is-open', 'just-a-preview', 'selected-excerpts', 'staff-only']))
    for (const { slug, problems, hints } of results) expect([slug, problems, hints]).toEqual([slug, [], []])
  })
})

describe.skipIf(SKIP !== undefined)(upstreamOnlyTitle('V16, V19 (0012): the skills', SKIP), () => {
  it('are the same file in both trees, and offer no numbered menu (PAT1)', () => {
    for (const file of [VERIFY, ...CREATE]) {
      expect(skill(TREES[0], file)).toBe(skill(TREES[1], file))
      expect(skill(TREES[0], file).split('\n').filter((line) => /(^ *|`| {2})[0-9]\) /.test(line))).toEqual([])
    }
  })

  it('V16: wxl-verify', () => {
    const text = skill(TREES[0], VERIFY)
    const gate = section(text, '### Step 1')
    holds(gate, 'Exit 0 → the gate is clean, whether or not it printed hints', 'pnpm challenge:validate <slug>')
    holds(gate, 'every `hint:` line as it was printed', 'change no file because of one')
    expect(flat(text)).not.toMatch(/warning/i)
    expect(text).not.toContain('no / warnings')
    const loop = section(text, '### Step 2')
    holds(loop, 'app.run(', 'uvicorn.run(', 'the import of uvicorn', 'Please reply `apply` / `skip`.', 'Any other reply', 'change no ignore rule, rename nothing, and do not run `git add -f`', 'Recommend none of those ways, write out no new rule and no new name, and do not offer to do any of it', 'Leave host names elsewhere in the app alone', 'Exit 0 → finish as Step 1 does')
    expect(loop).not.toContain(flat('→ remove/replace'))
  })

  it.each(CREATE)('V19: %s', (file) => {
    const text = skill(TREES[0], file)
    const isEnglish = file === CREATE[0]
    const heading = (n: number): string => (isEnglish ? `### Step ${n}:` : `### Step ${n}：`)
    holds(section(text, heading(2)), 'git ignores files', 'git could not say', "Did not check git's ignore rules")
    const generate = section(text, heading(3))
    holds(generate, '**Verification**', 'app.run(', 'uvicorn.run(', isEnglish ? 'that belongs to the challenge, such as an entry in the block list of an SSRF challenge, stays' : '屬於題目的 `localhost` 或其他主機名稱留著')
    holds(section(text, heading(2)), isEnglish ? 'Do not ask for another name' : '不要請使用者換名稱',
      ...(isEnglish ? [
        // An answer that is none of those offered is no consent (the committee's eighteenth resolution, Q2) ...
        'With `change` alone, ask for the value; a reply that gives the new value itself, or asks for a certain ignore rule to be changed, is valid too.',
        'Any other reply, `confirm` included, is no consent, not even to a name you suggested: change nothing, create nothing and ask again.',
        // ... and a rule outside the range is the user's to change (Q4).
        'change none of your own accord, and run no `git init` either',
        'When the user, having seen the message, asks for a certain rule to be changed, change that one only when it is in a `.gitignore` inside this range',
        "A rule anywhere else (the user's global file, `.git/info/exclude`, a repository above): show where it is and leave the change to the user.",
      ] : [
        '只回 `change` 時，再問新的值；回覆直接給了新的值，或要求改某一條忽略規則，也算有效。',
        '其他回覆，包括 `confirm`，都不算同意，也不算同意你建議的名稱：什麼都不改、什麼都不建立，再問一次。',
        '不要主動改任何一條，也不要主動執行 `git init`',
        '使用者看過訊息之後要求改某一條時，只有那一條在這個靶場裡的 `.gitignore` 時才改，然後重跑',
        '規則在其他地方時（使用者的全域檔、`.git/info/exclude`、上層的 repository），指出它在哪裡，留給使用者自己改。',
      ]))
    // A path in the way is no matter of the name, and is asked about before "otherwise" is (its twenty-fourth, Q9).
    const blocked = isEnglish
      ? '**Exit status 1**, when the last stderr line is "Nothing was written." and an earlier "Error: " line names a path and says "is a symbolic link", "is not a folder", "is not a regular file", or "could not be checked": show the entire stderr message as it is and stop. Do not ask for another name or move or remove the path or its target yourself. Once the user has dealt with the cause, run the same command again.'
      : '**exit status 1**，而且 stderr 的最後一行是 `Nothing was written.`，前面又有一行以 `Error: ` 開頭、指名一個路徑，說它 `is a symbolic link`、`is not a folder`、`is not a regular file` 或 `could not be checked`：把整段 stderr 訊息照原樣轉述給使用者，然後停止。不要請使用者換名稱，也不要自己移動或刪除那個路徑或它指到的東西。使用者處理好原因之後，再執行同一個指令。'
    const scaffold = section(text, heading(2))
    holds(scaffold, blocked)
    const place = scaffold.indexOf(flat(blocked))
    expect(place).toBeGreaterThan(scaffold.indexOf(flat(isEnglish ? 'another name does not repair git' : '換名稱修不好 git')))
    expect(place).toBeLessThan(scaffold.indexOf(flat(isEnglish ? '**Exit status 1** otherwise' : '**其他的 exit status 1**')))
    const handoff = section(text, heading(7))
    expect(handoff).not.toMatch(/exitstatus|warning|警告/i)
    const translate = section(text, heading(8))
    expect(translate).not.toMatch(/warning|警告/i)
    holds(translate, 'git ignores files', 'git could not say', "Did not check git's ignore rules")
    holds(translate, isEnglish ? 'ended with exit status 0, whether or not it printed hints' : '以 exit status 0 結束，不論有沒有印出 hint')
    const patterns = section(text, '## Anti-patterns')
    holds(patterns, 'app.run(', 'uvicorn.run(', isEnglish ? 'Leave a host name that belongs to the challenge alone' : '屬於題目的主機名稱不要動')
    expect(patterns).not.toContain(flat(isEnglish ? 'never hardcode a host' : '勿寫死 host'))
  })
})
