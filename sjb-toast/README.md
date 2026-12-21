# sjb-toast

Avisos que flotan sobre la página, sin dependencias. `sjbToast` pinta un toast con icono, texto y un botón de cerrar. El tipo puede ser éxito, error, aviso o info. La posición se elige en cada llamada: no hay configuración global.

Para probarlo, abre `demo.html` en el navegador.

## Cómo se incluye

Copia el CSS dentro de la hoja que el proyecto ya carga, y el JS dentro del script que ya carga. No hace falta un fichero nuevo ni otra etiqueta. Marca el origen:

```css
/* sjb-toast, 2026-12-21 */
```

```js
/* sjb-toast, 2026-12-21 */
```

`sjbToast` queda en `window`. El trozo puede ir en cualquier punto del script, también dentro de un envoltorio, y si ya existe una copia se usa la primera. Sin `export` y sin `type="module"`. No tiene dependencias. La fuente la pone el proyecto.

La demo, para abrirse sola, sí enlaza `toast.css` y `toast.js` con rutas relativas.

## Uso

Forma simple. La cadena es el texto. El tipo es éxito, la posición abajo a la derecha y dura 5 segundos:

```js
sjbToast('Guardado');
```

Forma completa. Devuelve una función que cierra ese toast:

```js
const cerrar = sjbToast({
    titulo: 'Opcional',
    texto: 'No se pudo guardar',
    tipo: 'error',
    posicion: 'arriba-centro',
    duracion: 6000
});

cerrar();
```

Con `duracion: 0` no se cierra solo. Se quita con su botón o con la función devuelta.

Al primer uso de una posición se crea un contenedor fijo y se reutiliza. Varios toasts de la misma posición se apilan en ese contenedor. Los de posiciones distintas no comparten contenedor.

En las posiciones de arriba, el toast nuevo se inserta el primero: queda junto al borde superior y los anteriores bajan. En las de abajo se añade al final: queda junto al borde inferior y los anteriores suben. En las de en medio (`medio-izquierda`, `centro`, `medio-derecha`) también se añade al final, debajo de los que ya había, y el grupo sigue centrado en vertical. Un solo toast en `centro` queda en el centro de la ventana. El tabulador sigue el orden visual, de arriba a abajo. Al apilar, los que ya estaban se mueven de sitio al momento: no hay animación de recolocación.

El contenedor vacío no se quita. Ahí sigue para la siguiente llamada de esa posición.

## Opciones

| Opción | Por defecto | Qué hace |
| --- | --- | --- |
| `titulo` | (ninguno) | Encabezado. Si no se pasa o va vacío, no se pinta |
| `texto` | la cadena, si el argumento es una cadena | Cuerpo. Un `\n` hace un salto de línea. Si va vacío, no se pinta |
| `tipo` | `exito` | `exito`, `error`, `aviso` o `info`. Otro valor cae en `exito` |
| `posicion` | `abajo-derecha` | Una de las nueve de la tabla siguiente. Otro valor cae en `abajo-derecha` |
| `duracion` | `5000` | Milisegundos hasta cerrarse solo. `0` no se cierra solo. Si no es un número finito mayor o igual que 0, se usa `5000` |

El tipo y la posición tienen que coincidir tal cual, en minúsculas. `duracion` tiene que ser un número, no una cadena.

La función devuelta no recibe argumentos. Llamarla dos veces no hace nada la segunda.

## Posiciones

| Posición | Lugar |
| --- | --- |
| `arriba-izquierda` | Arriba, a la izquierda |
| `arriba-centro` | Arriba, centrado |
| `arriba-derecha` | Arriba, a la derecha |
| `medio-izquierda` | Centrado en vertical, a la izquierda |
| `centro` | Centro de la ventana |
| `medio-derecha` | Centrado en vertical, a la derecha |
| `abajo-izquierda` | Abajo, a la izquierda |
| `abajo-centro` | Abajo, centrado |
| `abajo-derecha` | Abajo, a la derecha. Es el defecto |

Las de arriba y las de abajo dejan `1rem` con ese borde. Las de la izquierda o la derecha dejan `1rem` con ese lado. `centro` no usa ese margen: queda en el centro de la ventana.

## Variables

Están en `.sjb-toast`. Para cambiarlas, redefínelas sobre esa misma clase, en el CSS del proyecto, después del snippet. Una variable puesta en un padre no llega: la clase ya trae el valor.

| Variable | Por defecto | Qué pinta |
| --- | --- | --- |
| `--sjb-toast-fondo` | `#fff` | Fondo de la tarjeta |
| `--sjb-toast-texto` | `#1d2327` | Texto, título y botón de cerrar |
| `--sjb-toast-exito` | `#00a32a` | Fondo del icono de éxito |
| `--sjb-toast-error` | `#d63638` | Fondo del icono de error |
| `--sjb-toast-aviso` | `#dba617` | Fondo del icono de aviso |
| `--sjb-toast-info` | `#2271b1` | Fondo del icono de info |
| `--sjb-toast-radio` | `0.25rem` | Radio de la tarjeta, del icono y del botón de cerrar |
| `--sjb-toast-ancho` | `22rem` | Ancho de la tarjeta. No pasa de la ventana menos `2rem` |

