---
name: sjb-sync-equipos
description: Genera o actualiza el SYNC-README.md del proyecto abierto para trabajarlo en dos equipos, oficina y casa, con CLAUDE.md común y CLAUDE.local.md de cada equipo. Usar al sincronizar un proyecto entre oficina y casa, al pedir un SYNC-README, o al cambiar de equipo.
---

# Sincronizar entre equipos (SJB)

Escribe o actualiza `SYNC-README.md` en la raíz del proyecto abierto. El documento dice qué va en git, qué no, qué estructura hace falta en cada equipo y qué hacer al pasar de uno a otro.

Solo analiza y escribe ese fichero. No sincroniza, no importa, no copia, no hace commit ni push. Los dos ficheros de instrucciones de abajo solo se crean si faltan y el usuario acepta.

Responde en español.

## Equipos conocidos

| Usuario | Equipo | Proyectos | Snippets |
|---|---|---|---|
| `cancrexo` | Casa | `/home/cancrexo/webproyects` | `/home/cancrexo/webproyects/00-SNIPPETS-IA` |
| `tecnico` | Oficina (en el documento, «Trabajo») | `/home/tecnico/_Dani/_MyWebs` | `/home/tecnico/_Dani/_MyWebs/SNIPPETS-IA` |

Averigua el equipo con el usuario del sistema y la ruta absoluta del proyecto. Los dos tienen que concordar. Si el usuario no es uno de estos, o la ruta no cuadra con el usuario, no inventes el equipo: este puesto es «este equipo» y el otro queda como `<pendiente>`.

La ruta del otro equipo no se deduce del nombre del proyecto. Solo se rellena si ya está escrita en `SYNC-README.md` o en `CLAUDE.md`. Si no, la celda es `<pendiente>`.

## Instrucciones del proyecto

En la raíz hay siempre este esquema. El `SYNC-README.md` lo recoge aunque los ficheros aún no existan.

- `CLAUDE.md`: instrucciones comunes a los dos equipos, con las rutas de los dos. Se copia de un equipo a otro. Si está dentro de un repositorio, viaja con git; si no, se copia a mano. Si una ruta cambia, se actualiza aquí y en `SYNC-README.md`.
- `CLAUDE.local.md`: datos y credenciales de ese equipo. No se copia, no va a git y cada equipo crea el suyo.

Si falta uno de los dos, propón crearlo y espera. No lo escribas en el mismo turno salvo que en este encargo el usuario ya haya dicho que sí. Crea solo los que acepte. Si el fichero ya existe, no lo reescribas.

Al crear `CLAUDE.md`, basta con el nombre del proyecto, una frase de que es común y se copia, la tabla de rutas (las mismas reglas que en `SYNC-README.md`) y un apunte de que los secretos están en `CLAUDE.local.md`.

Al crear `CLAUDE.local.md`, no inventes credenciales. La contraseña, el token o la clave quedan como `<rellenar>`. Si la config ya dice el nombre de la base, el host o el usuario, puedes ponerlos; la contraseña no, aunque la hayas leído. Si no hay ninguna credencial identificada, una sola línea: credenciales de este equipo, `<rellenar>`.

Si la ruta de `CLAUDE.local.md` cae dentro de un repositorio, comprueba con `git check-ignore` si está ignorado, exista ya el fichero o no. Si no lo está, avísalo en la respuesta y deja una casilla en pendientes. No cambies el `.gitignore` salvo que el usuario lo pida.

## Análisis, solo lectura

Raíz del documento: la carpeta del proyecto abierto. Si hay varias, la que nombre el usuario. Ahí se escribe `SYNC-README.md`.

Puedes leer el árbol, `CLAUDE.md`, `.gitignore` y la configuración. De un fichero de credenciales quédate solo con el nombre de la base, el host y el usuario. No copies contraseñas, sales, tokens ni claves al documento ni a la respuesta. Si no hace falta abrir ese fichero, no lo abras: basta con anotar que existe.

Comandos que terminan solos, y solo para leer:

- Usuario y ruta: `whoami` y `pwd`.
- Repositorios: busca directorios `.git` dentro del proyecto, sin seguir enlaces y sin entrar en `node_modules` ni `vendor`.
- En cada repositorio: `git remote -v`, `git branch -vv`, `git status -sb`. Lee su `.gitignore`.
- Ignorados: resume carpetas y tipos (`git status --ignored --short` o `git check-ignore`). No pegues listados largos. Comprueba aparte `CLAUDE.local.md`, como dice la sección anterior.
- Fuera de git: carpetas de la raíz que no pertenecen a ningún repositorio.

Mira también, si existen en este proyecto:

- Base de datos: motor y nombre, por `wp-config.php`, `.env`, Docker o la config del framework. No lances el import ni el export.
- Ficheros subidos: `uploads/`, medios u otras carpetas de archivos de usuario, y si están en el árbol de trabajo o solo en el docroot.
- Configuración local con credenciales: nombre del fichero (`wp-config.php`, `.env`, `CLAUDE.local.md` y equivalentes). No su contenido secreto.
- Copia a un servidor web: scripts o notas de rsync y, en este equipo, la carpeta servida si está escrita en el proyecto o en la config del sitio. No copies nada a `/var/www`, `/var/vhost` ni a otro docroot.

No arranques servidores ni procesos que se queden corriendo. No modifiques la base de datos. Una consulta `SELECT` solo si hace falta para saber el nombre de la base, y sin imprimir secretos.

