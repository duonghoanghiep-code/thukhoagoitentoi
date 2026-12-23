"""Chuyển file Word ngân hàng đề BAS Part 1 thành src/content/bas/part1.json.

    python3 scripts/build-bas-part1.py "BAS_Question_Bank_Part_1.docx"

Cần pandoc.
"""
import json
import re
import subprocess
import sys
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "src/content/bas/part1.json"

# Cách viết khác mà phần giải thích của đáp án cũng chấp nhận.
EXTRA = {
    "2-196": ["Act of Union"],
    "2-215": ["July 4th", "4th July", "4th of July", "Fourth of July"],
    "2-226": ["undivided"],
}


def clean(s: str) -> str:
    s = s.replace("\u00a0", " ")
    s = re.sub(r"(?:\\_|_){3,}", "____", s)
    s = re.sub(r"\\(.)", r"\1", s)
    return re.sub(r" {2,}", " ", s).strip()


def split_ref(s: str):
    m = re.search(r"\s*\(((?:W|CB) [\d, ]+(?:; (?:W|CB) [\d, ]+)*)\)$", s)
    return (s[: m.start()].strip(), m[1]) if m else (s, "")


def main(path: str) -> None:
    md = subprocess.run(
        ["pandoc", path, "-t", "markdown-smart", "--wrap=none"],
        check=True, capture_output=True, text=True,
    ).stdout
    chapters, items = [], {}
    ch = sec = cur = None
    key = False
    for raw in md.split("\n"):
        line = clean(raw)
        if not line:
            continue
        if m := re.match(r"# Chapter (\d+)\. (.+)", line):
            ch, key, cur = int(m[1]), False, None
            chapters.append({"n": ch, "title": m[2]})
        elif ch is None:
            continue
        elif line.startswith("## Answer key"):
            key = True
        elif m := re.match(r"##+ Section (\d)", line):
            sec = int(m[1])
        elif m := re.match(r"(\d+)\. (.+)", line):
            cid, text = f"{ch}-{m[1]}", m[2]
            if not key:
                assert cid not in items, cid
                cur = items[cid] = {"id": cid, "ch": ch, "s": sec, "q": text}
                if sec == 1:
                    cur["o"] = []
                continue
            cur = items[cid]
            assert cur["s"] == sec and "a" not in cur, cid
            body, ref = split_ref(text)
            if sec == 4:
                cur["a"] = body
            else:
                b = re.match(r"\*\*(.+?)\*\*\.?\s*(.*)$", body)
                ans, note = b[1].rstrip("."), b[2]
                if sec == 1:
                    cur["a"] = "ABCD".index(ans)
                elif sec == 2:
                    cur["a"] = {"TRUE": True, "FALSE": False}[ans]
                else:
                    cur["a"] = ans.split(" / ")
                    if cid in EXTRA:
                        cur["alt"] = EXTRA[cid]
                if note:
                    cur["x"] = note
            if ref:
                cur["ref"] = ref
        elif not key and sec == 1 and (m := re.match(r"([A-D])\. (.+)", line)):
            assert "ABCD".index(m[1]) == len(cur["o"]), cur["id"]
            cur["o"].append(m[2])
        elif key and sec == 4 and line.startswith("*Note.*"):
            body, ref = split_ref(line[len("*Note.*"):].strip())
            cur["x"] = body
            if ref:
                cur["ref"] = ref
        else:
            raise SystemExit(f"Dòng lạ: {line[:120]}")

    qs = list(items.values())
    for q in qs:
        assert "a" in q, q["id"]
        assert q["s"] != 1 or len(q["o"]) == 4, q["id"]
        assert q["s"] != 3 or q["q"].count("____") == 1, q["id"]
    OUT.write_text(json.dumps({"chapters": chapters, "questions": qs}, ensure_ascii=False, indent=0) + "\n")
    print(len(qs), "câu")


main(sys.argv[1])
