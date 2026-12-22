"""Rebuild hub/data/docs.js and hub/data/plan.js from the repo's docs.

Run from anywhere:  python hub/build_data.py

The repo is the source of truth; the hub only shows a copy. Docs keep the
group and title they already have in docs.js (to add a doc, add it to
DOC_LIST below). The plan and the decisions are read from
docs/plan/BUILD_PLAN.md and docs/product/decisions.md.
"""

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "hub" / "data"


def read(path: str) -> str:
    # newline="" would keep CRLF; normalise so the page and diffs stay stable.
    return (ROOT / path).read_text(encoding="utf-8").replace("\r\n", "\n")


def write_js(name: str, assignments: dict) -> None:
    out = "".join(
        f"window.{var}={json.dumps(val, ensure_ascii=False)};\n"
        for var, val in assignments.items()
    )
    (DATA / name).write_text(out, encoding="utf-8", newline="\n")


def build_docs() -> int:
    # Keep each doc's group and title from the current file, so the nav
    # doesn't change when only the content did.
    current = (DATA / "docs.js").read_text(encoding="utf-8")
    docs = json.loads(current[len("window.DOCS="):].strip().rstrip(";"))
    for d in docs:
        d["md"] = read(d["path"])
    write_js("docs.js", {"DOCS": docs})
    return len(docs)


def strip_md(text: str) -> str:
    return text.replace("**", "").replace("`", "").replace("*", "").strip()


def build_plan() -> int:
    plan = []
    for line in read("docs/plan/BUILD_PLAN.md").splitlines():
        m = re.match(r"\|\s*([0-9A-Za-z]+)\s*\|\s*\[([^\]]+)\]\([^)]*\)([^|]*)\|\s*([^|]*)\|\s*([^|]*)\|", line)
        if not m or m.group(1) in ("#",):
            continue
        plan.append(
            {
                "id": m.group(1),
                "name": m.group(2).strip(),
                "note": m.group(3).strip(),
                "deps": m.group(4).strip(),
                "status": m.group(5).strip(),
            }
        )
    return plan


def build_decisions() -> list:
    decs = []
    section = ""
    in_id_table = False
    for line in read("docs/product/decisions.md").splitlines():
        h = re.match(r"###\s+(.*)", line)
        if h:
            # "Research decisions (Dec 22, ...)" -> "Research decisions"
            section = re.sub(r"\s*\(.*\)\s*$", "", h.group(1)).strip()
            in_id_table = False
            continue
        if line.startswith("## "):
            in_id_table = False
            continue
        if re.match(r"\|\s*ID\s*\|", line):
            in_id_table = True
            continue
        if not in_id_table or not line.startswith("|"):
            continue
        m = re.match(r"\|\s*([A-Z]\d+[a-z]?)\s*\|\s*(.*)\|\s*$", line)
        if not m:  # separator rows and the "Spike results" rows with spaces in the ID
            continue
        text = strip_md(m.group(2))
        # The title is the first sentence (the bold lead-in), the text is everything.
        title = re.split(r"(?<=[.)])\s", text, maxsplit=1)[0]
        decs.append({"id": m.group(1), "section": section, "title": title, "text": text})
    return decs


def main() -> None:
    n_docs = build_docs()
    plan = build_plan()
    decs = build_decisions()
    write_js("plan.js", {"PLAN": plan, "DECISIONS": decs})
    print(f"docs.js: {n_docs} docs; plan.js: {len(plan)} steps, {len(decs)} decisions")


if __name__ == "__main__":
    main()
