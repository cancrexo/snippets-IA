# sjb-lightbox

Capa ligera para una galería de fotos, sobre el `<dialog>` nativo. Pensada primero para móvil y tableta: la foto cabe en el viewport, se pasa con el dedo y no trae librerías. Cada contenedor es un grupo: la navegación no salta de una galería a otra.

Para probarlo, abre `demo.html` en el navegador.

## Cómo se incluye

Copia el CSS dentro de la hoja que el proyecto ya carga, y el JS dentro del script que ya carga. No hace falta un fichero nuevo ni otra etiqueta. Marca el origen:

```css
/* sjb-lightbox, 2026-12-17 */
```

```js
/* sjb-lightbox, 2026-12-17 */
```

`sjbLightbox` queda en `window`. El trozo puede ir en cualquier punto del script, también dentro de un envoltorio, y si ya existe una copia se usa la primera. Sin `export` y sin `type="module"`. No tiene dependencias. La fuente la pone el proyecto.

La demo, para abrirse sola, sí enlaza `lightbox.css` y `lightbox.js` con rutas relativas.

La rejilla de miniaturas no forma parte del snippet. La pinta cada proyecto. La de `demo.html` es solo para probar.

## Uso

Una llamada por grupo de contenedores, cuando ya están en el documento. Si después cambian las fotos de dentro, no hace falta volver a llamar: el clic se escucha en el contenedor y la lista se lee al abrir y al pasar de foto.

```js
sjbLightbox('.wp-block-gallery');
```

Varios grupos a la vez. Cada coincidencia es una galería independiente:

```js
sjbLightbox('.wp-block-gallery, .galeria');
```

El selector también puede ser un elemento o una lista (`NodeList`, `HTMLCollection` o un array de elementos).

```js
sjbLightbox(document.querySelectorAll('.galeria'), {
    bucle: true
});
```

Llamarla otra vez con el mismo contenedor no añade otro listener. Actualiza las opciones de ese contenedor. Con Ctrl, Cmd, Mayús, Alt o el botón central, el enlace no se intercepta. Sin JavaScript, el enlace abre el fichero como siempre.

## Opciones

El segundo argumento es un objeto. Si se omite, valen los defectos.

| Opción | Por defecto | Qué hace |
| --- | --- | --- |
| `cerrar` | `Cerrar` | Nombre accesible del botón de cerrar |
| `anterior` | `Anterior` | Nombre accesible del botón anterior |
| `siguiente` | `Siguiente` | Nombre accesible del botón siguiente |
| `region` | `Galería de fotos` | `aria-label` del diálogo |
| `contador` | `{n} / {total}` | Texto del contador. `{n}` empieza en 1 |
| `mostrarContador` | `true` | Si vale exactamente `false`, el contador no se pinta |
| `bucle` | `false` | Al pasar del final vuelve al principio. Solo si vale exactamente `true` |
| `selectorEnlaces` | `a[href]` | Selector de los enlaces, buscado dentro del contenedor |
| `error` | `No se ha podido cargar la foto.` | Texto si la foto no llega |

Una cadena vacía en un texto vuelve al defecto. `bucle` y `mostrarContador` no se activan o se apagan con la cadena `"true"` o `"false"`: hace falta el booleano.

## Variables

Están declaradas en `dialog.sjb-lightbox`. El diálogo no hereda las de la página: el resto se redefinen sobre esa misma clase, en el CSS del proyecto y después del snippet.

`--sjb-lightbox-fondo` y `--sjb-lightbox-desenfoque` también se pueden poner en cada contenedor. Al abrir, el snippet lee el valor computado de ese contenedor (vale si lo hereda de un ancestro) y lo copia al diálogo. Si el contenedor no las define, quita la copia y manda el defecto de la tabla. El defecto no está en `:root`: por eso una galería sin la variable no se queda con el fondo de la anterior.

```css
.galeria-ria {
    --sjb-lightbox-fondo: rgba(8, 32, 48, 0.78);
}

.galeria-patio {
    --sjb-lightbox-fondo: rgba(92, 48, 24, 0.5);
    --sjb-lightbox-desenfoque: 6px;
}
```

```html
<div class="galeria-ria">
    <a href="/fotos/ria.jpg"><img src="/fotos/ria-mini.jpg" alt="Ría"></a>
</div>
<div class="galeria-patio">
    <a href="/fotos/patio.jpg"><img src="/fotos/patio-mini.jpg" alt="Patio"></a>
</div>
```

La de la ría abre con un azul oscuro. La del patio, con un marrón semitransparente y la página desenfocada detrás. Una galería sin estas dos variables usa el fondo de la tabla y ningún desenfoque.

El color se pinta una sola vez, en el diálogo. El `::backdrop` queda transparente: el del navegador ya trae un velo, y si además lleva `--sjb-lightbox-fondo` las dos capas se suman (un 50 % se ve cerca de un 75 %). El desenfoque (`backdrop-filter`) sigue en el diálogo, así que entra y sale con el mismo fundido de opacidad.

