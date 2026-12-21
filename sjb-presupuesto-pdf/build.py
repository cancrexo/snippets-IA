#!/usr/bin/env python3
"""sjb-presupuesto-pdf: genera el HTML del presupuesto y las plantillas de encabezado y pie para Chrome.

Autor: Daniel "Cancrexo" Prol <cancrexo@gmail.com>
"""
import argparse
import base64
import html as html_lib
import json
import re
from datetime import date
from pathlib import Path

import markdown

parser = argparse.ArgumentParser(description="Genera el HTML del presupuesto y las plantillas de encabezado y pie.")
parser.add_argument("md", type=Path, help="Markdown del presupuesto")
parser.add_argument("salida", type=Path, help="Carpeta donde dejar oferta.html y plantillas.json")
parser.add_argument("--img", type=Path, default=Path(__file__).resolve().parent / "img",
                    help="Carpeta con los logos (por defecto, img/ junto a este script)")
parser.add_argument("--fecha", default=date.today().strftime("%d-%m-%Y"),
                    help="Fecha del encabezado (por defecto, hoy en formato dd-mm-aaaa)")
parser.add_argument("--cliente", action="append", required=True,
                    help="Línea del recuadro del cliente; repetir una vez por línea (la primera, el nombre)")
parser.add_argument("--titulo", default="PRESUPUESTO",
                    help="Título del encabezado (por defecto, PRESUPUESTO)")
parser.add_argument("--salto-antes", action="append", default=[],
                    help="Título h2 exacto antes del que forzar un salto de página; repetible")
args = parser.parse_args()

md_path = args.md
out_dir = args.salida
img_dir = args.img

def b64(name):
    return "data:image/png;base64," + base64.b64encode((img_dir / name).read_bytes()).decode()

texto = md_path.read_text(encoding="utf-8")
# Fecha y cliente ya van en el encabezado
texto = "\n".join(l for l in texto.splitlines()
                  if not l.startswith("**Cliente:**") and not l.startswith("**Fecha:**"))
cuerpo = markdown.markdown(texto, extensions=["tables"])
# Saltos de página pedidos
for titulo in args.salto_antes:
    cuerpo = cuerpo.replace(f"<h2>{titulo}</h2>", f'<h2 class="salto">{titulo}</h2>')
cuerpo = re.sub(r"<hr\s*/?>", "", cuerpo)
# Celdas numéricas cortas sin partir; textos largos sí
cuerpo = re.sub(r"<td>([^<]{0,18})</td>", r'<td class="n">\1</td>', cuerpo)
cuerpo = re.sub(r"<td>(<strong>[^<]{0,18}</strong>)</td>", r'<td class="n">\1</td>', cuerpo)

css = """
@page { size: A4; }
* { box-sizing: border-box; }
body { font-family: 'Liberation Sans', Arial, Helvetica, sans-serif; font-size: 9pt;
       color: #222; line-height: 1.35; margin: 0; }
h1 { font-size: 16pt; margin: 0 0 4mm; }
h2 { font-size: 12.5pt; margin: 5mm 0 2mm; padding-bottom: 1mm; border-bottom: 1.5px solid #a8da3d; }
h3 { font-size: 10.5pt; margin: 4mm 0 1.5mm; }
h2, h3 { break-after: avoid; }
h2.salto { break-before: page; margin-top: 0; }
p { margin: 0 0 2mm; }
ul, ol { margin: 0 0 2.5mm; padding-left: 6mm; }
li { margin-bottom: 0.4mm; }
table { width: 100%; border-collapse: collapse; margin: 2mm 0 4mm; font-size: 9pt; }
thead { display: table-header-group; }
tr { break-inside: avoid; }
th { background: #000; color: #fff; font-weight: bold; text-align: left; padding: 1.2mm 2mm; }
td { padding: 1.05mm 2mm; vertical-align: top; }
tbody tr:nth-child(even) td { background: #e6e6e6; }
td:nth-child(n+2), th:nth-child(n+2) { text-align: right; }
td.n, th { white-space: nowrap; }
@page { @left-middle { content: "Copistería Técnica Sanxenxo, c.b. - C.I.F.: E-36.325.744";
        writing-mode: sideways-lr; font-family: 'Liberation Sans', Arial, sans-serif; font-size: 6pt; color: #888;
        text-align: center; } }
"""

