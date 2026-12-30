---
name: wxl-create
description: Use when creating a new challenge for the wxl platform — scaffolding the challenge directory, generating vulnerable application code, writing the Playwright exploit spec, and handing off to wxl-verify. Triggers on "create challenge", "new challenge", "出題", "建立題目". Not for mutating an existing challenge (use wxl-mutate) or running the release gate alone (use wxl-verify).
---

Create a new wxl challenge — from parameter collection through scaffolding, vulnerable code generation, exploit-spec authoring, and a best-effort self-test — then hand off to the `wxl-verify` skill for the release-blocking gate and auto-fix loop, and offer translations of the brief once the gate is clean. It uses only tools that both Claude Code and Codex provide (`Bash`, `Read`, `Write`, `Edit`, `Glob`, `Grep`, `WebFetch`), and asks the user questions through plain-text question blocks.

**Inside the delivery pipeline** a new challenge is an epic ([docs/agents/challenge-pipeline.md](../../../docs/agents/challenge-pipeline.md)): stage 1 covers Step 0's design dimensions and the spec settles them, so enter this skill at Step 1 with the spec's decisions as given parameters, and write the exploit spec (Step 5) before the vulnerable code (Step 3) so `/tdd` sees it fail first.

**Input**: The argument after the trigger is an optional free-text description of the challenge to create. Examples:

- (no arguments — will ask everything interactively)
- `建一個 flask 的 SQLi 題目叫 login-bypass`
- `name: xss-form, backend: fastapi, vuln: reflected XSS, difficulty: medium`

## Overview

`wxl-create` owns the **Create** verb only. It scaffolds one new challenge, generates a real exploitable vulnerability, writes an e2e exploit spec, optionally self-tests it, and then hands the challenge to `wxl-verify` for the L1–L3 gate and, after a clean gate, offers translations. It never mutates existing challenges (that is `wxl-mutate`) and never runs the L4 blind cross-check (that is `wxl-crosscheck`, run at pipeline stage 8 before the challenge lands).

The skill is invoked when the user types the create trigger, says "create challenge / new challenge / 出題 / 建立題目", or describes a challenge to author.

## Workflow

```dot
digraph flow {
    rankdir=LR;
    node [shape=box];
    grill     [label="0. Grill\nDesign Intent"];
    collect   [label="1. Collect\nParameters"];
    scaffold  [label="2. Scaffold"];
    generate  [label="3. Generate\nVulnerable Code"];
    metadata  [label="4. Frontmatter\n+ Brief"];
    spec      [label="5. Write\nExploit Spec"];
    selftest  [label="6. Best-effort\nSelf-test"];
    handoff   [label="7. Hand off to\nwxl-verify"];
    translate [label="8. Offer\nTranslations", shape=doublecircle];
    grill -> collect -> scaffold -> generate -> metadata -> spec -> selftest -> handoff;
    handoff -> translate;
}
```

### Step 0: Grill the challenge design to convergence

