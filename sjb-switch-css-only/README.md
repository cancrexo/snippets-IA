# sjb-switch-css-only

Interruptor accesible sin JavaScript. Un `input type="checkbox"` con la clase `sjb-switch` se dibuja como un carril con un círculo, y el marcado del checkbox lo enciende o lo apaga.

Para probarlo, abre `demo.html` en el navegador.

## Cómo se incluye

Copia `switch.css` al proyecto o enlázalo:

```html
<link rel="stylesheet" href="ruta/a/switch.css">
```

No tiene dependencias ni preprocesador. La fuente la pone el proyecto.

## Marcado

El marcado recomendado es el checkbox nativo, con su `label` asociado por `id` y `for`:

```html
<input type="checkbox" class="sjb-switch" role="switch" id="avisos">
<label for="avisos">Avisos por correo</label>
```

`role="switch"` hace que los lectores de pantalla anuncien «activado» o «desactivado» en lugar de «marcado».

Si hay una descripción, enlázala con `aria-describedby`:

```html
<input type="checkbox" class="sjb-switch" role="switch" id="analitica" aria-describedby="analitica-desc">
<label for="analitica">Analítica</label>
<p id="analitica-desc">Mide las visitas de la web.</p>
```

No pongas `aria-checked`: el estado lo lleva el propio checkbox. La clase va en el `input`, no en el `label`.

## Variables

En `:root` hay tres. Se redefinen en el CSS del proyecto; los hijos heredan el valor. Un contenedor puede cambiarlas solo para los interruptores de dentro:

```css
.mi-banner {
    --sjb-switch-acento: var(--mi-acento);
}
```

`--sjb-switch-acento` es el color del carril y del borde cuando está encendido, y también el del contorno al foco. Por defecto, `#2271b1`. `--sjb-switch-fondo` es el carril y el borde apagados, `#8c8f94`. `--sjb-switch-boton` es el círculo, `#fff`.

## Tamaño

El carril mide `2.75em` por `1.5em`, el círculo `1.125em` y la separación `0.125em`, así que escala con el `font-size`. El input lleva `font-size: inherit`: si no, la hoja del navegador le pone su propia fuente y el tamaño del contenedor no llegaría. Para cambiarlo, pon `font-size` en el input o en el contenedor. El `box-sizing` va en `border-box`, así que esas medidas son el tamaño total, borde incluido, aunque el proyecto use otro modelo.

## Teclado

Es un checkbox nativo. Tab llega a él, la barra espaciadora lo cambia, va en formularios y no necesita JavaScript.

## Dentro del escritorio de WordPress

En `wp-admin`, `forms.css` pinta todos los checkboxes: pone la marca al marcarlos, un margen negativo, `float` y un anillo de foco. El snippet anula esa marca, ese margen, ese float y ese anillo, así que se puede usar en las pantallas de ajustes de un plugin.

## Limitaciones

- No lleva texto dentro (on/off) a propósito: el nombre lo pone el `label`.
- Sin la clase `sjb-switch` no hace nada: el input se queda como un checkbox normal.
- El estado indeterminado (`:indeterminate`) no tiene estilo: se ve igual que apagado.
- El círculo es un `::before` del input. En los navegadores actuales se pinta; en alguno muy antiguo, que no admita `::before` en un `input`, el carril saldría vacío.
- Los valores por defecto cumplen 3:1 sobre fondo blanco. Si se cambian las variables, el proyecto tiene que mantener ese 3:1 entre carril, círculo y fondo.
- En alto contraste de Windows las variables no se aplican: el snippet usa colores del sistema (borde y círculo `CanvasText`, carril apagado `Canvas`, carril encendido `Highlight`).
