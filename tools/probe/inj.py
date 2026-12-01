import json, urllib.request, collections
UA = "Mozilla/5.0"
d = json.load(urllib.request.urlopen(urllib.request.Request("https://site.api.espn.com/apis/site/v2/sports/basketball/nba/injuries", headers={"User-Agent": UA}), timeout=30))
inj = [i for t in d.get("injuries", []) for i in t.get("injuries", [])]
print("voci", len(inj), "chiavi", collections.Counter(k for i in inj for k in i).most_common())
print("details", collections.Counter(k for i in inj for k in (i.get("details") or {})).most_common())
print("returnDate presenti", sum(1 for i in inj if (i.get("details") or {}).get("returnDate")))
for i in inj[:3]:
    x = {k: i.get(k) for k in ("status", "date", "shortComment", "longComment", "details", "type")}
    print(json.dumps(x, ensure_ascii=False)[:900])
print("tipi", collections.Counter((i.get("details") or {}).get("type") for i in inj).most_common(20))
print("fantasy", collections.Counter(((i.get("details") or {}).get("fantasyStatus") or {}).get("description") for i in inj).most_common())
print("status", collections.Counter(i.get("status") for i in inj).most_common())
