# Builds src/foods.js from tools/foods_spec.py and the USDA SR Legacy table (tempo-food-db, CC-BY-4.0).
#   python3 tools/foods_build.py /path/to/tempolife-foods.csv
# Get the CSV with:  npm pack tempo-food-db  (data/tempolife-foods.csv inside)
import csv, json, os, sys, unicodedata
here = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, here)
from foods_spec import FOODS, REMAP

csv_path = sys.argv[1] if len(sys.argv) > 1 else "/tmp/sr.csv"
rows = [r for r in csv.DictReader(open(csv_path, encoding="utf-8")) if r["source"] == "usda_sr_legacy"]
by = {}
for r in rows: by.setdefault(r["name"], r)

def val(r): return [float(r["calories"] or 0), float(r["protein"] or 0), float(r["carbs"] or 0), float(r["fat"] or 0)]
DONE = {}
def find(name):
    name = REMAP.get(name, name)
    if name == "AGUA": return {"calories": 0, "protein": 0, "carbs": 0, "fat": 0}, None
    if name.startswith("@"):
        if name[1:] in DONE: return DONE[name[1:]], None
        return None, ["(receta aún no calculada: ponla antes en la lista)"]
    if name in by: return by[name], None
    low = name.lower()
    m = [r for r in rows if r["name"].lower() == low]
    if m: return m[0], None
    words = [w for w in low.replace(",", " ").split() if len(w) > 2]
    m = [r for r in rows if all(w in r["name"].lower() for w in words)]
    return None, [r["name"] for r in m[:5]]

def fold(s): return "".join(c for c in unicodedata.normalize("NFD", s.lower()) if unicodedata.category(c) != "Mn")

bad, out, seen = [], [], set()
for f in FOODS:
    if f["n"] in seen: bad.append(("duplicado", f["n"], [])); continue
    seen.add(f["n"])
    if "usda" in f:
        r, alt = find(f["usda"])
        if not r: bad.append((f["n"], f["usda"], alt)); continue
        v = val(r)
    else:
        tot, acc, okp = 0, [0, 0, 0, 0], True
        for name, g in f["parts"]:
            r, alt = find(name)
            if not r: bad.append((f["n"], name, alt)); okp = False; continue
            vv = val(r); tot += g
            acc = [a + x * g / 100 for a, x in zip(acc, vv)]
        if not okp: continue
        v = [a * 100 / tot for a in acc]
    kcal, p, c, fat = v
    DONE[f["n"]] = {"calories": kcal, "protein": p, "carbs": c, "fat": fat}
    # sanity: calories should roughly match the macros (alcohol, fibre and polyols excepted)
    est = 4 * p + 4 * c + 9 * fat
    warn = kcal > 40 and abs(est - kcal) / kcal > 0.35 and "Alcoholic" not in f.get("usda", "")
    out.append([f["n"], fold(f["n"] + " " + f.get("al", "")), f["cat"], round(kcal, 1), round(p, 1), round(c, 1), round(fat, 1),
                f.get("unit", "g"), [[l, g] for l, g in f["por"]], 1 if "parts" in f else 0])
    if warn: print("  revisar kcal vs macros:", f["n"], round(kcal), "kcal vs", round(est))

if bad:
    print(f"{len(bad)} sin resolver:")
    for b in bad: print("  -", b[0], "|", b[1], "|", b[2])
    sys.exit(1)

js = ("/* Built by tools/foods_build.py: common foods in Mexico with USDA FoodData Central (SR Legacy) values per 100 g,\n"
      "   via the tempo-food-db dataset (TempoLife, CC-BY-4.0). Dishes marked 1 are typical recipes built from those values.\n"
      "   [name, search text, category, kcal, protein, carbs, fat, unit, portions [[label, grams]], recipe] */\n"
      "const FOODS=" + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n")
open(os.path.join(here, "..", "src", "foods.js"), "w", encoding="utf-8").write(js)
print(len(out), "alimentos ·", len(js) // 1024, "KB")
