/**
 * challengeName.ts
 *
 * What a challenge may be called (spec 0012, D2). The slug grammar decides alone in the browser;
 * the commands, validation and the redirects generator also refuse the names of folders the site
 * never builds pages from. Imports no Node built-in, and create-wxl packs it with the generator.
 */

import { SLUG_GRAMMAR } from './shortLink.ts'

/**
 * Folder names VitePress never builds pages from, at any depth. The one source of the layout
 * check, the page list and the name rule; create-wxl's `src/layout-move.mjs` holds a literal copy, which its
 * tests compare with this.
 */
export const RESERVED_NAMES: readonly string[] = ['dist', 'node_modules']

/** What is wrong with a challenge's name, or `undefined`. The grammar comes first. */
export function challengeNameFault(name: string): 'grammar' | 'reserved' | undefined {
  if (!SLUG_GRAMMAR.test(name)) return 'grammar'
  return RESERVED_NAMES.includes(name) ? 'reserved' : undefined
}

/** NM1: why a reserved name is refused. `name` is inside the grammar, so it prints as it is. */
export function reservedNameText(name: string): string {
  return `"${name}" is reserved: the site never builds a page from a folder with that name.`
}

/** NM3, put after NM1 where the challenge may exist already: how it is renamed. */
export function renameText(name: string): string {
  return (
    ` Rename platform/challenge/${name}/, every platform/<locale>/challenge/${name}/ and tests/challenges/${name}.spec.ts, ` +
    'if there is one, together, change the old name inside that spec, and keep the number: numbered short links keep ' +
    'pointing at the challenge, links that carry the old name do not.'
  )
}