Al describir el proyecto, omite la carpeta de ajustes de Visual Studio Code. Su nombre no debe aparecer en `SYNC-README.md`.

## Qué escribir

Un solo `SYNC-README.md` en la raíz. Sin front matter. Solo las secciones que este proyecto necesite. Títulos y orden, cuando apliquen:

1. `# Sincronizar <nombre> entre los dos equipos` y una frase de para qué es el fichero.
2. `## Rutas de cada equipo`. Tabla con columnas «Trabajo (usuario `tecnico`)» y «Casa (usuario `cancrexo`)». Filas útiles: raíz, carpeta del servidor, docroot, biblioteca de snippets (solo si el proyecto la usa) y URL local. La columna de este equipo lleva rutas reales. La otra, lo ya escrito a mano o `<pendiente>`.
3. `## Estructura de la raíz del proyecto`. Árbol corto, el mismo que debe haber en los dos equipos. Incluye siempre `CLAUDE.md` (instrucciones comunes y rutas de los dos equipos) y `CLAUDE.local.md` (credenciales de este equipo; no sale de él). Marca lo demás que sea propio de cada equipo, como las copias de la base. No inventes otras carpetas.
4. `## Qué va en git`. Tabla: repositorio, carpeta, remoto, rama con upstream y qué incluye. Si la raíz no es un repositorio, dilo. Lo que está en git se lleva con `git push` y `git pull`. Si `CLAUDE.md` está en un repositorio, la tabla lo dice. `CLAUDE.local.md` no entra en esta tabla. El remoto del otro equipo, si aquí cambia el alias del host y allí no consta, es `<pendiente>`.
5. `## Qué no va en git y cómo se lleva`. Tabla: qué, dónde, cómo se sincroniza y nota. Filas siempre, además de lo que haya detectado (base, subidas, núcleo, plugins, otras credenciales, material grande, chats, este mismo fichero):
    - `CLAUDE.md`, en la raíz. Con el repositorio si está dentro de uno; si no, copia a mano. Instrucciones comunes y rutas de los dos equipos.
    - `CLAUDE.local.md`, en la raíz. No se copia. Cada equipo crea el suyo. Nunca en git, en la nube ni de un equipo a otro.
    Los demás ficheros de credenciales tampoco se copian.
6. `## Del área de trabajo al servidor (en cada equipo)`. Solo si el proyecto se copia a un docroot. Di qué se copia y qué se excluye.
7. `## Al cambiar de equipo`, con `### En el equipo que dejas` y `### En el equipo al que llegas`. Casillas `- [ ]` de los pasos que aplican y, siempre, estas:
    - Al dejar el equipo: `CLAUDE.md`, si ha cambiado. Si está en un repositorio, va en su commit y su push; si no, se copia a mano. `CLAUDE.local.md` no se lleva.
    - Al llegar: `CLAUDE.md`, con `git pull` si está en el repositorio, o la copia traída a mano si no. `CLAUDE.local.md` no se copia; si en este equipo no existe, se crea aquí.
    En los comandos de ejemplo usa `<raíz>`, `<docroot>` y `<fichero>`; las rutas concretas están en la tabla.
8. `## Pendiente de comprobar`. Cada `<pendiente>` y cada dato que no hayas podido verificar, con casilla. Lo comprobado en este equipo puede marcarse `[x]` con la fecha de hoy (`AAAA-MM-DD`).

Reglas que el documento tiene que decir, en la sección donde encajen. No abras una sección solo para repetirlas:

- Nunca escribas una contraseña. Esos ficheros no van a git ni se copian de un equipo a otro.
- Antes de importar la base de datos, exporta una copia de la base de destino.
- Antes de un rsync, compara con el destino: el rsync pisa lo que haya allí aunque sea más nuevo.

Si no hay base de datos, no escribas el paso de importar. Si no hay copia al servidor, no escribas el rsync.

## Si el fichero ya existe

Léelo entero antes de tocar nada. Contrasta cada dato con el análisis.

En la respuesta, explica las diferencias: qué decía el fichero y qué hay ahora en el proyecto. En el fichero, conserva lo escrito a mano: notas, fechas, casillas marcadas, rutas rellenadas y apartados que haya añadido una persona. Si dudas de si una línea es manual, se queda.

Corrige un dato generado que el análisis desmienta. No borres un `<pendiente>` que alguien haya sustituido por una ruta. No crees un segundo `SYNC-README.md`. No reescribas un `CLAUDE.md` o un `CLAUDE.local.md` que ya exista. Si en el documento hay una contraseña, quítala y dilo en la respuesta.

## Prohibido

- Ejecutar la sincronización: rsync, scp, `wp db export`, `wp db import`, mysqldump, copiar al docroot, commit, push o pull.
- Inventar rutas, remotos, nombres de base o URLs del otro equipo.
- Volcar secretos. En un `CLAUDE.local.md` nuevo la contraseña es `<rellenar>`.
- Crear `CLAUDE.md` o `CLAUDE.local.md` sin un sí del usuario en este encargo.
- Reescribir esos dos ficheros si ya existen, o tocar el `.gitignore` por tu cuenta.
- Nombrar en el documento la carpeta de ajustes de Visual Studio Code.
- Crear el enlace de esta skill en `~/.claude`: lo instala la persona.

## Respuesta

Di la ruta de `SYNC-README.md`, el equipo detectado, si faltan `CLAUDE.md` o `CLAUDE.local.md` y si `CLAUDE.local.md` está ignorado. Lista los pendientes. El commit lo hace el usuario.