El texto de la tarjeta usa `--sjb-toast-texto` sobre `--sjb-toast-fondo`. Con los defectos, `#1d2327` sobre `#fff` da 15,89:1.

El glifo del icono va sobre el color del tipo. El color del glifo es fijo, no es una variable, igual que el blanco de los botones de `sjb-confirm`. Está elegido para pasar AA (4,5:1) con el color de WordPress de cada tipo:

| Tipo | Fondo | Glifo | Contraste |
| --- | --- | --- | --- |
| `exito` | `#00a32a` | `#1d2327` | 4,74:1 |
| `error` | `#d63638` | `#fff` | 4,73:1 |
| `aviso` | `#dba617` | `#1d2327` | 7,17:1 |
| `info` | `#2271b1` | `#fff` | 5,17:1 |

Si cambias un color de tipo, el glifo no cambia con él: conviene volver a mirar el contraste. El blanco sobre `#00a32a` se queda en 3,35:1 y sobre `#dba617` en 2,22:1, por eso el éxito y el aviso llevan glifo oscuro.

## Teclado y accesibilidad

No se mueve el foco al abrir. Quien tabule llega al botón de cerrar. Enter o Espacio, con el botón enfocado, lo pulsan: es un `<button>`, sin listener de teclado propio. Escape no cierra.

El error lleva `role="alert"`. El éxito, el aviso y la info llevan `role="status"`. El icono es decorativo (`aria-hidden="true"`). El botón de cerrar se llama «Cerrar» (`aria-label`). Título y texto se escriben con `textContent`.

El tiempo se pausa mientras el ratón está sobre el toast o el foco está dentro (el botón de cerrar), y sigue al salir. Si el tiempo se agota durante la pausa, se cierra al soltar. En una pantalla táctil no hay ratón: el tiempo no se pausa al tocar, salvo que el foco entre en el toast.

La entrada y la salida animan opacidad y un desplazamiento corto. Con `prefers-reduced-motion: reduce` no hay animación y, al cerrar, el toast se quita del DOM al momento. Si hay animación, se quita cuando termina la salida.

El anillo de foco usa `:focus-visible`. Quien navegue con ratón no lo ve; con teclado, sí.

## Dentro del escritorio de WordPress

El contenedor usa `z-index: 100000`, uno por encima de la barra de administración (`#wpadminbar` está en 99999). El toast se pinta por encima de la barra. Las posiciones de arriba no bajan para dejarla libre: pueden taparla.

En `wp-admin`, `buttons.css` pinta los elementos con clase `button`: fondo, borde, sombra, altura mínima, `line-height`, margen y un anillo de foco en `:focus`. `forms.css` además ajusta los `button`. El snippet repone esas propiedades en el botón de cerrar.

El selector es `button.sjb-toast__cerrar` dentro de `.sjb-toast`. Gana a `.wp-core-ui .button` y, en `:focus`, a `.wp-core-ui .button:focus`, sin `!important`.

El texto es plano y el snippet no genera enlaces. Aun así, `a[href]` dentro de `.sjb-toast` recupera el color del texto, por si el proyecto mete un enlace en la tarjeta. Ese selector es (0, 1, 2) y gana a `.wp-core-ui a` (0, 1, 1), sin `!important`.

Los contenedores llevan `pointer-events: none` y cada toast `pointer-events: auto`, así el hueco entre avisos no bloquea los clics de la página, tampoco los de la barra.

## Limitaciones

- El texto es texto plano. Las etiquetas HTML se ven tal cual: no se interpretan.
- No hay persistencia. Al cambiar de página los toasts desaparecen. No se guardan en ningún sitio.
- No hay límite de toasts apilados. Si no caben en la ventana, se salen. No hay scroll interno ni animación al recolocarse.
- El contenedor de una posición se crea al primer uso y se queda aunque se vacíe.
- El botón de cerrar dice «Cerrar» y no se puede cambiar. Escape no cierra. No hay atajos del tipo `sjbToast.exito()`.
- En el escritorio, el toast queda por encima de la barra de administración y los de arriba pueden taparla. No se reserva su altura.
- Dos versiones distintas en la misma página: gana la que se carga primero.
- Hace falta un navegador actual (`matchMedia`, `animationend`). No hay polyfill ni prefijos. La primera llamada tiene que llegar con `document.body` ya creado.
- Los iconos son caracteres (✓, ×, !, i), no imágenes. El color del glifo es fijo.
