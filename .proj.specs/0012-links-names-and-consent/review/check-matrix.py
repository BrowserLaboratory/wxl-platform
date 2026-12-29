#!/usr/bin/env python3
"""Check spec 0012's bookkeeping: rows, claims, acceptance criteria, the translation's hash.

Run from anywhere: python3 .proj.specs/0012-links-names-and-consent/review/check-matrix.py
"""
import hashlib
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path

SPEC = Path(__file__).resolve().parent.parent
TICKETS = SPEC.parent.parent / ".proj.tickets" / SPEC.name
ROW = r"(?:X-|[GNLPCEV])\d+"
faults = []


def expand(text):
    """'N1–N4, X-1' -> N1 N2 N3 N4 X-1"""
    out = []
    for first, last in re.findall(rf"({ROW})(?:–({ROW}))?", text):
        area, low = re.match(r"(\D+)(\d+)", first).groups()
        high = re.match(r"(\D+)(\d+)", last).group(2) if last else low
        out += [f"{area}{n}" for n in range(int(low), int(high) + 1)]
    return out


def same(what, left, right):
    if set(left) != set(right):
        faults.append(f"{what}: only left {sorted(set(left) - set(right))}, only right {sorted(set(right) - set(left))}")


matrix = (SPEC / "traceability.md").read_text().split("\n## Matrix\n")[1].split("\n## Stage 8\n")[0]
rows, row_acs = [], defaultdict(set)
for line in matrix.splitlines():
    if m := re.match(rf"\| ({ROW}) \|", line):
        rows.append(m[1])
        acs = re.findall(r"AC-\d+", line.rsplit("|", 2)[1])
        if not acs:
            faults.append(f"{m[1]}: no acceptance criterion")
        for ac in acs:
            row_acs[ac].add(m[1])
faults += [f"{r}: {n} rows with this id" for r, n in Counter(rows).items() if n > 1]

# The criteria of the spec cite the rows that carry them.
spec = (SPEC / "spec.en.md").read_text()
criteria = dict(re.findall(r"^- \*\*(AC-\d+)\*\* (.*)$", spec, re.M))
same("criteria, spec and matrix", criteria, row_acs)
for ac, text in criteria.items():
    same(f"{ac}, spec and matrix", expand(text.replace("L1 and the hook", "").replace(" to X-", "–X-")), row_acs[ac])

# Every row is claimed by exactly one ticket, and tickets.md says the same.
table = (SPEC / "tickets.md").read_text()
overview = {t: expand(cells) for t, cells in re.findall(r"^\| (T-\d{4}) \|.*\| ([^|]*) \|$", table.split("## Order")[0], re.M)}
claims = Counter()
for path in sorted(TICKETS.glob("T-*.md")):
    ticket, text = path.name[:6], path.read_text()
    claimed = expand(re.search(r"Rows: (.*)", text)[1])
    claims.update(claimed)
    same(f"{ticket}, ticket and tickets.md", claimed, overview[ticket])
    listed = defaultdict(set)
    for ac, cited in re.findall(r"^- \[.\] (AC-\d+): (.*?) as ", text, re.M):
        listed[ac] |= set(expand(cited))
    for ac in row_acs:
        same(f"{ticket} {ac}, ticket and matrix", listed[ac], row_acs[ac] & set(claimed))
    blocked = re.findall(r"T-\d{4}", re.search(r"^blocked_by: (.*)$", text, re.M)[1])
    cells = re.search(rf"^\| {ticket} \|(.*)\|$", table, re.M)[1].split("|")
    same(f"{ticket}, blocked_by and tickets.md", blocked, re.findall(r"T-\d{4}", cells[2]))
same("claims and matrix", claims, rows)
faults += [f"{r}: claimed {n} times" for r, n in claims.items() if n != 1]

data = (SPEC / "spec.en.md").read_bytes()
blob = hashlib.sha1(b"blob %d\0" % len(data) + data).hexdigest()
if f"synced_from_sha: {blob}" not in (SPEC / "spec.zh-TW.md").read_text():
    faults.append(f"spec.zh-TW.md: synced_from_sha is not {blob}")

print(f"{len(rows)} rows, {len(criteria)} acceptance criteria, {len(overview)} tickets")
print("\n".join(faults) if faults else "PASS")
sys.exit(bool(faults))