| Variable | Por defecto | Qué pinta |
| --- | --- | --- |
| `--sjb-lightbox-fondo` | `rgba(0, 0, 0, 0.94)` | Fondo del diálogo, una sola capa. El `::backdrop` es transparente, para que esta opacidad sea la que se ve. También en el contenedor de cada galería |
| `--sjb-lightbox-desenfoque` | `0px` | Desenfoque de lo que queda detrás del diálogo (`backdrop-filter` en el diálogo). También en el contenedor. Con `0px` no se nota |
| `--sjb-lightbox-texto` | `#fff` | Contador, pie, error y trazo del indicador de carga |
| `--sjb-lightbox-boton` | `#fff` | Icono y borde de los botones, y color del anillo si no cambias el foco |
| `--sjb-lightbox-boton-fondo` | `rgba(0, 0, 0, 0.45)` | Fondo de los botones |
| `--sjb-lightbox-boton-tamano` | `2.75rem` | Lado del botón (44px con la raíz a 16px) |
| `--sjb-lightbox-margen` | `0.75rem` | Separación mínima de cerrar, anterior y siguiente respecto al borde, sumada a `env(safe-area-inset-*)` del lado que tocan |
| `--sjb-lightbox-duracion` | `0.2s` | Vuelta de la foto si el dedo no llega al umbral |
| `--sjb-lightbox-apertura` | `0.25s` | Fundido de la capa al abrir y al cerrar |
| `--sjb-lightbox-cambio` | `0.25s` | Fundido de cada foto, al abrir y al pasar a otra, y ampliación de 0.97 a 1 con `scale` (no pisa el `transform` del arrastre) |
| `--sjb-lightbox-foco` | `#fff` | Anillo de `:focus-visible` |

La salida animada (el diálogo sigue a la vista mientras la opacidad baja a 0; el `::backdrop` es transparente y no tiene fundido propio) funciona en Chrome y Edge 117+ y en Opera 103+. Hace falta `transition-behavior: allow-discrete` en `display` y en `overlay`, y `overlay` solo lo implementa Chromium: es lo que mantiene el diálogo en la capa superior hasta que acaba el fundido. Safari, aunque transiciona `display` desde la versión 18, y Firefox no tienen `overlay`, así que allí la capa desaparece al instante. La entrada, con `@starting-style`, llega más lejos: Chrome y Edge 117+, Safari 17.5+ y Firefox 129+. Sin estas piezas, o si el navegador descarta lo que no entiende, abrir y cerrar no se rompe: queda como antes, sin animación. El cierre sigue siendo el del diálogo (botón, Escape, clic fuera de la foto o gesto): no hay que esperar al final del fundido.

## Marcado

Hace falta un contenedor con enlaces a la foto grande y una miniatura dentro. La foto de la capa sale del `href`. El texto alternativo sale del `alt` de la miniatura. El pie sale del `figcaption` hijo directo del `figure` que envuelve el enlace, si existe. Se escribe como texto plano.

Solo cuentan los enlaces cuya ruta termina en `jpg`, `jpeg`, `png`, `webp`, `avif` o `gif` (mayúsculas incluidas, y con `?` o `#` detrás), o los que llevan `data-srcset`. El resto se ignora.

Si el enlace tiene `data-srcset`, y si quieres `data-sizes`, se copian a `srcset` y `sizes` de la imagen de la capa. Así el navegador puede no bajar el original en un móvil. El `href` sigue siendo el `src` de reserva.

Mínimo:

```html
<div class="galeria">
    <a href="/fotos/grande.jpg"><img src="/fotos/mini.jpg" alt="Habitación"></a>
</div>
```

Con pie y candidato responsive:

```html
<figure>
    <a href="/fotos/grande.jpg" data-srcset="/fotos/grande-800.jpg 800w, /fotos/grande.jpg 1600w" data-sizes="100vw">
        <img src="/fotos/mini.jpg" alt="Habitación">
    </a>
    <figcaption>Habitación que da al patio</figcaption>
</figure>
```

## Bloque Galería de WordPress

El bloque del núcleo, con «Enlazar a archivo de medios», ya sirve. La página del adjunto no: ese enlace no acaba en una extensión de imagen.

```html
<figure class="wp-block-gallery">
    <figure class="wp-block-image">
        <a href="/wp-content/uploads/foto-1.jpg"><img src="/wp-content/uploads/foto-1-720x540.jpg" alt="Texto"></a>
        <figcaption>Pie opcional</figcaption>
    </figure>
</figure>
```

```js
sjbLightbox('.wp-block-gallery');
```

El `href` del bloque suele ser el original. Para que la capa pida un tamaño menor, se puede añadir `data-srcset` al renderizar el bloque. Esto es del tema, no del snippet:

