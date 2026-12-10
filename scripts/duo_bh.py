"""Confere o site do Duo Gourmet em BH e atualiza dados/duo-gourmet-bh.json.

Restaurantes novos ganham o campo "desde" com a data em que apareceram.
Roda toda semana pelo GitHub Actions (.github/workflows/duo-semanal.yml).
"""
import json, re, sys, time, datetime, unicodedata
import requests
from bs4 import BeautifulSoup

BASE = "https://www.duogourmet.com.br"
LISTA = BASE + "/restaurantes/belo-horizonte"
ARQ = "dados/duo-gourmet-bh.json"
HOJE = datetime.date.today().isoformat()
DIAS = {"domingo": 0, "segunda": 1, "terça": 2, "terca": 2, "quarta": 3, "quinta": 4, "sexta": 5, "sábado": 6, "sabado": 6}
NOMES = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"]
ORDEM = [1, 2, 3, 4, 5, 6, 0]

S = requests.Session()
S.headers["User-Agent"] = "Mozilla/5.0 (mesa-pra-tres; lista pessoal)"

def get(url):
    for i in range(3):
        try:
            r = S.get(url, timeout=30)
            if r.status_code == 200:
                return r.text
        except requests.RequestException:
            pass
        time.sleep(3 * (i + 1))
    return None

def T(el):
    return re.sub(r"\s+", " ", el.get_text(" ") if el else "").strip()

def slugs():
    html = get(LISTA)
    if not html:
        sys.exit("não consegui abrir a lista do Duo")
    soup = BeautifulSoup(html, "html.parser")
    out = []
    for a in soup.find_all("a", href=True):
        m = re.match(r"^(?:https?://www\.duogourmet\.com\.br)?/restaurantes/belo-horizonte/([^/?#]+)/?$", a["href"])
        if m and m.group(1) != "mapa" and m.group(1) not in out:
            out.append(m.group(1))
    return out

def restaurante(slug):
    html = get(f"{LISTA}/{slug}")
    if not html:
        return None
    soup = BeautifulSoup(html, "html.parser")
    ld = {}
    for s in soup.find_all("script", type="application/ld+json"):
        try:
            ld = json.loads(s.string or ""); break
        except Exception:
            pass
    nome = unicodedata.normalize("NFC", T(soup.find("h1")) or ld.get("name", ""))
    beneficio = unicodedata.normalize("NFC", T(soup.find("h2")))
    coz = ""; hor = {}
    for h4 in soup.find_all("h4"):
        k = T(h4); v = h4.find_next_sibling()
        if k in ("Cozinhas", "Cozinha"):
            coz = T(v)
        elif k.startswith("Dias e hor") and v is not None:
            for row in v.find_all("div"):
                kids = row.find_all("div", recursive=False)
                if len(kids) != 3 or any(c.find("div") for c in kids):
                    continue
                a, b, c = (T(x) for x in kids)
                a = re.sub(r"^hoje,\s*", "", a.lower())
                if a not in DIAS:
                    continue
                hor[DIAS[a]] = ("" if b == "-" else b.replace(" ", ""), "" if c == "-" else c.replace(" ", ""))
    rua = (ld.get("address") or {}).get("streetAddress", "")
    bairro = unicodedata.normalize("NFC", rua.split(",")[-1].strip()) if rua else ""
    dias = [d for d in ORDEM if d in hor and (hor[d][0] or hor[d][1])]
    tem_dia = any(hor[d][0] for d in dias); tem_noite = any(hor[d][1] for d in dias)
    periodo = "ambos" if tem_dia and tem_noite else ("almoco" if tem_dia else ("jantar" if tem_noite else ""))
    partes = []
    for d in dias:
        l, j = hor[d]; s = []
        if l: s.append("dia " + l.replace("-", "–"))
        if j: s.append("noite " + j.replace("-", "–"))
        partes.append(NOMES[d] + " " + " e ".join(s))
    leia = "leia as regras" in (beneficio + nome).lower()
    nome = re.sub(r"\s*\*\s*\(Leia as regras\)", "", nome, flags=re.I).rstrip(".").strip()
    regras = beneficio + "\nHorários do Duo: " + "; ".join(partes)
    if leia:
        regras += "\nTem regras extras: confira no app do Duo."
    preco = ld.get("priceRange") or ""
    return {
        "id": "duo-" + slug, "name": nome, "area": bairro, "city": "Belo Horizonte", "cuisine": coz,
        "price": len(preco) if set(preco) == {"$"} else 0, "prio": 1, "duo": True,
        "duoDays": sorted(dias) if len(dias) < 7 else [], "duoPeriod": periodo, "duoRules": regras,
        "notes": "", "link": f"{LISTA}/{slug}", "visits": [], "source": "duo-gourmet",
    }

def main():
    try:
        antigo = {r["id"]: r for r in json.load(open(ARQ, encoding="utf-8"))["restaurants"]}
    except FileNotFoundError:
        antigo = {}
    lista = slugs()
    if len(lista) < 0.7 * max(len(antigo), 1):
        sys.exit(f"lista suspeita: {len(lista)} restaurantes contra {len(antigo)} antes; não atualizei")
    novos = []; rs = []
    for slug in lista:
        r = restaurante(slug)
        time.sleep(0.4)
        if not r or not r["name"]:
            if "duo-" + slug in antigo:
                rs.append(antigo["duo-" + slug])
            continue
        old = antigo.get(r["id"])
        if old and old.get("desde"):
            r["desde"] = old["desde"]
        elif not old and antigo:
            r["desde"] = HOJE; novos.append(r["name"])
        rs.append(r)
    rs.sort(key=lambda r: unicodedata.normalize("NFD", r["name"].lower()))
    saiu = [antigo[i]["name"] for i in antigo if i not in {r["id"] for r in rs}]
    json.dump({"atualizado": HOJE, "restaurants": rs}, open(ARQ, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    print(f"{len(rs)} restaurantes; novos: {novos or 'nenhum'}; saíram: {saiu or 'nenhum'}")

if __name__ == "__main__":
    main()
