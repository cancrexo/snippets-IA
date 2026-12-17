# sjb-masonry

Masonry ligero para una galería. El orden es por filas: la primera fila se lee 1, 2, 3 de izquierda a derecha, no de arriba a abajo como `column-count`. Las fotos conservan su proporción, sin recorte. No tiene dependencias.

Para probarlo, abre `demo.html` en el navegador.

## Cómo se incluye

Copia el CSS dentro de la hoja que el proyecto ya carga, y el JS dentro del script que ya carga. No hace falta un fichero nuevo ni otra etiqueta. Marca el origen:

```css
/* sjb-masonry, 2026-12-17 */
```

```js
/* sjb-masonry, 2026-12-17 */
```

`sjbMasonry` queda en `window`. El trozo puede ir en cualquier punto del script, también dentro de un envoltorio, y si ya existe una copia se usa la primera. Sin `export` y sin `type="module"`. No tiene dependencias. La fuente la pone el proyecto.

La demo, para abrirse sola, sí enlaza `masonry.css` y `masonry.js` con rutas relativas.

El contenedor lleva la clase `sjb-masonry`. Sin JavaScript, o antes de que corra, es una rejilla normal: mismas columnas y el mismo hueco, filas alineadas. El JS añade `sjb-masonry--activo` y a partir de ahí cada hijo ocupa las filas que mide su foto.

## Uso

Una llamada por contenedor, cuando ya está en el documento.

```js
sjbMasonry('.sjb-masonry');
```

El selector también puede ser un elemento o una lista (`NodeList`, `HTMLCollection` o un array de elementos).

```js
sjbMasonry(document.querySelector('figure.wp-block-gallery'), {
    selectorImagen: 'img'
});
```

Llamarla otra vez con el mismo contenedor no crea otro `ResizeObserver`. Actualiza las opciones y vuelve a medir.

## Opciones

El segundo argumento es un objeto. Si se omite, valen los defectos.

| Opción | Por defecto | Qué hace |
| --- | --- | --- |
| `selectorElementos` | hijos directos | Selector de los ítems, buscado dentro del contenedor. Cadena vacía o ausente: los hijos directos |
| `selectorImagen` | `img` | Selector de la foto, buscado dentro de cada ítem |

Una cadena vacía en `selectorImagen` vuelve a `img`.

## Variables

Están en `.sjb-masonry`. Para cambiarlas, redefínelas sobre esa misma clase, en el CSS del proyecto, después del snippet. Una variable puesta en un padre no llega: la clase ya trae el valor.

| Variable | Por defecto | Qué pinta |
| --- | --- | --- |
| `--sjb-masonry-columnas` | `3` | Columnas de la rejilla. Las media queries la bajan a 2 y a 1 |
| `--sjb-masonry-hueco` | `1rem` | Hueco horizontal (`column-gap`). El JS usa este mismo valor para el hueco vertical |
| `--sjb-masonry-fila` | `4px` | Alto de cada fila cuando el masonry está activo. El error del hueco vertical es como mucho la mitad de este valor |

## Puntos de corte

Una media query no acepta variables. Los cortes están escritos en `masonry.css`:

| Media query | Columnas | Con la raíz a 16px |
| --- | --- | --- |
| hasta `50rem` | 2 | 800px |
| hasta `30rem` | 1 | 480px |

Por encima de `50rem` se quedan las 3 columnas del defecto. El corte de `30rem` va después del de `50rem`: si no, no ganaría. Para cambiarlos, edita esas dos media queries en el CSS del proyecto (el que copió el snippet) y deja este apartado al día.

## Marcado

Hace falta un contenedor con hijos, y cada hijo con una imagen. La proporción sale de los atributos `width` y `height` del `img`. Si faltan, se usa el tamaño natural cuando la imagen termina de cargar.

```html
<div class="sjb-masonry">
    <figure>
        <img src="/fotos/1.jpg" width="1200" height="800" alt="Ría">
    </figure>
    <figure>
        <img src="/fotos/2.jpg" width="800" height="1200" alt="Patio">
        <figcaption>Patio interior</figcaption>
    </figure>
</div>
```

```js
sjbMasonry('.sjb-masonry');
```

## Bloque Galería de WordPress

El bloque del núcleo, con imágenes anidadas, ya tiene la forma que espera el snippet: `figure.wp-block-gallery > figure.wp-block-image > a > img`, y el `img` trae `width` y `height`.

