#!/usr/bin/env python3
"""T-0089's text checks on the four wxl-create files; the ticket's plan table names each one.

From the repository root, as `python3 .proj.specs/0011-choosing-the-primary-locale/review/checks-T-0089.py`:
  [<commit>]          the tracked files in the working tree, or at that commit
  --messages <file>   A2 and A3 on an agent's messages (V6), plain text
One FAIL line per finding; exit status 0 when there is none, 1 otherwise. Wording only: what a
branch means is for the reader the plan names.
"""
import re
import subprocess
import sys
from pathlib import Path

# Where the ticket was cut. A9 compares with it, so a later change to those steps on main shows up there.
BASE = "2293b4c8f86c8cf979d9bc3692c0f34858af38d0"
TREES = (".claude", ".agents")
EN, ZH = "SKILL.md", "SKILL.zhTW.md"
# The mutation script turns this off: its files are in a temporary folder.
LIST_TRACKED = True
CODEX_ONLY = "agents/openai.yaml"
DIGIT = "[0-9０-９]"

# PAT1, as traceability.md gives it.
PAT1 = re.compile(r"(^ *|`|  )[0-9]\) ")
# A digit as the answer, in prose.
ANSWER = re.compile(
    rf"with (a|the) number|\b(on|with|reply|replies|answers?|type|enter|press)\b[ :]*(with )?`?{DIGIT}"
    rf"|(回|回覆|回答|輸入|按|選|選擇)[ ：]*`?{DIGIT}", re.I)
# A numbered option. Applied inside fenced blocks and inline code only: elsewhere a numbered line
# is one of the skill's own steps, which PAT1's note says are not menus.
OPTION = re.compile(rf"^\s*([-*] )?[(（\[]?{DIGIT}+ ?[.．、)）:：\]](?!{DIGIT})")
STATUS = re.compile(
    rf"\bexit[- ]?codes?\b|\bexit(s|ed|ing)?\s+(with\s+)?(code\s+)?`?{DIGIT}|\breturn(s|ed)?\s+`?{DIGIT}"
    rf"|(?<!exit )\bstatus(es)?\s+`?{DIGIT}|(結束碼|退出碼|離開碼|結束狀態)|(回傳|狀態)\s*`?{DIGIT}", re.I)
SUMMARY = "建立完成！"


def git(*args):
    return subprocess.run(["git", *args], capture_output=True, check=True).stdout


def menus(text):
    """(check, line number, line) for A2 and A3."""
    fenced = False
    for n, line in enumerate(text.splitlines(), 1):
        if line.lstrip().startswith("```"):
            fenced = not fenced
            continue
        if PAT1.search(line):
            yield "A2", n, line
        code = [line] if fenced else re.findall(r"`([^`]+)`", line)
        if ANSWER.search(line) or any(OPTION.match(c) for c in code):
            yield "A3", n, line


def section(text, n):
    m = re.search(rf"^### Step {n}[:：].*?(?=^##+ |\Z)", text, re.M | re.S)
    return m[0] if m else ""


def part(text, name):
    m = re.search(rf"^## {name}\n.*?(?=^## |\Z)", text, re.M | re.S)
    return m[0] if m else ""


def header(text):
    return (text.split("---\n", 2) + ["", ""])[1]


def check(ref):
    out = []

    def fail(name, where, what):
        out.append(f"FAIL {name} {where}: {what}")

    def folder(tree):
        root = f"{tree}/skills/wxl-create"
        if ref:
            names = git("ls-tree", "-r", "--name-only", ref, root + "/").decode().split("\n")[:-1]
            return {p[len(root) + 1:]: git("show", f"{ref}:{p}") for p in names}
        names = git("ls-files", "--", root + "/").decode().split("\n")[:-1] if LIST_TRACKED else [str(p) for p in Path(root).rglob("*") if p.is_file()]
        return {p[len(root) + 1:]: Path(p).read_bytes() for p in names if Path(p).is_file()}

    folders = {tree: folder(tree) for tree in TREES}
    old = {name: git("show", f"{BASE}:.claude/skills/wxl-create/{name}").decode() for name in (EN, ZH)}
    for tree in TREES:
        texts = {}
        for name in (EN, ZH):
            f = f"{tree}/{name}"
            if name not in folders[tree]:
                fail("A1", f, "no such file")
                continue
            text = texts[name] = folders[tree][name].decode()

            def has(label, where, tokens):
                for t in tokens:
                    if t.lower() not in where.lower():
                        fail(label, f, f"missing {t}")

            steps = re.findall(r"^### Step (\d+)", text, re.M)
            if steps != list("012345678"):
                fail("A1", f, f"steps are {' '.join(steps)}")
            for label, n, line in menus(text):
                fail(label, f"{f}:{n}", line.strip()[:110])
            for n, line in enumerate(text.splitlines(), 1):
                for m in STATUS.finditer(line):
                    fail("A4", f"{f}:{n}", m[0])
            has("A5", section(text, 1), ["`confirm`", "`change`", "the option's name or a custom value"])
            has("A6", section(text, 7), ["exit status 1", "exit status 0", "Step 8"])
            s8 = section(text, 8)
            has("A7", s8, [
                "pnpm create:translation --name <slug> --locale <L>", ".vitepress/locales.ts", "`none`", "`keep`", "`delete`",
                "platform/<L>/challenge/<slug>", "grep -n '^> TODO' platform/<L>/challenge/<slug>/index.md",
                "pnpm challenge:validate <slug>", "pnpm challenge:verify <slug>", "pnpm redirects:generate", "Step 4", "Step 7",
                "exit status 0", "exit status 1", "exit status 2", "exit status 3"])
            branches = re.findall(r"^ +- \*\*exit status (\d)\*\*", s8, re.M | re.I)
            if branches != list("0123"):
                fail("A7", f, f"Step 8 branches on {' '.join(branches) or 'nothing'}")
            has("A8", text, ["handoff -> translate"])
            has("A8", part(text, "Verification"), ["Step 8"])
            if header(text) != header(old[name]):
                fail("A9", f, "the frontmatter changed")
            for n in (0, 2, 3, 4, 5, 6):
                if section(text, n) != section(old[name], n):
                    fail("A9", f, f"Step {n} changed")
            counts = text.count(SUMMARY), s8.count(SUMMARY)
            if counts != (1, 1):
                fail("A12", f, f"completion summary: {counts[0]} in the file, {counts[1]} in Step 8")
            word = "translation" if name == EN else "翻譯"
            opening = text.split("## Overview\n")[0].split("---\n", 2)[2].split("**Input**")[0]
            for label, where in (("the opening", opening), ("Overview", part(text, "Overview"))):
                if word not in where:
                    fail("A13", f, f"{label} does not mention {word}")
        en, zh = (set(re.findall(r"`[^`\n]+`", section(texts.get(n, ""), 8))) for n in (EN, ZH))
        if not en or en != zh:
            fail("A10", tree, f"Step 8's literals differ or are absent: {sorted(en ^ zh)}")
    a, b = ({k: v for k, v in folders[t].items() if k != CODEX_ONLY} for t in TREES)
    for name in sorted(a.keys() | b.keys()):
        if a.get(name) != b.get(name):
            fail("A11", name, "differs between the trees")
    return out


def main(argv):
    if argv[:1] == ["--messages"] and len(argv) == 2:
        out = [f"FAIL {c} {argv[1]}:{n}: {line}" for c, n, line in menus(Path(argv[1]).read_text(encoding="utf-8"))]
    else:
        out = check(argv[0] if argv else "")
    print("\n".join(out), end="\n" if out else "")
    return 1 if out else 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