```php
add_filter('render_block_core/gallery', function ($html) {
    if (!class_exists('WP_HTML_Tag_Processor')) {
        return $html;
    }

    $ids = array();
    $lectura = new WP_HTML_Tag_Processor($html);
    while ($lectura->next_tag('img')) {
        $clases = (string) $lectura->get_attribute('class');
        $ids[] = preg_match('/\bwp-image-(\d+)\b/', $clases, $coincidencia)
            ? (int) $coincidencia[1]
            : 0;
    }

    $escritura = new WP_HTML_Tag_Processor($html);
    $i = 0;
    while ($escritura->next_tag('a')) {
        $id = $ids[$i] ?? 0;
        $i++;
        if ($id < 1) {
            continue;
        }
        $srcset = wp_get_attachment_image_srcset($id, 'full');
        if (!$srcset) {
            continue;
        }
        $escritura->set_attribute('data-srcset', $srcset);
        $sizes = wp_get_attachment_image_sizes($id, 'full');
        if ($sizes) {
            $escritura->set_attribute('data-sizes', $sizes);
        }
    }

    return $escritura->get_updated_html();
});
```

El ejemplo supone que cada enlace y cada imagen van en el mismo orden, que es lo que hace el bloque con imágenes anidadas y enlace al fichero. `sizes` a `100vw` (lo que devuelve WordPress para `full` en muchos temas) deja que un móvil elija un candidato estrecho.

## Disposición

En viewports de menos de 40rem, anterior y siguiente van en la barra inferior, junto al contador. El cierre queda arriba a la derecha. Así los botones no tapan la foto en un móvil. Desde 40rem, anterior y siguiente pasan a los lados, en el margen, y la foto se encoge para no quedar debajo. El botón de cerrar no se mueve.

## Teclado, gestos y accesibilidad

Tab se queda dentro del diálogo: lo hace el navegador al abrirlo con `showModal()`. Escape lo cierra el propio diálogo; el snippet no lo intercepta.

Flecha izquierda y derecha pasan de foto. Inicio va a la primera y Fin a la última. Los botones anterior y siguiente hacen lo mismo. En la primera y en la última se desactivan si no hay bucle. Un deslizamiento horizontal de unos 50px, o un gesto más corto pero rápido, también cambia de foto: mientras el dedo se mueve, la foto lo sigue, y vuelve a su sitio si no llega al umbral. Cada foto entra con un fundido corto. Un deslizamiento vertical claro hacia abajo cierra. El pellizco no se bloquea: la foto y el hueco oscuro de alrededor tienen `touch-action: pan-y pinch-zoom`.

El diálogo lleva `aria-label` (la opción `region`). Los botones llevan `aria-label`. El contador y el pie están en una región `aria-live="polite"` y se anuncian al cambiar de foto. Si la foto falla, el mensaje tiene `role="alert"`. El anillo se ve con `:focus-visible`. Los botones miden al menos el valor de `--sjb-lightbox-boton-tamano` (44px por defecto).

Al cerrar, el foco vuelve al enlace de la foto que se estaba viendo, no al que abrió la capa. El scroll de la página se guarda al abrir y se restaura al cerrar. Mientras está abierta, el scroll de la página queda bloqueado y se compensa el ancho de la barra para que el contenido no salte.

Con `prefers-reduced-motion: reduce` no hay fundido de la capa ni de cada foto, ni transición al soltar el dedo, ni giro del indicador de carga. Girar el dispositivo no vuelve a pedir la foto: el tamaño lo resuelve el CSS (`object-fit: contain`, `dvh` y el hueco que dejan la barra y los botones).

## Limitaciones

- No hay zoom propio. El pellizco es el del navegador, si el navegador lo ofrece sobre la imagen.
- No hay vídeo, ni iframe, ni un enlace que no sea una imagen (salvo que lleve `data-srcset`).
- El pie es texto plano. Las etiquetas HTML del `figcaption` se leen como texto.
- No pinta la rejilla de miniaturas, ni una tira de miniaturas dentro de la capa.
- No hay una función para abrir o cerrar desde otro script. Se abre al pulsar la miniatura.
- Un enlace con el atributo `download` que apunte a una imagen abre la capa y no se descarga.
- Las flechas no se invierten en una página de derecha a izquierda.
- Hace falta un navegador con `<dialog>` y `showModal()`, Pointer Events y la unidad `dvh` (los actuales, desde 2022). `dvh` se escribe después de `vh`: si faltara, la capa usa `vh`. No hay polyfill.
- Dos versiones distintas en la misma página: gana la que se carga primero.
- El anillo de foco usa `:focus-visible`. Quien navegue con ratón no lo ve; con teclado, sí.
- El bloqueo de scroll escribe estilos en línea en `html` y `body` y los quita al cerrar.

## Navegadores

Chrome, Edge, Firefox y Safari con diálogo modal (Safari 15.4+, Chrome 37+, Firefox 98+) y Pointer Events. La unidad `dvh` llega en las versiones de 2022 (Chrome 108, Firefox 110, Safari 15.4). Sin esas piezas la capa no se abre o la foto puede quedar bajo la barra del navegador móvil. El fundido de salida solo se anima en Chromium (Chrome y Edge 117+, Opera 103+); el detalle está en Variables.
