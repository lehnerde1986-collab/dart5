"""Holt die aktuelle PDC Order of Merit von dartsrankings.com und schreibt oom.json.
Läuft automatisch über GitHub Actions (siehe .github/workflows/oom.yml)."""
import json, re, sys, urllib.request, html as H
from datetime import datetime, timezone
from html.parser import HTMLParser

URL = "https://www.dartsrankings.com/"
MON = {m: i + 1 for i, m in enumerate(["january","february","march","april","may","june","july","august","september","october","november","december"])}

class P(HTMLParser):
    def __init__(s):
        super().__init__(); s.rows = []; s.row = None; s.cell = None; s.href = None
    def handle_starttag(s, t, a):
        a = dict(a)
        if t == "tr": s.row = {"cells": [], "href": None}
        elif t in ("td", "th") and s.row is not None: s.cell = ""
        elif t == "a" and s.row is not None and "breakdown" in (a.get("href") or ""): s.row["href"] = a.get("href")
    def handle_endtag(s, t):
        if t in ("td", "th") and s.row is not None and s.cell is not None:
            s.row["cells"].append(re.sub(r"\s+", " ", s.cell).strip()); s.cell = None
        elif t == "tr" and s.row is not None:
            s.rows.append(s.row); s.row = None
    def handle_data(s, d):
        if s.cell is not None: s.cell += d

def num(x):
    x = x.replace(",", "").replace("£", "").strip()
    return float(x) if re.fullmatch(r"-?\d+(\.\d+)?", x) else None

def parse(src):
    p = P(); p.feed(src)
    out = []
    for r in p.rows:
        c = r["cells"]
        if not r["href"] or len(c) < 3: continue
        rank = num(c[0]); money = next((num(v) for v in reversed(c) if num(v) is not None), None)
        name = next((v for v in c[1:] if v and num(v) is None and not re.fullmatch(r"[+\-–▲▼↑↓=\s\d]*", v)), None)
        if rank is None or money is None or not name: continue
        out.append([int(rank), H.unescape(name), int(round(money * 1000)) if money < 20000 else int(money)])
    stand = None
    m = re.search(r"As of:?\s*([A-Za-z]+)\s+(\d{1,2}),\s*(\d{4})", re.sub(r"<[^>]+>", " ", src))
    if m and m.group(1).lower() in MON:
        stand = f"{int(m.group(2)):02d}.{MON[m.group(1).lower()]:02d}.{m.group(3)}"
    return out, stand

def main():
    req = urllib.request.Request(URL, headers={"User-Agent": "Mozilla/5.0 (DART5 OoM-Update)"})
    src = urllib.request.urlopen(req, timeout=60).read().decode("utf-8", "replace")
    rows, stand = parse(src)
    if len(rows) < 100:
        print("Zu wenige Zeilen gefunden:", len(rows)); sys.exit(1)
    data = {"stand": stand or datetime.now(timezone.utc).strftime("%d.%m.%Y"), "quelle": URL,
            "abgerufen": datetime.now(timezone.utc).isoformat(timespec="seconds"), "rows": rows}
    try:
        old = json.load(open("oom.json"))
        if old.get("rows") == rows and old.get("stand") == data["stand"]:
            print("Keine Änderung."); return
    except Exception:
        pass
    json.dump(data, open("oom.json", "w"), ensure_ascii=False)
    print("oom.json geschrieben:", len(rows), "Spieler, Stand", data["stand"])

if __name__ == "__main__":
    main()