# Título del documento: el primer h1 del Markdown
h1 = re.search(r"^# (.+)$", texto, re.MULTILINE)
titulo_doc = html_lib.escape(h1.group(1)) if h1 else "Presupuesto"

# Recuadro del cliente: la primera línea es el nombre
lineas = [html_lib.escape(l) for l in args.cliente]
cliente_html = f'<div class="n">{lineas[0]}</div>' + "".join(f"<div>{l}</div>" for l in lineas[1:])

html = f"""<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><title>{titulo_doc}</title>
<style>{css}</style></head>
<body>
{cuerpo}
</body></html>"""
(out_dir / "oferta.html").write_text(html, encoding="utf-8")

encabezado = f"""<style>
  .h {{ width: 100%; padding: 0 15mm; font-family: 'Liberation Sans', Arial, sans-serif; color: #000;
        -webkit-print-color-adjust: exact; }}
  .logo {{ text-align: center; }}
  .logo img {{ height: 15mm; }}
  .fila {{ display: flex; justify-content: space-between; align-items: center; margin-top: 4mm; }}
  .izq .t {{ font-size: 13pt; font-weight: bold; margin-bottom: 1.5mm; }}
  .izq .f {{ font-size: 9.5pt; }}
  .caja {{ position: relative; width: 82mm; padding: 3mm 5mm; font-size: 9.5pt; font-weight: bold;
           line-height: 1.55; }}
  .caja .n {{ font-size: 10.5pt; }}
  .esq {{ position: absolute; width: 3.5mm; height: 3.5mm; border-color: #000; border-style: solid; }}
  .tl {{ top: 0; left: 0; border-width: 1px 0 0 1px; }}
  .tr {{ top: 0; right: 0; border-width: 1px 1px 0 0; }}
  .bl {{ bottom: 0; left: 0; border-width: 0 0 1px 1px; }}
  .br {{ bottom: 0; right: 0; border-width: 0 1px 1px 0; }}
</style>
<div class="h">
  <div class="logo"><img src="{b64('logo-acuarel.png')}"></div>
  <div class="fila">
    <div class="izq"><div class="t">{html_lib.escape(args.titulo)}</div><div class="f">Fecha:&nbsp;&nbsp;{html_lib.escape(args.fecha)}</div></div>
    <div class="caja">
      <span class="esq tl"></span><span class="esq tr"></span><span class="esq bl"></span><span class="esq br"></span>
      {cliente_html}
    </div>
  </div>
</div>"""

pie = f"""<style>
  .p {{ width: 100%; padding: 0 15mm; font-family: 'Liberation Sans', Arial, sans-serif;
        -webkit-print-color-adjust: exact; }}
  .fila1 {{ display: flex; justify-content: space-between; align-items: flex-end; }}
  .logos img {{ height: 9mm; margin-right: 4mm; vertical-align: bottom; }}
  .pag {{ font-size: 7.5pt; color: #666; }}
  .fila2 {{ display: flex; justify-content: space-between; align-items: center; margin-top: 2.5mm; }}
  .fila2 .dir {{ height: 2.9mm; }}
  .fila2 .www {{ height: 2.6mm; }}
</style>
<div class="p">
  <div class="fila1">
    <div class="logos"><img src="{b64('logo-pdvonline.png')}"><img src="{b64('logo-10anos.png')}"></div>
    <div class="pag">Página <span class="pageNumber"></span> de <span class="totalPages"></span></div>
  </div>
  <div class="fila2">
    <img class="dir" src="{b64('linea-direccion-limpia.png')}">
    <img class="www" src="{b64('linea-www.png')}">
  </div>
</div>"""

(out_dir / "plantillas.json").write_text(json.dumps({"header": encabezado, "footer": pie}), encoding="utf-8")
print("ok")
