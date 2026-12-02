"""prova: il sito sportbet.it si raggiunge? da dove prende le quote NBA?"""
import json, re, urllib.request
UA = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36"
def get(u, h=None):
    hh = {"User-Agent": UA, "Accept-Language": "it-IT,it;q=0.9", "Accept": "text/html,application/json,*/*"}; hh.update(h or {})
    try:
        with urllib.request.urlopen(urllib.request.Request(u, headers=hh), timeout=25) as r:
            return r.status, r.geturl(), r.read().decode("utf-8", "replace")
    except Exception as e:
        b = ""
        try: b = e.read().decode("utf-8", "replace")[:400]
        except Exception: pass
        return getattr(e, "code", str(e)[:80]), u, b
print("=====INIZIO=====")
s, fin, t = get("https://www.sportbet.it/scommesse-sportive/pallacanestro/stati-uniti/nba")
print("pagina", s, fin, len(t), (re.findall(r"<title>(.*?)</title>", t, re.S) or [""])[0][:100])
print("inizio:", re.sub(r"\s+", " ", t[:800]))
scripts = re.findall(r'<script[^>]+src="([^"]+)"', t)
print("script:", scripts[:20])
hosts = sorted(set(re.findall(r'https?://([a-z0-9.-]+\.[a-z]{2,})', t)))
print("host citati:", hosts[:60])
for m in re.finditer(r'(window\.__[A-Z_]+__|__NEXT_DATA__|__NUXT__|apiUrl|API_URL|baseUrl)[^<]{0,300}', t):
    print("config:", m.group(0)[:300]); 
for src in scripts[:12]:
    u = src if src.startswith("http") else "https://www.sportbet.it" + ("" if src.startswith("/") else "/") + src
    s2, _, js = get(u)
    urls = sorted(set(re.findall(r'["\'`](https?://[a-z0-9.-]+\.[a-z]{2,}[a-zA-Z0-9/._-]*)["\'`]', js)))
    paths = sorted(set(re.findall(r'["\'`](/(?:api|sportsbook|sb|betting|palinsesto|quote|odds|events?)[a-zA-Z0-9/._{}-]{2,80})["\'`]', js)))
    print("JS", s2, len(js), u[:120]); print("   url:", [x for x in urls if re.search(r"api|sport|odds|bet|palin|feed", x)][:25]); print("   percorsi:", paths[:30])