```html
<figure class="wp-block-gallery has-nested-images sjb-masonry">
    <figure class="wp-block-image">
        <a href="/wp-content/uploads/foto-1.jpg">
            <img src="/wp-content/uploads/foto-1-720x480.jpg" width="720" height="480" alt="Habitación">
        </a>
    </figure>
    <figure class="wp-block-image">
        <a href="/wp-content/uploads/foto-2.jpg">
            <img src="/wp-content/uploads/foto-2-480x720.jpg" width="480" height="720" alt="Patio">
        </a>
        <figcaption>Patio interior</figcaption>
    </figure>
</figure>
```

```js
sjbMasonry('figure.wp-block-gallery');
```

El CSS del bloque (biblioteca `style.css`) pinta la galería en flex, fija el ancho de cada `figure` y coloca el `figcaption` en posición absoluta, encima de la foto. Eso gana a una sola clase. En el tema, después del snippet, hay que anularlo para el contenedor que lleve `.sjb-masonry`. El pie tiene que volver al flujo: si sigue en absoluto, no suma alto y la foto de debajo lo tapa. El `is-cropped` del bloque además recorta con `object-fit: cover`; este masonry no recorta.

```css
/* sjb-masonry, 2026-12-17 — anula el flex del bloque Galería */
.wp-block-gallery.sjb-masonry {
    display: grid;
}

.wp-block-gallery.sjb-masonry > .wp-block-image {
    width: auto;
    max-width: none;
}

.wp-block-gallery.sjb-masonry .wp-block-image figcaption {
    position: static;
    color: inherit;
    background: none;
    text-shadow: none;
}
```

La especificidad del bloque en el ancho de cada foto usa un `:not(#individual-image)`. Si esa regla gana, hace falta un selector al menos igual de específico en el tema, o quitar las clases `columns-*` al renderizar. Eso es del tema, no del snippet.

## Cómo reparte el alto

Con `.sjb-masonry--activo` la rejilla tiene filas de `--sjb-masonry-fila` (4px) y `row-gap: 0`. El hueco horizontal sigue siendo `--sjb-masonry-hueco`.

Para cada hijo, el JS calcula el alto de la foto con el ancho real de la columna y la proporción `height / width`. Le suma el alto de lo que el hijo mide de más (un `figcaption`, el relleno, el borde) y el hueco. `grid-row-end: span N` reserva ese alto. El hueco vertical queda dentro de esas filas, no como `row-gap`: con un `row-gap` real el resto del redondeo llega a ser fila + hueco, y las fotos no quedan a la misma distancia. Con filas de 4px el desvío es de 2px como mucho.

Hay un solo `ResizeObserver` por contenedor. No escucha `resize` en cada foto.

## Limitaciones

- El orden de lectura sigue siendo el del HTML. En pantalla, la primera fila respeta ese orden de izquierda a derecha. Más abajo, una foto posterior puede quedar más arriba que una anterior si la columna de encima era más corta: la rejilla coloca cada ítem en el primer hueco libre, en orden de filas, y no reordena el DOM.
- Si hay subtítulos de alto variable, se miden en cada recálculo. Un pie que cambia de alto al refluir el texto entra en la siguiente medida.
- El hueco vertical no es el `row-gap` de CSS (queda a 0 al activar). Lo aproxima el span a partir de `--sjb-masonry-hueco`, que sí es el `column-gap`.
- Lo que va encima de la foto, en el flujo, también entra: se mide el alto del hijo menos el alto de la imagen. Un `figcaption` en posición absoluta (el del bloque Galería, si el tema no lo corrige) no suma alto y no se cuenta.
- Los márgenes verticales del pie pueden colapsar con los del padre. El snippet pone `margin: 0` en los hijos directos. Dentro del hijo, mejor relleno que margen.
- Sin `width` y `height`, y si la imagen falla, ese hijo no recibe span.
- El `ResizeObserver` mira el contenedor, no la ventana. Si el ancho del contenedor no cambia, no se vuelve a medir. Un contenedor de ancho fijo que solo cambia de columnas al cruzar `50rem` o `30rem` necesita otra llamada a `sjbMasonry`.
- `selectorElementos` tiene que apuntar a los ítems de la rejilla (por defecto, los hijos directos). Un selector que acierte dentro de otro ítem no coloca bien.
- Dos versiones distintas en la misma página: gana la que se carga primero.
- Hace falta `ResizeObserver` y rejilla CSS (los navegadores actuales, desde 2020). No hay polyfill.
