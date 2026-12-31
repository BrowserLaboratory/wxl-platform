---
status: accepted
date: 2026-12-31
---

# Text a tool did not write is escaped where it is printed, and relayed lines are marked

The user accepted this on 2026-12-31 (epic 0012 close-out, question 4; relayed by the master session).

A name, a title, a declaration's value, or a message of git or of the YAML library can hold control, direction or
invisible characters, or a line that reads like the tool's own success message. Every command of this repository
follows four rules (spec 0012, D17 to D20):

1. **One set.** Unicode categories Cc, Cs, Zl, Zp and Cf, except U+200C and U+200D. `.vitepress/layout-error.ts` holds
   it; `create-wxl/src/text.mjs` and `scripts/fork-init.ts` ship alone and carry copies that tests hold equal.
2. **At the exit, not on the way.** A value is escaped where it is printed, in the form that place uses. What is written
   to a file or put into JSON keeps the original characters.
3. **Relayed text is marked.** Each line that comes from somewhere else starts with `  | `. An error says by
   `isOwnText` whether its message is the tool's own; nobody rewrites a message on its way.
4. **No library prints by itself.** Every YAML call passes `logLevel`.

This is hardening, not a security boundary: a printed name is still not safe to paste into a shell (OQ-040).

## Considered options

- **Escape values when they are read.** Rejected: files and JSON would then hold codes instead of characters.
- **Escape a whole message at the end.** Rejected: the tool's own line feeds would go too, and create-wxl escaped twice
  when this was tried (`.proj.specs/0012-links-names-and-consent/committee/session26/decision-26.md`).
- **Control characters only.** Rejected: U+202E turns a file name round, and is not one of them.

## Consequences

- A new exit needs a form and a case that prints a value with the four kinds of character.
- Listing one's own prints is not enough: stage 7 of T-0097 found a key that reached the terminal inside an error
  message of V8 (`.proj.specs/0012-links-names-and-consent/review/security-T-0097.md`, C1).
- A script that parses the output has to expect `  | `. `challenge:verify --json` does not carry it.
- Known gaps: `HomeContent.vue`, `ChallengeList.vue`, and what `wasm-tools`, git and VitePress print by themselves.
