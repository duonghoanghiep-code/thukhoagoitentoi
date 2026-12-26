"""Chuyển ELT1_Question_Bank_Part_1.md thành src/content/elt1/part1.json.

    python3 scripts/build-elt1-part1.py ELT1_Question_Bank_Part_1.md

Dạng câu (s): 1 trắc nghiệm, 2 đúng sai, 3 điền từ, 5 nối và phân loại, 6 trả lời bằng cụm từ.
"""
import itertools
import json
import re
import sys
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "src/content/elt1/part1.json"
TITLES = [
    "The Conceptual Framework", "Multiple Intelligences", "Total Physical Response",
    "Competency-Based Language Teaching", "Communicative Language Teaching", "CBI and CLIL",
    "Task-Based Language Teaching", "Comparing the Approaches",
]
# Chương 1 chỉ giữ khung của Richards và Rodgers: bỏ Anthony, Mackey, các nhà ngôn ngữ học thời đầu và câu so sánh với họ.
OUTSIDE = {
    f"1-{n}"
    for r in ((1, 15), (65, 85), (87, 87), (89, 89), (193, 201), (290, 293), (295, 295), (328, 339), (390, 394))
    for n in range(r[0], r[1] + 1)
}
problems = []


def clean(s):
    s = re.sub(r"\s+", " ", s).strip()
    s = re.sub(r"\\_(?:\\_)+", "____", s)
    s = re.sub(r"\\(.)", r"\1", s)
    s = s.replace("---", " – ").replace("--", "–").replace("...", "…")
    s = re.sub(r'(^|[\s(\[*/–])"', r"\1“", s).replace('"', "”")
    s = re.sub(r"(^|[\s(\[*/“–])'", r"\1‘", s).replace("'", "’")
    return s


def items(text):
    """[(số câu, nội dung)] trong một phần."""
    parts = re.split(r"^(\d+)\\\. ", text, flags=re.M)
    return [(int(n), b) for n, b in zip(parts[1::2], parts[2::2])]


def options(text, letters="ABCDEFGHIJKL"):
    """Tách 'A. … B. …' theo đúng thứ tự chữ cái. Trả về phần đứng trước và các phương án."""
    text = " " + re.sub(r"\s+", " ", text).strip()
    cuts, at = [], 0
    for c in letters:
        i = text.find(f" {c}. ", at)
        if i < 0:
            break
        cuts.append(i)
        at = i + 3
    ends = cuts[1:] + [len(text)]
    return clean(text[: cuts[0]]), [clean(text[a + 4 : b]) for a, b in zip(cuts, ends)]


def key(text):
    """{số câu: (đáp án, giải thích, trang)}"""
    out = {}
    for n, b in items(text):
        b = re.sub(r"\s+", " ", b).strip()
        m = re.match(r"\*\*(.+?)\*\*\s*(.*?)\s*\(([^()]*(?:Coursebook|WEAPON)[^()]*)\)\s*(.*)$", b)
        if not m:
            m = re.match(r"\*\*(.+?)\*\*\s*(.*?)()()$", b)
            problems.append(f"không có trang: {n} {b[:80]}")
        ans, x, ref, tail = m.groups()
        ref = clean(ref).replace("Coursebook tr. ", "CB ").replace("WEAPON tr. ", "W ")
        if re.search(r"tr\.", ref):
            problems.append(f"trang lạ: {n} {ref}")
        out[n] = (re.sub(r"\.$", "", ans.strip()), clean(f"{x} {tail}"), ref)
    return out


def variants(answer):
    """'(a) novel command(s)' được viết có hoặc không có phần trong ngoặc."""
    bits = re.split(r"(\([^)]*\))", answer)
    choices = [[b[1:-1], ""] if b.startswith("(") else [b] for b in bits if b]
    return {re.sub(r"\s+", " ", "".join(c)).strip() for c in itertools.product(*choices)}


def written(answer):
    a = [clean(x) for x in answer.split(" / ")]
    alt = sorted(set().union(*(variants(x) for x in a if "(" in x)) - set(a)) if "(" in answer else []
    return a, alt


