#!/usr/bin/env python3
"""Mutations of draft-T-0089.patch, each in a temporary folder: which text check sees it.

From the repository root: python3 mutations-T-0089.py. Changes nothing in the checkout. The first
tree is written as `claude/`, not `.claude/`; both start as the draft.
"""
import importlib.util
import os
import subprocess
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("checks", HERE / "checks-T-0089.py")
checks = importlib.util.module_from_spec(spec)
spec.loader.exec_module(checks)
checks.TREES = ("claude", ".agents")

EN, ZH, REF = "SKILL.md", "SKILL.zhTW.md", "reference/agent-tools.md"
OPT, OPT8 = "  - <option-A>", "       - <L>"
MUTATIONS = [
    ("numbered option in Step 8, `1) none`", EN, "       - none (default)", "       1) none"),
    ("numbered locale in Step 8, `1. <L>`", EN, OPT8, "       1. <L>"),
    ("numbered `en` in Step 8", ZH, OPT8, "       2、en"),
    ("bracketed number, `[1] <L>`", EN, OPT8, "       [1] <L>"),
    ("numbered `cancel` in inline code", EN, "`backend` and `difficulty` take", "(`2. cancel`) `backend` and `difficulty` take"),
    ("dotted menu in Step 1", EN, OPT, "  1. <option-A>"),
    ("full-width numbered menu", ZH, OPT, "  ７）<option-A>"),
    ("confirmed with `1`", EN, "user replied `confirm`", "user confirmed with `1`"),
    ("reply 1", EN, "Please reply keep or delete.", "Please reply 1 or 2."),
    ("回答 `2`", ZH, "回 `change` 就", "回答 `2` 就"),
    ("exit 1", ZH, "exit status 1 **或**", "exit 1 **或**"),
    ("exits with 0", EN, "ended with exit status 0 and its", "exits with 0 and its"),
    ("returns 1", EN, "ends with exit status 1 and prints", "returns 1 and prints"),
    ("bare status 0", EN, "ended with exit status 0 and its", "ended with status 0 and its"),
    ("結束碼 0 beside exit status 1", ZH, "exit status 0 但", "結束碼 0 但"),
    ("the `grep` is gone", EN, "`grep -n '^> TODO' platform/<L>/challenge/<slug>/index.md`", "a look"),
    ("status 3 missing in one language", ZH, "**exit status 3**：寫", "**其他**：寫"),
    ("status 1 relabelled 3", EN, "**Exit status 1**: refused", "**Exit status 3**: refused"),
    ("MEANING no `delete` answer", EN, "on the reply `delete` only", "on a yes only"),
    ("`none` translated", ZH, "空白的回覆等於 `none`。回 `none`", "空白的回覆等於 `無`。回 `無`"),
    ("no edge to Step 8", ZH, "handoff -> translate", "handoff -> done"),
    ("a word of Step 4", EN, "Localise the wording;", "Localize the wording;"),
    ("the description", EN, "and handing off to wxl-verify.", "and translating."),
    ("the summary in Step 7 too", EN, "  The Create flow SHALL NOT", "  ✓ 建立完成！\n\n  The Create flow SHALL NOT"),
    ("Overview without translations", EN, " and, after a clean gate, offers translations", ""),
    ("a reference file in one tree", REF, "authoritative", "official"),
    ("CONTROL a skill step that starts with 確認", ZH, "  2. **事實自己查", "  2. 確認 **事實自己查"),
    ("MEANING delete on any reply", EN, "on the reply `delete` only; every other reply means `keep`", "unless the reply is `keep`; `delete` is the default"),
    ("MEANING ask although the gate is not clean", EN, "Otherwise tell the user that translations are skipped because", "Ask even when"),
    ("MEANING no way to the next locale", EN, "this item, then item 5, then the next locale; after the last one, item 6", "this item, then item 5, then item 6"),
    ("MEANING no word on a leftover skeleton", EN, "and that it has to be finished or deleted before the commit", "and nothing else"),
]


def codes(target, old, new):
    with tempfile.TemporaryDirectory() as tmp:
        for name in (EN, ZH, REF):
            for tree in checks.TREES:
                p = Path(tmp, tree, "skills/wxl-create", name)
                p.parent.mkdir(parents=True, exist_ok=True)
                text = DRAFT[name]
                # Only a file outside the four is changed in one tree alone.
                if name == target and (name != REF or tree == ".agents"):
                    assert old in text, (target, old)
                    text = text.replace(old, new, 1)
                p.write_text(text, encoding="utf-8")
        os.chdir(tmp)
        try:
            found = {line.split()[1] for line in checks.check("")}
        finally:
            os.chdir(ROOT)
    return sorted(found, key=lambda c: int(c[1:]))


def draft():
    with tempfile.TemporaryDirectory() as tmp:
        for name in (EN, ZH, REF):
            p = Path(tmp, ".agents/skills/wxl-create", name)
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_bytes(checks.git("show", f"{checks.BASE}:.agents/skills/wxl-create/{name}"))
        env = {k: v for k, v in os.environ.items() if not k.startswith("GIT_")}
        subprocess.run(["git", "apply", str(HERE / "draft-T-0089.patch")], cwd=tmp, check=True, env=env)
        return {name: Path(tmp, ".agents/skills/wxl-create", name).read_text(encoding="utf-8") for name in (EN, ZH, REF)}


ROOT = os.getcwd()
os.environ["GIT_DIR"] = checks.git("rev-parse", "--absolute-git-dir").decode().strip()
DRAFT = draft()
print("M0 the draft itself:", " ".join(codes("", "", "")) or "none")
for n, (what, *change) in enumerate(MUTATIONS, 1):
    print(f"M{n} {what}:", " ".join(codes(*change)) or "none")
