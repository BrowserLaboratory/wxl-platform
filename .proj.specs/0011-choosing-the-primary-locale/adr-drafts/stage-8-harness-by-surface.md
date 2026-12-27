---
status: draft, awaiting the user's decision (epic 0011 close-out, 2026-12-28)
---

# Stage 8 runs on the surface that carries the behaviour, and a skill's surface is an agent that runs it

> **Draft.** Not an accepted decision. If the user accepts it, it moves to `docs/adr/` with the next free
> number, `docs/agents/workflow.md` stage 8 links to it, and OQ-017 and OQ-022 close by pointing at it.

`docs/agents/workflow.md` takes the ticket's preview deployment as the default surface of stage 8 and asks
for an ADR once another harness is chosen. Epics 0004 to 0008 and 0011 overrode that default in their own specs
instead (OQ-017 records those of 0004, 0007, 0008 and 0011, OQ-022 those of 0005 and 0006). In epic 0011 no ticket could use the
preview: upstream's own site shows none of what changed. This draft writes down what those epics did.

| What the ticket changes | Harness | What it cannot show |
|---|---|---|
| a page of upstream's site | the Cloudflare Pages preview, in a real browser, Browser panel open | — |
| what a configured range serves | a range made by the packed create-wxl or by `fork:init`, built locally, driven in a real browser | the host's own behaviour: Cloudflare's `_redirects`, GitHub Pages' base |
| a command (create-wxl, `fork:init`, `create:*`) | the packed tarball or the real `pnpm` command in a terminal, on a throwaway clone | Windows and Linux terminals, unless run there |
| behaviour that depends on a host | a real, temporary instance of that host (stage 4's rule, unchanged) | — |
| the text of a skill | separate `claude -p` sessions on throwaway clones, before the ticket lands, with the pass rule and the number of runs committed first | see below |

For a skill the rule is stricter than for a command, because one run is one sample:

- **Before landing.** T-0088 ran its skill only after the merge, and that run found the consent gap that four
  rounds of code review, the security review and its two re-reads had not (`review/skill-run-T-0088.md`).
- **More than once where a wrong action writes or deletes.** The same start failed in run 2 and passed in
  run 2b. A step that must never happen without consent gets at least ten runs; any other branch, one.
- **State the bound, not "works".** Ten runs without a violation bound the rate below 26 % (95 %, one-sided),
  not at zero. A comparison with the old text is claimed only when the numbers support it: T-0091's 2 of 10
  against 0 of 10 does not (p = 0.24).
- **Name what did not run**: branches not reached, other runtimes (Codex), other languages.

## Considered options

- **Keep overriding per spec.** Rejected in this draft: six epics have restated the same reasons, and the two
  open questions never reach the state that would close them.
- **Reading and text checks are enough for a skill.** Rejected in this draft: they pin the words, and T-0089's
  own mutation list records six changes of meaning that they cannot see.
- **A fixed number of runs for every skill ticket.** Rejected in this draft: T-0091 took 47 runs, T-0089 four.
  The number follows from what a wrong action costs.

## Consequences

- A skill ticket spends tokens and wall-clock time at stage 8, and needs a signed-in `claude` on the machine; an
  expired sign-in paused T-0089.
- The runs load the user's own global configuration, so they show the behaviour in this setup, not in a teacher's.
- The transcripts are evidence and are committed; they need the same scan for local paths as any review record.
