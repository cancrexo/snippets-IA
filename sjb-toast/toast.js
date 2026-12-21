/*
 * sjb-toast
 * Avisos toast de éxito, error, aviso e info.
 * Una sola función pública, sjbToast, para pegarla en el JS del proyecto.
 * Autor: Daniel "Cancrexo" Prol <cancrexo@gmail.com>
 * Fecha: 2026-12-21
 */

window.sjbToast = window.sjbToast || (() => {
    const tiposValidos = ['exito', 'error', 'aviso', 'info'];
    const posicionesValidas = [
        'arriba-izquierda',
        'arriba-centro',
        'arriba-derecha',
        'medio-izquierda',
        'centro',
        'medio-derecha',
        'abajo-izquierda',
        'abajo-centro',
        'abajo-derecha'
    ];
    const iconos = {
        exito: '✓',
        error: '×',
        aviso: '!',
        info: 'i'
    };
    const contenedores = {};

    /* Un contenedor fijo por posición. Se crea al primer uso y se reutiliza. */
    const obtenerContenedor = (posicion) => {
        const existente = contenedores[posicion];
        if (existente && document.body.contains(existente)) {
            return existente;
        }

        const contenedor = document.createElement('div');
        contenedor.className = 'sjb-toast__contenedor sjb-toast__contenedor--' + posicion;
        document.body.appendChild(contenedor);
        contenedores[posicion] = contenedor;
        return contenedor;
    };

    return (entrada) => {
        const opciones = typeof entrada === 'string'
            ? { texto: entrada }
            : (entrada && typeof entrada === 'object' ? entrada : {});

        const titulo = String(opciones.titulo ?? '');
        const texto = String(opciones.texto ?? '');
        const tipo = tiposValidos.includes(opciones.tipo) ? opciones.tipo : 'exito';
        const posicion = posicionesValidas.includes(opciones.posicion)
            ? opciones.posicion
            : 'abajo-derecha';
        const duracionPedida = opciones.duracion;
        const duracion = typeof duracionPedida === 'number'
            && Number.isFinite(duracionPedida)
            && duracionPedida >= 0
            ? duracionPedida
            : 5000;

        const toast = document.createElement('div');
        toast.className = 'sjb-toast sjb-toast--' + tipo;
        toast.setAttribute('role', tipo === 'error' ? 'alert' : 'status');

        const icono = document.createElement('span');
        icono.className = 'sjb-toast__icono';
        icono.setAttribute('aria-hidden', 'true');
        icono.textContent = iconos[tipo];
        toast.appendChild(icono);

        if (titulo !== '' || texto !== '') {
            const cuerpo = document.createElement('div');
            cuerpo.className = 'sjb-toast__cuerpo';

            if (titulo !== '') {
                const encabezado = document.createElement('p');
                encabezado.className = 'sjb-toast__titulo';
                encabezado.textContent = titulo;
                cuerpo.appendChild(encabezado);
            }

            if (texto !== '') {
                const parrafo = document.createElement('p');
                parrafo.className = 'sjb-toast__texto';
                parrafo.textContent = texto;
                cuerpo.appendChild(parrafo);
            }

            toast.appendChild(cuerpo);
        }

        const boton = document.createElement('button');
        boton.type = 'button';
        boton.className = 'sjb-toast__cerrar';
        boton.setAttribute('aria-label', 'Cerrar');
        boton.textContent = '×';
        toast.appendChild(boton);

        const contenedor = obtenerContenedor(posicion);
        /*
         * Arriba: el nuevo queda el primero, junto al borde superior.
         * Abajo y medio: al final. En abajo, junto al borde inferior.
         * En medio, debajo de los anteriores, dentro del grupo centrado.
         */
        if (posicion.startsWith('arriba-')) {
            contenedor.insertBefore(toast, contenedor.firstChild);
        } else {
            contenedor.appendChild(toast);
        }

        let restante = duracion;
        let marca = 0;
        let temporizador = 0;
        let encima = false;
        let dentro = false;
        let activo = true;

        const cerrar = () => {
            if (!activo) {
                return;
            }
            activo = false;
            if (temporizador !== 0) {
                window.clearTimeout(temporizador);
                temporizador = 0;
            }

            /*
             * Con movimiento reducido no hay animación, así que animationend
             * no llega. Se quita ya. Si no, al terminar la salida.
             */
            const reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            if (reducir) {
                toast.remove();
                return;
            }

            toast.classList.add('sjb-toast--saliendo');
            toast.addEventListener('animationend', (evento) => {
                if (evento.animationName !== 'sjb-toast-salida') {
                    return;
                }
                toast.remove();
            });
            /* 1 s, por encima de los 0,15 s de la salida, por si animationend no llega. */
            window.setTimeout(() => {
                toast.remove();
            }, 1000);
        };

        /*
         * Pausa el tiempo mientras el ratón está encima o hay foco dentro,
         * y lo reanuda al salir. Imprescindible: lo usan cuatro listeners.
         */
        const colocarReloj = () => {
            if (!activo || duracion === 0) {
                return;
            }

            const retener = encima || dentro;
            if (retener) {
                if (temporizador !== 0) {
                    window.clearTimeout(temporizador);
                    temporizador = 0;
                    restante -= Date.now() - marca;
                    if (restante < 0) {
                        restante = 0;
                    }
                }
                return;
            }

            if (temporizador !== 0) {
                return;
            }
            if (restante <= 0) {
                cerrar();
                return;
            }

            marca = Date.now();
            temporizador = window.setTimeout(() => {
                temporizador = 0;
                cerrar();
            }, restante);
        };

        boton.addEventListener('click', cerrar);

        if (duracion > 0) {
            toast.addEventListener('mouseenter', () => {
                encima = true;
                colocarReloj();
            });
            toast.addEventListener('mouseleave', () => {
                encima = false;
                colocarReloj();
            });
            toast.addEventListener('focusin', () => {
                dentro = true;
                colocarReloj();
            });
            toast.addEventListener('focusout', (evento) => {
                if (toast.contains(evento.relatedTarget)) {
                    return;
                }
                dentro = false;
                colocarReloj();
            });
            colocarReloj();
        }

        return cerrar;
    };
})();