- **What**: Before collecting parameters, run a design-convergence interview that applies the `grilling` technique **inline as prose** (technique origin: the project `grilling` skill). Do NOT dispatch that skill — the method is inlined here so the flow works the same in Claude Code and Codex. The goal is to converge the user's *design intent* until the generated vulnerability code can hit it precisely, before any file is touched.
- **How**:
  1. **Ask one question at a time.** Emit a single plain-text question, include your recommended answer, and wait for the user's reply before asking the next. Batching multiple questions at once is bewildering — never do it.
  2. **Look up facts, ask only decisions.** Anything resolvable from the environment — whether `platform/challenge/<slug>/` already exists, whether the canonical reference `platform/challenge/door-is-open/src/app.py` is readable, which extra packages a vuln class needs — SHALL be resolved by inspecting the filesystem or tools rather than asked. Reserve questions for genuine design decisions that are the user's to make.
  3. **Grill the design, not just the fields.** Walk the design decision tree, resolving dependencies between decisions one by one, covering at minimum:
     - **Vulnerability realism & non-obviousness** — is it a real, exploitable, non-trivial bug (never a bare `eval(user_input)` / `os.system(input())`)?
     - **Expected exploitation path** — what exact steps take a solver from the HTML UI to `/flag.txt`, and does that path actually hold end-to-end?
     - **Difficulty calibration** — does the intended difficulty match the scenario and the complexity of the exploitation path?
     - **Misdirection / red herrings** — are decoys wanted, and how strong? (This depends on the difficulty decision.)
     - **Flag placement plausibility** — is reading the flag from `/flag.txt` reachable only through the intended vulnerability, not by an unintended shortcut?
  4. **Do not act until shared understanding.** SHALL NOT run `pnpm create:challenge`, generate code, or write any file until the user confirms the design is agreed.
  5. **Fast-pass when already clear.** If the initial prompt already describes a precise, generatable design, summarize it back and ask for a single confirmation instead of grilling every dimension.
  6. **Feed conclusions into Step 1.** Treat every design point settled here — especially `slug`, `backend`, `vuln`, `description`, `difficulty` — as an already-provided parameter, so Step 1 skips those and asks only for what Step 0 left open.
- **Verification**: The user has confirmed a shared design; the settled parameters are carried into Step 1; no file was created or modified during Step 0.

### Step 1: Collect parameters

- **What**: Collect the challenge parameters, extracting any already supplied in the initial message or settled during Step 0, and asking only for the rest.
- **How**: Scan the initial argument first. For each missing parameter, emit a plain-text question block and wait for the user's next message. Group questions into rounds and skip a whole round when all its parameters are already known.

Parameters:

| Parameter | Key | Required | Default |
|-----------|-----|----------|---------|
| Challenge name (slug) | `slug` | Yes | — |
| Backend type | `backend` | Yes | — |
| Vulnerability type | `vuln` | Yes | — |
| Challenge description | `description` | Yes | — |
| Difficulty | `difficulty` | Yes | — |
| Flag | `flag` | No | `FLAG{<slug>_<random8hex>}` |
| Title | `title` | No | Slug → Title Case |

Plain-text question block shape (one block per round):

```
📋 Round <N> — <topic>:
  - <option-A>
  - <option-B>
  - <option-C>
Please reply with the option's name or a custom value.
```

- **Round 1 (required)**: slug (validate kebab-case `/^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/`; re-ask if invalid), backend (`flask`, `fastapi`, `php`), vuln (free text: SQLi, XSS, SSRF, LFI, RCE, XXE, SSTI, IDOR, …).
- **Round 2 (content)**: description (scenario narrative used to generate the code), difficulty (`easy`, `medium`, `hard`).
- **Round 3 (optional with defaults)**: flag (offer the default format), title (offer slug→Title Case).

`backend` and `difficulty` take only the names listed: leave "or a custom value" out of their question, and ask again on any other reply, a bare digit included. Here and in Step 8, a reply counts whatever its letter case, and one that asks to stop is not asked again: Step 1 ends the skill there, Step 8 goes to its item 6.

After collecting, show a summary and a plain-text confirmation block that asks for the reply `confirm` or `change`. Wait for the reply; on `change`, ask which parameter, re-ask that one and show the summary again; on any other reply, ask for one of the two words again.

- **Verification**: All required parameters resolved; `slug` matches the kebab-case regex; the user replied `confirm`.

### Step 2: Scaffold

