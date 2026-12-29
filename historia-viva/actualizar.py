"""Actualiza el Historia viva con lo nuevo del canal de YouTube.

Uso:   python actualizar.py               (transcribe hasta 56 videos nuevos)
       python actualizar.py --max 150     (transcribe más por corrida)
       python actualizar.py --max 0       (solo actualiza el catálogo)

Necesita yt-dlp instalado. No repite lo que ya está en datos/t, salvo los videos que se recortaron en YouTube:
si cambió la duración, vuelve a leer sus subtítulos para que los minutos coincidan.
"""
import argparse
import json
import re
import subprocess
import tempfile
import threading
import time
import unicodedata
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

CANAL = "https://www.youtube.com/@LaMoradatango"
AQUI = Path(__file__).resolve().parent
DATOS = AQUI / "datos"
TRANS = DATOS / "t"
SIN = AQUI / "sin_subtitulos.json"  # para no insistir en cada corrida
YTDLP = ["yt-dlp", "--encoding", "utf-8", "--extractor-args", "youtube:lang=es"]


def correr(args, limite=90):
    return subprocess.run(YTDLP + args, capture_output=True, encoding="utf-8",
                          errors="replace", timeout=limite)


def listar(pestana):
    r = correr(["--flat-playlist", "--print", "%(id)s\t%(duration)s\t%(title)s", f"{CANAL}/{pestana}"])
    salida = []
    for linea in r.stdout.splitlines():
        partes = linea.split("\t", 2)
        if len(partes) == 3 and re.fullmatch(r"[\w-]{11}", partes[0]):
            dur = int(float(partes[1])) if re.fullmatch(r"[\d.]+", partes[1]) else 0
            salida.append({"id": partes[0], "dur": dur, "titulo": partes[2].strip(), "vivo": pestana == "streams"})
    if not salida:
        raise SystemExit(f"No pude leer la pestaña {pestana}: {r.stderr[-400:]}")
    return salida


def clasificar(v):
    t = v["titulo"].lower()
    if "contrabajo x contrabajo" in t:
        return "Contrabajo x Contrabajo"
    if "esto es tango" in t:
        return "¿Esto es Tango?"
    if "escritura para bandone" in t or "escritura para fueye" in t:
        return "Escritura para Bandoneón"
    if re.search(r"la morada #\d+", t):
        return "Programa completo"
    if "en vivo" in t:
        return "Música en vivo"
    return "Otros"


def renglones(json3):
    """Agrupa los subtítulos en renglones de unos 10 segundos: [segundo, texto]."""
    salida, ini, buf = [], None, []

    def cerrar():
        texto = re.sub(r"\s+", " ", " ".join(buf)).strip()
        if texto:
            salida.append([ini, texto])

    for ev in json3.get("events", []):
        texto = "".join(s.get("utf8", "") for s in ev.get("segs", []))
        texto = re.sub(r"\[[^\]]*\]|>>", " ", texto).strip()
        if not texto:
            continue
        seg = ev["tStartMs"] // 1000
        if ini is not None and (seg - ini >= 10 or sum(map(len, buf)) > 170):
            cerrar()
            ini, buf = None, []
        if ini is None:
            ini = seg
        buf.append(texto)
    if buf:
        cerrar()
    return salida


FRENO = threading.Event()  # se activa si YouTube pide bajar el ritmo


