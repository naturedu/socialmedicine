"""Offline lookup for the local social medicine atlas. Uses the standard library."""
import argparse
import json
from pathlib import Path
import re
import sys
import unicodedata

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "assets/data"
if not (DATA / "method-guide.json").is_file() and (ROOT / "socialmedicineskills.md").is_file():
    DATA = ROOT.parent / "data"


def read(path):
    return (ROOT / path).read_bytes().decode("utf-8-sig").replace("\r\r\n", "\n").replace("\r\n", "\n")


def norm(s):
    return "".join(c for c in unicodedata.normalize("NFKC", s).casefold() if c.isalnum())


def headings(paths):
    # Later manuals supersede older chapters with the same number.
    index = {}
    for path in paths:
        for line_no, line in enumerate(read(path).splitlines(), 1):
            m = re.match(r"^#{1,3} ([A-J]\d+) ", line)
            if m:
                index[m[1]] = f"{path}:{line_no}"
    return index


def load():
    chapters = headings(["methods-89.md", "references/clinical-methods.md",
                         "standardized-patient-skill.md", "implementation-science-skill.md"])
    refs = headings(["references/method-authorities.md"])
    methods = {m["id"]: m for m in json.loads(read(DATA / "methods.json"))}
    quick = {m["id"]: m for m in json.loads(read(DATA / "method-guide.json"))["quick"]}
    cards, examples, topics = {}, {}, {}
    for line in read("references/method-atlas.md").splitlines():
        title_match = re.match(r"^## ([A-J]) (.+?)（\d+ 条）$", line)
        if title_match:
            topics[norm(title_match[2])] = title_match[1]
        if not line.startswith("| "):
            continue
        cols = [c.strip() for c in line.strip("|").split("|")]
        k = cols[0]
        if re.fullmatch(r"[A-J]\d+", k):
            _, title, tags, hint = cols
            m = methods[k]
            extra = ""
            if m["source"].startswith("guides/"):
                guide = Path(m["source"]).stem + ".md"
                if not chapters[k].startswith(guide + ":") and (ROOT / guide).is_file():
                    extra = "  " + guide
            terms = [title, m["name"], *tags.split("、")]
            uses = list(dict.fromkeys([m["primary_analysis"], *m["analysis_tags"]]))
            cards[k] = (terms, hint, quick[k]["prepare"], "、".join(uses),
                        chapters[k] + extra + "  " + refs[k])
        elif len(cols) == 4 and re.fullmatch(r"[A-J]\d+、[A-J]\d+", cols[2]):
            examples[norm(cols[1])] = (cols[2].split("、"), cols[3])
        elif k.startswith("["):
            title, path = re.fullmatch(r"\[(.*?)\]\((.+?)\)", k).groups()
            local = (ROOT / "references" / path).resolve().relative_to(ROOT)
            cards[title] = ([title, *cols[1].split("、")], cols[2], "", "延伸阅读", local.as_posix())
    return cards, examples, topics


def match(query, cards, examples, topics):
    raw = unicodedata.normalize("NFKC", query).strip().upper()
    q = norm(query)
    if not q:
        return [], ""
    if q in topics:
        q = topics[q].lower()
    if q in examples:
        return examples[q]
    span = re.fullmatch(r"([A-J])(\d+)\s*[-–—~至]\s*\1?(\d+)", raw)
    if span:
        first, last = span[1] + span[2], span[1] + span[3]
        if first not in cards or last not in cards:
            return [], ""
        keys = list(cards)
        return keys[keys.index(first):keys.index(last)+1], ""
    ids = re.split(r"[\s,、/]+", raw)
    if all(re.fullmatch(r"[A-J]\d+", k) for k in ids):
        return (ids if all(k in cards for k in ids) else []), ""
    if re.fullmatch(r"[a-j]\d*", q):
        return [k for k in cards if k == q.upper() or k[0] == q.upper()], ""
    # Full names first. For abbreviations, IV must not match e.g. "survival".
    titles, hits, context = [], [], []
    for k, (terms, hint, prep, uses, _) in cards.items():
        if q in (norm(terms[0]), norm(terms[1])):
            titles.append(k)
        if q.isascii():
            if any(q == norm(t) or q in re.findall(r"[a-z0-9]+", t.casefold())
                   or (len(q) >= 4 and q in norm(t)) for t in terms):
                hits.append(k)
        elif any(q in norm(t) for t in terms):
            hits.append(k)
        elif any(q in norm(t) for t in (hint, prep, uses)):
            context.append(k)
    # Both qualitative theme analysis and computational topic models use 主题分析.
    if titles and q != "主题分析":
        return titles, ""
    if len(q) >= 2 and not hits:
        groups = [a for name, a in topics.items() if q in name]
        if groups:
            return [k for k in cards if k[0] in groups], ""
        for example, result in examples.items():
            if q in example or (len(q) >= 4 and q.startswith("社区") and q[2:] in example):
                return result
    return hits or context, ""


def main():
    parser = argparse.ArgumentParser(description="查社医卫管方法图谱。可用编号、专题字母、名称、关键词或图中问题。")
    parser.add_argument("queries", nargs="+", help="例如 F1 F12、DID、计数回归、DCE")
    args = parser.parse_args()
    catalog = load()
    cards = catalog[0]
    found, missing = {}, []
    for query in args.queries:
        keys, note = match(query, *catalog)
        if note:
            print(note)
        if not keys:
            missing.append(query)
        for k in keys:
            found[k] = cards[k]
    for key, (terms, hint, prep, uses, paths) in found.items():
        label = f"{key} {terms[0]}" if prep else terms[0]
        print(f"{label}  ·  {uses}")
        if len(found) <= 6:
            print("  " + hint)
            if prep:
                print("  " + prep)
        print("  " + paths)
    if missing:
        print("未找到 " + "、".join(missing) + "。可用完整编号或较短关键词。", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
