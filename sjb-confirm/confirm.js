/*
 * sjb-confirm
 * Confirmación con promesa sobre el <dialog> nativo.
 * Una sola función pública, sjbConfirm, para pegarla en el JS del proyecto.
 * Autor: Daniel "Cancrexo" Prol <cancrexo@gmail.com>
 * Fecha: 2026-12-11
 */

window.sjbConfirm = window.sjbConfirm || (() => {
    /* Una sola cadena: la siguiente llamada espera a que cierre el diálogo anterior. */
    let cola = Promise.resolve();
    let contador = 0;

    return (entrada) => {
        const opciones = typeof entrada === 'string'
            ? { texto: entrada }
            : (entrada && typeof entrada === 'object' ? entrada : {});

        const titulo = String(opciones.titulo ?? '');
        const texto = String(opciones.texto ?? '');
        const aceptar = String(opciones.aceptar ?? '') || 'Aceptar';
        const cancelar = String(opciones.cancelar ?? '') || 'Cancelar';
        const peligro = opciones.peligro === true;

        const tarea = cola.then(() => new Promise((resolver) => {
            contador += 1;
            const id = 'sjb-confirm-' + contador;
            const previo = document.activeElement;

            const dialogo = document.createElement('dialog');
            dialogo.className = 'sjb-confirm';

            const caja = document.createElement('div');
            caja.className = 'sjb-confirm__caja';

            if (titulo !== '') {
                const encabezado = document.createElement('h2');
                encabezado.className = 'sjb-confirm__titulo';
                encabezado.id = id + '-titulo';
                encabezado.textContent = titulo;
                caja.appendChild(encabezado);
                dialogo.setAttribute('aria-labelledby', encabezado.id);
            }

            if (texto !== '') {
                const parrafo = document.createElement('p');
                parrafo.className = 'sjb-confirm__texto';
                parrafo.id = id + '-texto';
                parrafo.textContent = texto;
                caja.appendChild(parrafo);
                /* Sin título, el texto es el nombre. Con título, solo la descripción. */
                if (titulo === '') {
                    dialogo.setAttribute('aria-labelledby', parrafo.id);
                } else {
                    dialogo.setAttribute('aria-describedby', parrafo.id);
                }
            }

            const formulario = document.createElement('form');
            formulario.className = 'sjb-confirm__botones';
            /* method="dialog": el value del botón pulsado pasa a returnValue. */
            formulario.setAttribute('method', 'dialog');

            const botonCancelar = document.createElement('button');
            botonCancelar.type = 'submit';
            botonCancelar.value = 'cancelar';
            botonCancelar.className = 'sjb-confirm__boton sjb-confirm__boton--cancelar';
            botonCancelar.textContent = cancelar;

            const botonAceptar = document.createElement('button');
            botonAceptar.type = 'submit';
            botonAceptar.value = 'aceptar';
            botonAceptar.className = 'sjb-confirm__boton sjb-confirm__boton--aceptar'
                + (peligro ? ' sjb-confirm__boton--peligro' : '');
            botonAceptar.textContent = aceptar;

            /* autofocus: el navegador enfoca ese botón al abrir. Enter lo pulsa, sin listener propio. */
            if (peligro) {
                botonCancelar.autofocus = true;
            } else {
                botonAceptar.autofocus = true;
            }

            formulario.appendChild(botonCancelar);
            formulario.appendChild(botonAceptar);
            caja.appendChild(formulario);
            dialogo.appendChild(caja);

            /* Solo cierra si el botón se pulsó y se soltó en el propio dialog. */
            let pulsadoEnFondo = false;

            dialogo.addEventListener('mousedown', (evento) => {
                pulsadoEnFondo = evento.target === dialogo;
            });

            dialogo.addEventListener('click', (evento) => {
                if (pulsadoEnFondo && evento.target === dialogo) {
                    dialogo.close();
                }
            });

            dialogo.addEventListener('close', () => {
                const aceptado = dialogo.returnValue === 'aceptar';
                dialogo.remove();
                if (previo && typeof previo.focus === 'function' && document.contains(previo)) {
                    previo.focus();
                }
                resolver(aceptado);
            }, { once: true });

            document.body.appendChild(dialogo);
            try {
                dialogo.showModal();
            } catch (error) {
                dialogo.remove();
                throw error;
            }
        }));

        /* Un fallo no deja la cola parada: la llamada que venga detrás sigue. */
        cola = tarea.then(() => {}, () => {});
        return tarea;
    };
})();
