# sjb-presupuesto-pdf

Genera el PDF de un presupuesto escrito en Markdown, con el encabezado y el pie de Acuarel en todas las páginas: logo de Acuarel, «PRESUPUESTO» con la fecha, recuadro con los datos del cliente, logos de PDVONLINE y 10 años, dirección, www.acuarel.es, «Página X de Y» y el C.I.F. de Copistería Técnica Sanxenxo en el margen.

A diferencia de los demás snippets, **es una herramienta que se ejecuta, no una pieza que se copia** al proyecto. Se ejecuta desde esta carpeta; cada proyecto guarda solo su Markdown y su PDF.

Para probarlo: `./generar.sh ejemplo.md /tmp/ejemplo.pdf --cliente "CLIENTE DE EJEMPLO, S.L."`.

## Requisitos

- Python 3 con el paquete `markdown`.
- Node.js 22 o superior (usa `WebSocket` y `fetch` nativos). Si hay nvm, `generar.sh` carga la versión 24.
- Google Chrome (`google-chrome`).

## Uso

    /home/tecnico/_Dani/_MyWebs/SNIPPETS-IA/sjb-presupuesto-pdf/generar.sh <presupuesto.md> <salida.pdf> [opciones]

Opciones:

- `--cliente "…"`: una línea del recuadro del cliente; se repite por cada línea. La primera es el nombre, en grande. **Obligatorio.**
- `--titulo "…"`: título del encabezado. Por defecto, «PRESUPUESTO»; por ejemplo, «ESTIMACIÓN DE HORAS».
- `--fecha dd-mm-aaaa`: fecha del encabezado. Si se omite, la de hoy.
- `--salto-antes "Título"`: título de un apartado (`## Título`) exacto antes del que forzar un salto de página. Repetible.
- `--img carpeta`: logos alternativos. Por defecto, `img/` de esta carpeta.

Ejemplo real (presupuesto de fidelización de Entretendas):

    cd /home/tecnico/webproyects/entretendas.com/fidelizacion-entretendas
    /home/tecnico/_Dani/_MyWebs/SNIPPETS-IA/sjb-presupuesto-pdf/generar.sh \
        "Fidelización Entretendas — Oferta comercial.md" \
        "Fidelización Entretendas — Presupuesto.pdf" \
        --fecha 21-12-2026 \
        --cliente "ENTRETENDAS, C.C.U." \
        --cliente "NIF: 33.293.061-D" \
        --cliente "C/ Progreso, 66, Bajo 2" \
        --cliente "36960 Sanxenxo (Pontevedra)" \
        --salto-antes "4. Presupuesto"

## El Markdown

- Admite títulos, listas, negritas y tablas.
- El primer `# Título` es el título del documento (y del PDF).
- Las líneas que empiezan por `**Cliente:**` y `**Fecha:**` se quitan del cuerpo, porque ya van en el encabezado.
- Las líneas `---` se ignoran.
- Tablas: cabecera negra, filas alternas en gris, columnas a partir de la segunda alineadas a la derecha. Las celdas cortas (importes, horas) no se parten.

## Ficheros

- `generar.sh`: hace los dos pasos en una carpeta temporal que borra al terminar.
- `build.py`: pasa el Markdown a HTML con los estilos y genera las plantillas de encabezado y pie (`oferta.html` y `plantillas.json`).
- `print.mjs`: abre el HTML con Chrome sin interfaz (protocolo DevTools) y lo imprime en A4 con encabezado, pie y numeración.
- `img/`: logos recortados a 600 ppp de una factura de Acuarel (son dibujos vectoriales en el original). En la línea de dirección se borró un arco decorativo verde que la cruzaba.
- `ejemplo.md`: presupuesto de muestra para probar los estilos.

## Limitaciones

- Los logos son recortes, no los ficheros originales. Si se consiguen los originales, basta con sustituirlos en `img/` con los mismos nombres.
- Los datos de Acuarel del pie y el texto vertical del C.I.F. están en `build.py`.
- El reparto de páginas depende del texto: tras cambios grandes, revisar el PDF y, si hace falta, usar `--salto-antes`.
- Márgenes fijos en `print.mjs`: superior 57 mm (encabezado), inferior 30 mm (pie), izquierdo 18 mm y derecho 15 mm.
