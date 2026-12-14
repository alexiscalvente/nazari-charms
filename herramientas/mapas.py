#!/usr/bin/env python3
"""Genera js/mapas.js (trazados SVG) a partir de los mapas reales ya preparados para la presentación.

Fuentes: ../presentacion/src/mapa-med.json (Natural Earth 1:50m, dominio público) y
../presentacion/src/mapa-granada.json (© colaboradores de OpenStreetMap, ODbL; metros desde la tienda).
Comprueba además la distancia Roma-Granada en línea recta que se enseña en la web.
"""
import json, math, os
AQUI = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(AQUI, "..", "..", "presentacion", "src")
OUT = os.path.join(AQUI, "..", "js", "mapas.js")

# ---------- Mediterráneo: de la península ibérica a Italia ----------
LON0, LON1, LAT0, LAT1, K, KY = -10.6, 19.0, 34.6, 46.6, 10, 12.8
def pm(lon, lat): return (round((lon - LON0) * K, 1), round((LAT1 - lat) * KY, 1))
med = json.load(open(os.path.join(SRC, "mapa-med.json")))
d = med["dots"]; dots = []
for i in range(0, len(d), 2):
    lon, lat = d[i] / 100, d[i + 1] / 100
    if LON0 <= lon <= LON1 and LAT0 <= lat <= LAT1:
        x, y = pm(lon, lat); dots.append("M%g %gh0" % (x, y))
coast = []
for c in med["coast"]:
    pts = [(c[i] / 100, c[i + 1] / 100) for i in range(0, len(c), 2)]
    seg = []
    for lon, lat in pts:
        if LON0 - 1 <= lon <= LON1 + 1 and LAT0 - 1 <= lat <= LAT1 + 1: seg.append(pm(lon, lat))
        else:
            if len(seg) > 1: coast.append(seg)
            seg = []
    if len(seg) > 1: coast.append(seg)
coast_d = "".join("M" + "L".join("%g %g" % p for p in s) for s in coast)
ROMA, GRX = (12.4964, 41.9028), (-3.5986, 37.1773)
def hav(a, b):
    R = 6371.0088; p1, p2 = math.radians(a[1]), math.radians(b[1]); dl = math.radians(b[0] - a[0])
    h = math.sin((p2 - p1) / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * R * math.asin(math.sqrt(h))
km = hav(ROMA, GRX)
assert round(km) == 1474, km

# ---------- Centro de Granada (metros desde la tienda; norte arriba) ----------
X0, X1, N1, N0 = -430, 900, 470, -330
g = json.load(open(os.path.join(SRC, "mapa-granada.json")))
def pg(x, y): return (x - X0, N1 - y)
calles = {0: [], 1: []}
for s in g["s"]:
    pts = [(s[i], s[i + 1]) for i in range(1, len(s), 2)]
    if not any(X0 - 40 <= x <= X1 + 40 and N0 - 40 <= y <= N1 + 40 for x, y in pts): continue
    calles[s[0]].append("M" + "L".join("%d %d" % pg(x, y) for x, y in pts))
poi = {k: list(pg(*v)) for k, v in g["poi"].items()}
dist_bib = math.hypot(*g["poi"]["bib"])

datos = {
    "med": {"vb": [0, 0, round((LON1 - LON0) * K), round((LAT1 - LAT0) * KY)], "dots": "".join(dots), "coast": coast_d,
            "roma": list(pm(*ROMA)), "granada": list(pm(*GRX)), "km": round(km)},
    "centro": {"vb": [0, 0, X1 - X0, N1 - N0], "principales": "".join(calles[0]), "calles": "".join(calles[1]), "poi": poi,
               "metrosBib": round(dist_bib)},
}
with open(OUT, "w", encoding="utf-8") as f:
    f.write("/* Generado por herramientas/mapas.py. Mediterráneo: Natural Earth (dominio público). Centro de Granada: © colaboradores de OpenStreetMap (ODbL). */\n")
    f.write("window.NC_MAPAS=" + json.dumps(datos, separators=(",", ":")) + ";\n")
print("Roma-Granada: %.1f km" % km, "| tienda-Bib-Rambla: %.0f m" % dist_bib, "| puntos:", len(dots), "| mapas.js:", os.path.getsize(OUT) // 1024, "KB", "| poi:", poi, datos["med"]["roma"], datos["med"]["granada"], datos["med"]["vb"], datos["centro"]["vb"])