def transcribir(v):
    if FRENO.is_set():
        return v["id"], "pendiente"
    with tempfile.TemporaryDirectory() as tmp:
        try:
            r = correr(["--ignore-no-formats-error", "--skip-download", "--write-auto-subs", "--write-subs",
                        "--sub-langs", "es-orig", "--sub-format", "json3", "--write-info-json",
                        "-o", f"{tmp}/x", f"https://www.youtube.com/watch?v={v['id']}"])
        except subprocess.TimeoutExpired:
            return v["id"], "tardó demasiado"
        if re.search(r"HTTP Error 429|confirm you.re not a bot", r.stderr):
            FRENO.set()
            return v["id"], "YouTube pidió bajar el ritmo: probá de nuevo más tarde"
        info = Path(tmp, "x.info.json")
        fecha = json.loads(info.read_text("utf-8")).get("upload_date") if info.exists() else None
        subs = [p for p in Path(tmp).glob("x.*.json3")]
        if not subs:
            error = [l for l in r.stderr.splitlines() if "ERROR" in l]
            return v["id"], error[-1][:160] if error else "sin subtítulos en español"
        filas = renglones(json.loads(subs[0].read_text("utf-8")))
        if not filas:
            return v["id"], "subtítulos vacíos"
        dato = {"id": v["id"], "fecha": fecha, "r": filas}
        escribir_transcripcion(dato)
        return v["id"], None