md = Path(sys.argv[1]).read_text()
questions = []
for ch, block in enumerate(re.split(r"^# Chapter \d+\..*$", md, flags=re.M)[1:], 1):
    body, keys = block.split("## Answer Key")
    ex = re.split(r"^## Exercise \d\..*$", body, flags=re.M)[1:]
    answers = [key(k) for k in re.split(r"^### Exercise \d.*$", keys, flags=re.M)[1:]]

    def push(e, n, s, **data):
        ans, x, ref = answers[e].pop(n)
        q = {"id": f"{ch}-{n}", "ch": ch, "s": s, **data}
        if s == 2:
            q["a"] = {"T": True, "F": False}[ans]
        elif s in (1, 5):
            letter, _, text = ans.partition(". ")
            q["a"] = ord(letter) - 65
            if clean(text) != q["o"][q["a"]].rstrip("."):
                problems.append(f"lệch đáp án {q['id']}: {text!r} / {q['o'][q['a']]!r}")
        else:
            q["a"], alt = written(ans)
            if alt:
                q["alt"] = alt
        q.update({k: v for k, v in (("x", x), ("ref", ref)) if v})
        questions.append(q)

    for n, b in items(ex[0]):
        push(0, n, 2, q=clean(b))
    for n, b in items(ex[1]):
        q, o = options(b, "ABCD")
        if len(o) != 4:
            problems.append(f"{ch}-{n}: {len(o)} phương án")
        push(1, n, 1, q=q, o=o)
    for part in re.split(r"^### Set.*$", ex[2], flags=re.M)[1:]:
        lead, *_ = re.split(r"^\d+\\\. ", part, flags=re.M)
        prompt, o = options(lead)
        rows = items(part)
        # mỗi dòng là một câu riêng nên bỏ lời dặn về số lần dùng và chữ cái đã có ở phương án
        prompt = re.sub(r" (?:You can use [^.]*\.|Use each [^.]*\.|There are more [^.]*\.)", "", prompt)
        prompt = re.sub(r" \([A-F]\)", "", prompt)
        extra = {}
        if "correct order" in prompt:
            prompt = re.sub(r" from the first to the last", "", prompt)
            extra["c"] = [clean(b) for _, b in rows]
        for n, b in rows:
            push(2, n, 5, i=prompt, q=clean(b), o=o, **extra)
    for n, b in items(ex[3]):
        push(3, n, 6, q=f"{clean(b)} ____")
    sentences, passages = re.split(r"^### B\..*$", ex[4], flags=re.M)
    for n, b in items(sentences):
        push(4, n, 3, q=clean(b))
    title = None
    for para in re.split(r"\n\s*\n", passages.strip()):
        text = clean(para)
        found = [int(x) for x in re.findall(r"\((\d+)\) ____", text)]
        if not found:
            title = text
            continue
        for n in found:
            q = re.sub(r"\((\d+)\) ____", lambda m: "____" if int(m[1]) == n else "___", text)
            push(4, n, 3, i=title, q=q, p=1)
    for left in answers:
        if left:
            problems.append(f"chương {ch}: đáp án thừa {list(left)}")

for q in questions:
    if q["s"] in (3, 6) and q["q"].count("____") != 1:
        problems.append(f"{q['id']}: {q['q'].count('____')} chỗ trống")
    if q["s"] == 3 and any(min(len(v.split()) for v in variants(a)) > 3 for a in q["a"]):
        problems.append(f"{q['id']} quá 3 từ: {q['a']}")
    if "\\" in json.dumps(q, ensure_ascii=False).replace('\\"', ""):
        problems.append(f"{q['id']}: còn dấu \\")

for q in questions:
    if q["id"] == "1-16":
        q["x"] = "Method bao trùm cả ba tầng; tầng giữa là Design."

OUT.write_text(
    json.dumps(
        {"chapters": [{"n": i, "title": t} for i, t in enumerate(TITLES, 1)], "questions": [q for q in questions if q["id"] not in OUTSIDE], "retired": [q for q in questions if q["id"] in OUTSIDE]},
        ensure_ascii=False,
        separators=(",", ":"),
    )
)
print(len(questions), "câu;", OUT.stat().st_size // 1024, "KB")
print("\n".join(problems))