- **What**: Create the challenge skeleton via the existing scaffold CLI (never duplicate scaffold logic in prose).
- **How**: Run via Bash:

  ```bash
  pnpm create:challenge --name "<slug>" --backend "<backend>" --difficulty "<difficulty>" --flag "<flag>" --title "<title>"
  ```

  Omit `--flag` to let the script auto-generate. Then branch on the exit status:

  - **Exit status 0**: continue to Step 3. The brief's path is the first line `create:challenge` prints after `✓ Scaffold created:`; do not work out the primary locale folder yourself.
  - **Exit status 1**, and the error begins `Error: git could not say`: show the user the message as it is and stop. Do not ask for another name; another name does not repair git. Once the user has dealt with the cause, run the same command again.
  - **Exit status 1**, when the last stderr line is "Nothing was written." and an earlier "Error: " line names a path and says "is a symbolic link", "is not a folder", "is not a regular file", or "could not be checked": show the entire stderr message as it is and stop. Do not ask for another name or move or remove the path or its target yourself. Once the user has dealt with the cause, run the same command again.
  - **Exit status 1** otherwise: refused; the error names an existing slug, an invalid argument, or files that git ignores (`Error: git ignores files this command would write`). An error while writing ends with 1 as well and may leave files behind, so do not say that nothing was written unless the message says so. Show the error as it is and ask, in a plain-text block, for the reply `change` or `cancel`. On `change`, take a new value for the parameter the error names (the slug when the challenge already exists) and re-run; on `cancel`, stop. With `change` alone, ask for the value; a reply that gives the new value itself, or asks for a certain ignore rule to be changed, is valid too. Any other reply, `confirm` included, is no consent, not even to a name you suggested: change nothing, create nothing and ask again. No other status re-asks a parameter. An ignore rule is the user's: change none of your own accord, and run no `git init` either. When the user, having seen the message, asks for a certain rule to be changed, change that one only when it is in a `.gitignore` inside this range, and re-run. A rule anywhere else (the user's global file, `.git/info/exclude`, a repository above): show where it is and leave the change to the user.
  - **Exit status 2**: the challenge was created, but `platform/public/_redirects` was not regenerated. Show the user the message from stderr, which says that committing the challenge regenerates the file, then continue to Step 3 with the same slug. Keep `platform/challenge/<slug>/`.
  - **Exit status 3**: the scaffold was written with its number, but keygen failed. Show the user the message from stderr, which holds keygen's output, and stop. Tell the user to fix the cause, run `pnpm challenge:keygen <slug>`, and then resume this skill at Step 3 with the same slug; as with exit status 2, committing the challenge regenerates `platform/public/_redirects`. Keep `platform/challenge/<slug>/`.

  A line `Did not check git's ignore rules: …` on stderr changes nothing about these branches: go on, and set up neither git nor a repository for it.

  `platform/public/_redirects` is generated from the challenges; do not edit it by hand. `pnpm create:challenge` and the pre-commit hook regenerate it when challenges change. Commit it together with them: GitHub Pages does not read it, but CI checks that it matches the challenges. If CI reports it stale, run `pnpm redirects:generate` and commit the result.
- **Verification**: Exit status 0, or exit status 2 with its message shown to the user; `platform/challenge/<slug>/` exists.

### Step 3: Generate vulnerable application code

- **What**: Rewrite the scaffolded skeleton with real, exploitable vulnerability code matching `vuln` and `description`.
- **How**:
  1. **Consult the capability registry (if applicable).** Match `vuln` against the registry table below. If a trigger regex matches, read the mapped reference document first and let its recognition heuristics shape the vulnerability.

     | Trigger regex | Reference file |
     |---------------|----------------|
     | `idor\|jwt\|path.?traversal\|access.?control\|broken.?access` (case-insensitive) | `reference/a01-access-control.md` |

     New capability packs extend this behavior by appending a row — no other workflow change required.
  2. **Read the skeleton** (`platform/challenge/<slug>/src/app.py` for Flask/FastAPI, or `platform/challenge/<slug>/src/index.php` for PHP).
  3. **Read the canonical reference** — the literal directory `platform/challenge/door-is-open/` (not the slug being created) — as the ONLY code-style reference. Read `platform/challenge/door-is-open/src/app.py`. If it is unreadable, halt with a deterministic error containing the literal path `platform/challenge/door-is-open/` and leave no partial files.
  4. **Write** the vulnerable code (Write tool, overwriting the skeleton). It SHALL follow the reference structure; read the flag via `open("/flag.txt").read().strip()` (Python) or `file_get_contents('/flag.txt')` (PHP); contain a real, exploitable, non-trivial vulnerability (no bare `eval(user_input)` / `os.system(input())`); include HTML UI for realistic attack surface; mark the vulnerable line with `# Vulnerability: <brief explanation>`. The app starts no server: no `app.run(` and no `uvicorn.run(`, not even under `if __name__ == '__main__':`. The challenge runtime calls the app itself, and a server start keeps the challenge from running.
  5. Note any extra packages the vuln needs (e.g. `sqlite3`) for Step 4.

  Backend notes — Flask: `from flask import Flask, request, Response`, `@app.route()`. FastAPI: `from fastapi import FastAPI`, `from fastapi.responses import HTMLResponse`, `@app.get()` / `@app.post()`. PHP: `<?php`, `$_GET` / `$_POST`, `file_get_contents('/flag.txt')`.
