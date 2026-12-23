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

# Trang nguồn cho những câu mà file Word không ghi. Mỗi mục: số câu:trang trong BAS_WEAPON.
REFS = {
    2: """5:21 26:29 48:40 60:45 70:48 73:52 75:52 118:24 129:29 136:33 149:41 154:45 167:52 177:58
        185:64 192:20 193:20 194:22 195:23 199:25 200:26 201:27 202:27 204:29 205:29 206:29 207:30
        209:33 210:33 211:36 212:36 213:37 214:38 216:41 217:40 218:40 219:41 220:41 221:42
        222:44,46 223:44,46 224:45 225:45 227:48 228:48 229:29 230:48 231:49 232:49 233:51 234:52
        235:52 236:53 237:53 238:55 239:56 240:57 241:57 242:58 243:57 244:58 245:58 246:58 247:59
        248:59 249:61 250:62 251:63 252:63 253:66 254:67 255:67""",
    4: """36:94,95 143:86 144:86 145:86 146:86 148:88 149:86,87 150:86 151:86 153:87 155:89 156:90
        157:90 158:91 159:91 160:95 161:86 162:94 163:94 164:94 165:95 166:95 167:95 168:95 169:95
        170:91,96 171:98 172:98 173:98 174:99 175:99 176:99 177:99,100 178:100 179:100 180:100
        181:101 182:101 183:101 184:101 185:101 186:103 187:99,104 188:105 190:106 192:107 193:107
        194:107""",
    5: """26:116 97:111 102:113 112:133 131:124 137:127 146:130 156:111 157:111 158:111 159:111
        160:111 161:112 162:112 163:112,113 164:113 165:114 166:114 167:114,115 168:133 169:116
        171:117 172:117 173:118 174:118 175:119 176:122 177:119 178:119 179:122 180:122 181:122
        182:123 183:123 184:124 185:124 186:125,126 187:126 188:126 189:127 190:127 191:127 192:127
        193:127 194:127 195:128 196:129 197:130 198:130 199:130 200:123 201:132 202:133""",
    6: """90:138 94:139 109:144 116:146 140:135 141:136,137 142:136,137 143:137 144:137 145:137
        146:138 147:138 149:139 150:140 151:140 152:140 153:141 154:141 155:143 156:144 157:144
        158:144 159:144 160:144 161:145 162:156 163:145 164:146 165:146 167:148 168:148 170:148
        171:149 172:149 173:150 174:151 175:152 177:153 178:153 179:156 180:153,156 181:156""",
}
REF = {
    f"{ch}-{n}": "W " + pages.replace(",", ", ")
    for ch, rows in REFS.items()
    for n, pages in (row.split(":") for row in rows.split())
}
REF["6-175"] += "; CB 129"
REF["5-128"] = "CB 85"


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
        if q["id"] in REF:
            assert "ref" not in q, q["id"]
            q["ref"] = REF[q["id"]]
        assert q["s"] != 1 or len(q["o"]) == 4, q["id"]
        assert q["s"] != 3 or q["q"].count("____") == 1, q["id"]
    OUT.write_text(json.dumps({"chapters": chapters, "questions": qs}, ensure_ascii=False, indent=0) + "\n")
    print(len(qs), "câu")


main(sys.argv[1])
