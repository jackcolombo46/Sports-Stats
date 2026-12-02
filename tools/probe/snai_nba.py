"""quote SNAI NBA di stanotte: testa a testa, handicap, totale e giocate sui giocatori"""
import json, re, urllib.request, gzip, base64
UA = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36"
B = "https://betting-snai.flutterseatech.it/api/lettura-palinsesto-sport/palinsesto/prematch/"
def get(u):
    with urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": UA, "Accept": "application/json", "Origin": "https://www.snai.it", "Referer": "https://www.snai.it/"}), timeout=30) as r:
        return json.loads(r.read())
evs = [e for e in get(B + "schedaManifestazione/0/2-1519").get("avvenimentoFeList") or [] if " - " in (e.get("descrizione") or "")]
out = []
for e in evs:
    sa = get(B + f"schedaAvvenimento/{e['key']}")
    sm = sa.get("scommessaMap") or {}
    mk = []
    for ia in (sa.get("infoAggiuntivaMap") or {}).values():
        sc = sm.get("-".join(ia["key"].split("-")[:3])) or {}
        d = (sc.get("descrizione") or "").strip()
        if not re.search(r"T/T|TESTA|HANDICAP|U/O|TRIPL|DOPPIA", d):
            continue
        mk.append([d, ia.get("descrizione"), ia.get("soglia"), [[x["descrizione"], x["quota"] / 100] for x in ia.get("esitoList") or []]])
    out.append({"ev": e["descrizione"], "when": e.get("formattedDataAvvenimento"), "mk": mk})
print("partite", len(out), [o["ev"] + " " + str(o["when"]) for o in out])
import collections
print("mercati", collections.Counter(m[0] for o in out for m in o["mk"]).most_common(40))
print("=====DATI=====")
print(base64.b64encode(gzip.compress(json.dumps(out).encode())).decode())
print("=====FINE=====")