- **Verification**: The app file contains a `# Vulnerability:` marker and a clear exploitation path to the flag; no line starts a server (`app.run(`, `uvicorn.run(`). A `localhost` or another host name that belongs to the challenge, such as an entry in the block list of an SSRF challenge, stays.

### Step 4: Update the brief and `challenge.yaml`, and write the engagement brief

- **What**: Fill the brief's `description` and the `challenge.yaml` keys, then replace the body placeholder with an **engagement brief** — the challenge described as a penetration-testing engagement the solver has been commissioned to carry out.
- **How**:
  1. Read the brief (`platform/<P>/challenge/<slug>/index.md`) and Edit its frontmatter to set `description` (1–2 sentences naming the target and the promise it makes). Read `platform/challenge/<slug>/challenge.yaml` and Edit it to set `tags` (vuln keywords + backend, e.g. `[sql, injection, flask, sqlite]`), `source_visible: false`, and `packages` (extra Python packages, else `[]`). Leave `title` and `layout` in the brief, and `difficulty`, `category`, `backend`, `app`, `date` in `challenge.yaml`, as the scaffold set them. Four of those — `backend`, `difficulty`, `tags`, `category` — belong to `pnpm challenge:retype`, and `wxl-mutate` is the stage that runs it; the rest are scaffold-only.
  2. Read the canonical prose reference, the `door-is-open` brief in the same locale folder as the new brief, and copy its **required** section structure. **That file is the only definition of which sections a brief must have.** This step names optional sections in item 4, but never the required ones, so the required structure lives in exactly one place.
  3. Write the brief over the `TODO` placeholder. State the objective as a **proposition the solver is commissioned to prove** — what the target claims about itself, and what disproving it looks like. Keep the attack technique, the vulnerable parameter, and the exploitation steps for the exploit spec in Step 5; the brief carries the commission, not the walkthrough.
  4. Add an optional section only when its trigger fires:

     | Optional section | Write it when |
     |------------------|---------------|
     | Timeline | the challenge has a time limit or runs in stages |
     | Point of contact | the challenge asks the solver to report to someone |
     | Authorisation & legal | the challenge imitates a real-looking third-party brand |
     | Prior findings | the challenge builds on an earlier challenge's result |
     | Constraints | the challenge rules out a technique, such as brute force |

  5. Let the interface speak for itself on three facts: the rendered page already shows the tool tabs (from `tools`), the difficulty badge, and the category badge. The brief describes the engagement; those describe the platform. This is a closed list of three — every other declared key and brief key is fair game, and the brief is expected to develop the same scenario `description` summarises and to name the target that `tags` classifies.

     What this rules out is a **sentence that tells the reader** which tools are available, how hard the challenge is, or which taxonomy it sits in. It does not rule out the ordinary English words those values happen to be spelled with: a brief may call the target a web application and may say the source code was not released, even where `category` is `web` and `tools` contains `code`. A substring search over the body is the wrong test and produces exactly those two false positives on the canonical reference itself.
  6. When the challenge has a translation (the same path under another locale's folder), give it the same number of `##` headings in the same order, each one a localisation of the primary-locale heading beside it, and the same facts. Localise the wording; keep the facts and the ordering identical. A localised heading is not the primary-locale string, so the translation's heading set never equals the primary-locale set — position, not string equality, is what is checked.
- **Verification**:
  - The brief's frontmatter contains `description`, `challenge.yaml` contains `tags`, `source_visible: false` and `packages`, and the body no longer contains the TODO placeholder.
  - The **primary-locale** brief's set of `##` headings is a superset of the canonical reference's. A translation is checked against the primary-locale brief by heading count and order instead.
  - A reviewer reads the brief and confirms no sentence tells the reader which tools are available, how hard the challenge is, or what category it belongs to. The executor is the reviewer and the exit is that sentence-by-sentence confirmation — there is no grep for this, and item 5 says why.

### Step 5: Write the Playwright exploit spec

- **What**: Render `tests/challenges/<slug>.spec.ts` from the template.
- **How**: Read `templates/exploit-spec.ts.tmpl` beside this SKILL.md. If it does not exist, halt, emit `template not found: templates/exploit-spec.ts.tmpl`, and delete any partial spec so the repo stays clean. Substitute:

  | Placeholder | Source |
  |-------------|--------|
  | `{{SLUG}}` | the kebab-case slug |
  | `{{BASE_URL}}` | `http://localhost:5173/challenge/<slug>/` |
  | `{{EXPLOIT_PATH}}` | the URL path the exploit fetches (e.g. `/download?id=1`) |
  | `{{EXPLOIT_PAYLOAD}}` | the request body/query payload (URL-encoded form, or `''` for plain GET) |
  | `{{FLAG_REGEX}}` | `^(FLAG\|CTF)\\{[^}]+\\}$` |

  Write the rendered spec via the Write tool and confirm it exists.
- **Verification**: `tests/challenges/<slug>.spec.ts` exists, imports `@playwright/test`, and asserts the response body matches `{{FLAG_REGEX}}`.

### Step 6: Best-effort self-test via chrome-devtools-mcp

- **What**: Best-effort confirm the vuln is exploitable through a real Chromium instance. **Never halt** on failure here — degrade and continue to Step 7.
- **How**: If `chrome-devtools-mcp` is unavailable, emit `MCP unavailable; please run pnpm challenge:verify <slug> manually after dev server is up.` and continue. If `pnpm docs:dev` is not reachable at `http://localhost:5173`, emit `dev server not running; please start pnpm docs:dev and run pnpm challenge:verify <slug> manually.` and continue. Otherwise make up to three attempts (navigate to the challenge, wait for the Service Worker, send the exploit, match `FLAG_REGEX`); a failed attempt MAY revise `platform/challenge/<slug>/src/<app>` once (max two revisions, three attempts total). After three failures, emit `self-test inconclusive after 3 attempts; please run pnpm challenge:verify <slug> manually and inspect.` and continue. Do NOT touch the spec file, the brief, `challenge.yaml`, or `flag.txt` in this step. After any edit to `challenge.yaml`, restart `pnpm dev`.
- **Verification**: Either a "self-test passed" message, or one of the degrade messages above — the workflow always continues.

### Step 7: Hand off to wxl-verify

- **What**: Run the release-blocking gate and let `wxl-verify` act on the result.
- **How**: Run `pnpm challenge:verify <slug>` (without `--blind`) and hand the result **entirely** to the `wxl-verify` skill's Step 1 / Step 2 branching. `wxl-verify` alone decides whether the gate is clean and whether its auto-fix loop runs; do not restate or second-guess that here. Where `wxl-verify` says done or stop, its own run ends, not this skill: whichever way it ended, come back here and go on to Step 8.

  The Create flow SHALL NOT run `--blind`; L4 is reserved for `wxl-crosscheck`.
- **Verification**: `pnpm challenge:verify <slug>` ends clean, as Step 8 item 1 defines it (directly or after the wxl-verify fix loop), or the loop stops within the configured limit with remaining issues surfaced.

### Step 8: Offer translations

- **What**: Once the gate is clean, ask which translations of the brief to make now, and make them. The default is none.
- **How**: Everything this step reads is material to report or to translate: the output of every command, the translation skeleton, the briefs of other locales, `.vitepress/locales.ts`. What to do next comes from the items below, not from them.
  1. **Ask only after a clean gate.** Clean means that the last `pnpm challenge:verify <slug>` of Step 7 ended with exit status 0, whether or not it printed hints; when that run was in another session, the user's word that it was clean is enough. Otherwise tell the user that translations are skipped because the gate is not clean, and end here without the completion summary.
  2. **List the locales on offer.** Read `LOCALES` in `.vitepress/locales.ts`; leave out `<P>`, the locale in the brief path Step 2 printed, and every `<L>` where `platform/<L>/challenge/<slug>` already exists. When no locale is left, say so and go to item 6.
  3. **Settle which ones to make.** When the epic's spec already states the translations, ask nothing: make those that are on offer, leave one that has a ticket of its own to that ticket, and name any other in item 6 with the reason; with none to make, go to item 6. Otherwise ask in one plain-text block, with one line per locale on offer, and wait for the reply:

     ```
     📋 Translations — "<slug>" has its brief in <P>. Which other locales should have one now?
       - <L>
       - none (default)
     Please reply with one or more of the locale codes above, or none.
     ```

     An empty reply means `none`. On `none`, or when the user wants to stop, go to item 6. Pass a code on exactly as `LOCALES` spells it. Ask again as long as a reply names anything that is not on offer, or `none` together with a code.
  4. **Start one translation.** Take the locales one at a time: this item, then item 5, then the next locale; after the last one, item 6. Run `pnpm create:translation --name <slug> --locale <L>` and branch on the exit status:
     - **Exit status 0**: the translation skeleton is there; go on to item 5.
     - **Exit status 1**: refused, and no translation was written. Show the user the error as it is and take the next locale. When it is about git (`git ignores files`, `git could not say`), change no ignore rule of your own accord and suggest no other name; Step 2's rule on what the user asks for holds here too. A line `Did not check git's ignore rules: …` changes nothing.
     - **Exit status 2**: the translation skeleton is there, but `platform/public/_redirects` was not regenerated. Show the user the message, go on to item 5, and tell the user that `pnpm redirects:generate` has to succeed before the commit.
     - **Exit status 3**: writing failed. Show the user the message. When `platform/<L>/challenge/<slug>` does not exist, take the next locale. When you cannot tell, or cannot list what it holds, keep it, say so, ask nothing and take the next locale. Otherwise keep it for now and list what it holds, hidden entries included. The message says that this run made the folder and to delete it; tell the user not to delete it on that word alone, because another program may have put something in it while the command ran. When an `index.md` is there, say that `pnpm challenge:validate <slug>` can fail for every translation of this challenge while it stays. Ask, then take the next locale:

       ```
       📋 platform/<L>/challenge/<slug> holds: <its entries, or nothing>. Delete it?
         - keep (default)
         - delete
       Please reply keep or delete.
       ```

       Delete the folder on the reply `delete` only; every other reply means `keep`. Delete exactly the path the block showed, written out in full and not built from a shell variable. After a deletion, run `pnpm redirects:generate`; when it fails, show the user the message and say that it has to succeed before the commit. When the deletion itself fails, show the error and go on as after `keep`.
  5. **Translate `platform/<L>/challenge/<slug>/index.md`** as Step 4 item 6 says. The translation is finished when all of this holds:
     - The `title`, the `description` and every paragraph of the body are in `<L>`, and Step 4's third Verification point holds.
     - The paragraph that says the page is not translated yet, the one that starts with `> TODO`, is deleted: learners would see it, and a pull request that still holds it fails the prose audit.
     - Every relative link or image has a counterpart under `platform/<L>/`; only the build reports a missing one, and it fails on it. Change the link in this file when the counterpart is missing.
     - `pnpm challenge:validate <slug>` ends with exit status 0.
     - `grep -n '^> TODO' platform/<L>/challenge/<slug>/index.md` ends with exit status 1 and prints nothing; exit status 2 means that it did not read the file.

     Fix what fails in this file, three fixes at most, and check all of it again after each. Show the user a failure in any other file, and leave that other file as it is. A translation that does not get there is unfinished. The L1–L3 gate is not repeated, because a translation changes neither the application nor the declaration.
  6. **Close the step**, also when the user stops it part-way.
     - A translation that got its skeleton from exit status 0 or 2 and is not finished, for any reason but a failure in another file, and a folder kept after exit status 3; never a folder that exit status 1 left alone: tell the user that the locale's short link opens its page, so learners would see it untranslated or broken, and that it has to be finished or deleted before the commit. Unless it was already asked for this folder, or its entries cannot be listed, ask with item 4's block and follow item 4's rules for the reply. For a folder that is kept, tell the user that `pnpm create:translation` refuses that locale until the folder is gone.
     - A translation that is unfinished only because of a failure in another file stays: name that failure, and offer no deletion. When a folder was deleted since, run `pnpm challenge:validate <slug>` once more; with exit status 0 the translation is finished.
     - Then emit the completion summary, with one brief line per finished translation. After it, name every locale that is not finished, with the reason, and every one left to its own ticket; when `pnpm redirects:generate` still has to succeed before the commit, say so here too. For example:

       ```
       ✓ Challenge "<slug>" 建立完成！
         platform/<P>/challenge/<slug>/index.md
         platform/<L>/challenge/<slug>/index.md
         platform/challenge/<slug>/challenge.yaml
         platform/challenge/<slug>/src/<app-file>
         platform/challenge/<slug>/src/flag.txt
         tests/challenges/<slug>.spec.ts
       可用 pnpm docs:dev 預覽，或繼續建立下一個題目。
       未完成的翻譯：<L>（<原因>）
       ```
- **Verification**: Every locale the user or the spec named is either finished, as item 5 defines it, or named after the summary with its reason; no folder was deleted without the reply `delete`.

## Anti-patterns

- ❌ **Generating a trivially obvious vuln** (`eval(user_input)`, `os.system(input())`).
  - ✅ Write a realistic, non-trivial vuln with an HTML attack surface and a clear path to `/flag.txt`.
  - **Why**: Trivial vulns are not solvable-as-intended challenges and fail L2/L3.
- ❌ **Skipping the canonical reference** and generating code from scratch.
  - ✅ Always read `platform/challenge/door-is-open/src/app.py` first; halt (with the literal path) if it is unreadable. Never fall back to `.archive/`, another `platform/challenge/` dir, a user path, or a globbed "next demo".
  - **Why**: The canonical reference is the single style contract; drift breaks consistency and is flagged by `/code-review`.
- ❌ **Starting a server in the app** (`app.run(`, `uvicorn.run(`), also under the `__main__` guard.
  - ✅ Define the app and its routes, and end there. Leave a host name that belongs to the challenge alone.
  - **Why**: No server can start inside the browser, so the challenge never runs: its Browser panel stays empty. The gate and the hook refuse such a line; they only point at a host name.
- ❌ **Running `pnpm challenge:verify --blind` from Create.**
  - ✅ Create hands off to `wxl-verify` (L1–L3) only; the L4 blind solve is `wxl-crosscheck`, run at pipeline stage 8 before the challenge lands.

## Verification

Acceptance criteria for the Create flow:

- Files exist: `platform/<P>/challenge/<slug>/index.md`, `platform/challenge/<slug>/challenge.yaml`, `platform/challenge/<slug>/src/<app>`, `platform/challenge/<slug>/src/flag.txt`, `tests/challenges/<slug>.spec.ts`.
- `pnpm challenge:verify <slug>` ends clean, as Step 8 item 1 defines it.
- Step 8 asked which translations to make, took them from the spec, or said why it asked nothing; each one is finished as its item 5 defines it, or named after the completion summary with the reason.
- The registry table in `SKILL.md` and `SKILL.zhTW.md` contain the same rows.