def escribir_transcripcion(d):
    cuerpo = json.dumps(d, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    (TRANS / f"{d['id']}.js").write_text(f"ARCHIVO.recibir({cuerpo});\n", "utf-8")


def duraciones_guardadas():
    p = DATOS / "catalogo.js"
    if not p.exists():
        return {}
    cuerpo = p.read_text("utf-8").split("window.CATALOGO=", 1)[1].strip().rstrip(";")
    return {v["id"]: v["dur"] for v in json.loads(cuerpo)}


def leer_transcripcion(ident):
    p = TRANS / f"{ident}.js"
    if not p.exists():
        return None
    return json.loads(p.read_text("utf-8").strip()[len("ARCHIVO.recibir("):-2])


def correr_minutos(ident, corte):
    d = leer_transcripcion(ident)
    d["r"] = [[max(0, s - corte), texto] for s, texto in d["r"] if s >= corte - 10]
    escribir_transcripcion(d)


# Palabras que no se indexan: están en todos lados. La página recibe esta misma lista.
VACIAS = set("""a al algo ahi aca asi aunque bien bueno cada como con cual cuando de del desde donde dos e el ella
ellos en entonces era eran es esa ese eso esos esta estaba estan estar estas este esto estos fue ha hace hacer hay
la las le les lo los mas me mi mucho muy nada ni no nos o otra otro para pero poco por porque pues que quien se ser
si sin sobre son soy su sus tambien tan te tener tenes tenia tiene tienen toda todo todos tu un una uno va vamos van
vas vez vos voy y ya yo eh ah oh""".split())


def plano(texto):
    """Minúsculas y sin acentos, igual que plano() en app.js."""
    return "".join((unicodedata.normalize("NFD", c.lower()) or " ")[0] for c in unicodedata.normalize("NFC", texto))


def base36(n):
    letras, s = "0123456789abcdefghijklmnopqrstuvwxyz", ""
    while True:
        n, x = divmod(n, 36)
        s = letras[x] + s
        if not n:
            return s


def indexar(todo):
    """datos/i/XX.js: por palabra, en qué videos y posiciones aparece. Se reparte por las dos primeras letras."""
    carpeta = DATOS / "i"
    carpeta.mkdir(exist_ok=True)
    ids, inicios, indice = [], [], defaultdict(lambda: defaultdict(list))
    for v in todo:
        d = leer_transcripcion(v["id"])
        if not d:
            continue
        n, pos, largos = len(ids), 0, []
        ids.append(v["id"])
        for _, texto in d["r"]:
            tokens = re.findall(r"[a-z0-9]+", plano(texto))
            largos.append(base36(len(tokens)))
            for t in tokens:
                if len(t) > 1 and t not in VACIAS:
                    indice[t][n].append(pos)
                pos += 1
        inicios.append(",".join(largos))
    partes = defaultdict(dict)
    for palabra in sorted(indice):
        filas = []
        for n, ps in indice[palabra].items():
            saltos = [ps[0]] + [b - a for a, b in zip(ps, ps[1:])]
            filas.append(base36(n) + ":" + ",".join(map(base36, saltos)))
        partes[palabra[:2]][palabra] = ";".join(filas)
    for viejo in carpeta.glob("*.js"):
        if viejo.stem not in partes and viejo.stem != "_":
            viejo.unlink()
    for clave, palabras in partes.items():
        cuerpo = json.dumps(palabras, separators=(",", ":"))
        (carpeta / f"{clave}.js").write_text(f'ARCHIVO.indice("{clave}",{cuerpo});\n', "utf-8")
    cuerpo = json.dumps({"ids": ids, "largos": inicios}, separators=(",", ":"))
    (carpeta / "_.js").write_text(f"ARCHIVO.base({cuerpo});\n", "utf-8")
    return sorted(partes)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--max", type=int, default=56)
    maximo = ap.parse_args().max
    TRANS.mkdir(parents=True, exist_ok=True)

    with ThreadPoolExecutor(2) as ex:
        videos, vivos = ex.map(listar, ("videos", "streams"))
    vistos, todo = set(), []
    for v in videos + vivos:
        if v["id"] not in vistos:
            vistos.add(v["id"])
            todo.append(v)

    # Mitad videos editados, mitad programas; primero lo más nuevo.
    # Los que no tenían subtítulos se saltean, salvo los 5 más nuevos: YouTube puede tardar en generarlos.
    sin = set(json.loads(SIN.read_text("utf-8"))) if SIN.exists() else set()
    nuevos = {v["id"] for v in videos[:5] + vivos[:5]}

    antes = duraciones_guardadas()
    recortados = [v for v in todo if v["dur"] and antes.get(v["id"]) and antes[v["id"]] - v["dur"] > 2
                  and (TRANS / f"{v['id']}.js").exists()]
    if recortados:
        print(f"Recortados en YouTube, se vuelven a leer: {len(recortados)}.", flush=True)

    def falta(v):
        return (not (TRANS / f"{v['id']}.js").exists()
                and (v["id"] not in sin or v["id"] in nuevos))

    a = [v for v in videos if falta(v)]
    b = [v for v in vivos if falta(v)]
    mitad = maximo // 2
    na = min(len(a), max(mitad, maximo - len(b)))
    cola = recortados + a[:na] + b[:maximo - na]
    fallados = set()
    print(f"Catálogo: {len(todo)} videos. A transcribir: {len(cola)}.", flush=True)
    with ThreadPoolExecutor(4) as ex:
        for ident, error in ex.map(transcribir, cola):
            if error:
                fallados.add(ident)
            if error and error != "pendiente":
                print(f"  {ident}: {error}", flush=True)
                if error == "sin subtítulos en español" and ident not in antes:
                    sin.add(ident)
    SIN.write_text(json.dumps(sorted(sin)), "utf-8")

    # Después de un recorte YouTube tarda en rehacer los subtítulos. Mientras tanto se corren los minutos
    # guardados: se recorta la música del comienzo, así que todo se adelanta lo mismo que se acortó el video.
    for v in recortados:
        if v["id"] in fallados:
            correr_minutos(v["id"], antes[v["id"]] - v["dur"])

    con = 0
    for v in todo:
        v["tipo"] = clasificar(v)
        n = re.search(r"#(\d+)", v["titulo"])
        v["num"] = int(n.group(1)) if n else None
        d = leer_transcripcion(v["id"])
        v["fecha"], v["texto"] = (d["fecha"], True) if d else (None, False)
        con += bool(d)
    cuerpo = json.dumps(todo, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    claves = json.dumps(indexar(todo))
    vacias = json.dumps(" ".join(sorted(VACIAS)))
    (DATOS / "catalogo.js").write_text(
        f"window.VERSION={int(time.time())};window.VACIAS={vacias};window.PARTES={claves};\nwindow.CATALOGO={cuerpo};\n", "utf-8")
    print(f"Listo: {con} de {len(todo)} con transcripción.")


if __name__ == "__main__":
    main()
