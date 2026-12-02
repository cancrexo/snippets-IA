# sjb-tooltip-css-only

Globo de ayuda sin JavaScript. Cualquier elemento con la clase `sjb-tooltip-css` lo muestra al pasar el ratón (`:hover`), al recibir el foco del teclado (`:focus-visible`) o cuando el foco del teclado está en algo de dentro (`:has(:focus-visible)`).

Para probarlo, abre `demo.html` en el navegador.

## Cómo se incluye

Copia `tooltip.css` al proyecto o enlázalo:

```html
<link rel="stylesheet" href="ruta/a/tooltip.css">
```

No tiene dependencias ni preprocesador. La fuente la pone el proyecto.

## Variables

En `:root` hay tres. Se redefinen en el CSS del proyecto; los hijos heredan el valor:

```css
:root {
    --sjb-tooltip-bg: #1f4b3a;
    --sjb-tooltip-color: #f4f1ea;
    --sjb-tooltip-font: 600 1rem/1.4 ui-serif, Georgia, serif;
}
```

`--sjb-tooltip-font` es el valor completo de la propiedad abreviada `font`: peso, tamaño/interlineado y familia. El tamaño y la familia son obligatorios. Si falta uno de los dos, el navegador ignora el valor entero y el globo se queda con la fuente heredada. El peso y el interlineado se pueden omitir (`0.875rem "Source Sans 3", sans-serif` es válido). Si el nombre de la familia lleva espacios, va entre comillas dentro de la variable. El snippet no carga la fuente: si no es del sistema, el proyecto la incluye.

Tamaños, márgenes, retardo y radio van fijos en `tooltip.css`. No hay más posiciones ni temas.

## Qué atributo usar

| Caso | Qué poner |
| --- | --- |
| Botón o enlace solo con icono | `aria-label`: el texto es a la vez el globo y el nombre accesible |
| Elemento con texto visible | `data-tooltip`: ayuda solo visual; no sustituye al texto |
| Texto visible y ayuda importante | `data-tooltip` y, además, `aria-describedby` a un `span` oculto con la misma frase |

Si están los dos, `data-tooltip` tiene prioridad sobre `aria-label`.

Botón o enlace solo con icono:

```html
<button type="button" class="sjb-tooltip-css" aria-label="Cerrar">×</button>
```

Elemento con texto visible:

```html
<button type="button" class="sjb-tooltip-css" data-tooltip="Descarga el informe en PDF">
    Exportar
</button>
```

Ayuda importante (la clase `visually-hidden` es del proyecto, no de este snippet):

```html
<button type="button" class="sjb-tooltip-css" data-tooltip="Se envía una copia a tu correo" aria-describedby="ayuda-copia">
    Enviar
</button>
<span id="ayuda-copia" class="visually-hidden">Se envía una copia a tu correo</span>
```

```css
.visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
    border: 0;
}
```

Globo por debajo: añadir `sjb-tooltip-css--bottom`.

## Inputs y elementos vacíos

`input`, `img`, `br` y el resto de elementos reemplazados no admiten `::before` ni `::after`. La clase y el texto van en el `label` que envuelve el control, o en un contenedor:

```html
<label class="sjb-tooltip-css" data-tooltip="Recibirás un correo al mes">
    <input type="checkbox"> Avisarme de novedades
</label>
```

Con `:has(:focus-visible)` el globo sale también al llegar al control con el teclado. El input conserva su propio nombre accesible (`aria-label`, o el texto del `label`).

## Limitaciones

- Un contenedor con `overflow` distinto de `visible` (por ejemplo `table-responsive`) recorta el globo. En las filas de arriba usa `sjb-tooltip-css--bottom`.
- No pongas `title` a la vez: el navegador muestra el suyo y salen dos globos.
- Si el texto tiene que cambiar en vivo, basta con que un script cambie `data-tooltip` o `aria-label`. El CSS no necesita nada más.
- `:has()` lo admiten todos los navegadores actuales (desde 2023). En navegadores muy antiguos el globo solo saldría con el ratón y con `:focus-visible`.
