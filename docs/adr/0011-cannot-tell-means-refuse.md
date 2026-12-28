---
status: accepted
date: 2026-12-28
---

# A command that writes into a range refuses what it cannot read, cannot tell, or reaches through a link

The user accepted this on 2026-12-28 (epic 0011 close-out, question 5; relayed by the master session).

Before a command creates, rewrites or deletes a file in a teacher's range, it settles for every path it uses which
of these holds: absent, a regular file it can read, there but unreadable, not a regular file, a symbolic link, or
"cannot tell". Only the first two let it go on. The others stop it before anything is written, with a message that
names the path and the state, and never one that claims to know more.

Epic 0011 arrived at this rule four times, one case at a time:

| Case | Where | Found |
|---|---|---|
| `_redirects` or `platform/public` is a link | D24, stage 2 | in the spec |
| the primary-locale brief is there and cannot be read | revision 4.5, T14 | T-0086's test plan |
| a home page is there and cannot be read | revision 4.9, H5 | T-0088's test plan |
| cannot tell whether a translation exists | revision 4.10, T15 | T-0086's stages 6 to 8; fixed after landing, by T-0090 |

The last one landed as a message that told the teacher to delete a folder the command had not made.

## Considered options

- **Decide per command, as now.** Rejected: three spec revisions and one ticket went to the same
  question.
- **Treat "cannot tell" as absent and let the write fail.** That is what `create:translation` did. The write did
  fail safely, but the message after it was untrue.

## Consequences

- Three places are known not to follow it on the day it was accepted. `create:translation` reads a brief through a linked
  folder named `dist` (C-03 in `.proj.specs/0011-choosing-the-primary-locale/candidate-tickets.md`). `fork:init --site-name`
  reads a home page through a link and puts a regular file in the link's place, and the pre-commit hook writes
  `_redirects` through one (both C-04). The user chose to open both tickets.
- A link that a teacher made on purpose now stops commands that used to work; D24 already costs this for `pnpm build`.
- A race between the check and the write, and a hard link, stay outside the rule, as D24 says.
- Every traceability matrix gains these states as boundary values for each file a command touches.
