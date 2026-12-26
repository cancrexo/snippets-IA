# sjb-sync-equipos

Skill de Claude Code. En el proyecto que esté abierto, escribe o actualiza `SYNC-README.md`: rutas de oficina y casa, qué va en git, qué no y cómo se lleva, y las casillas al cambiar de equipo.

Deja siempre el mismo esquema en la raíz. `CLAUDE.md` son las instrucciones comunes, con las rutas de los dos equipos: se copia entre equipos, a mano si no está en un repositorio. `CLAUDE.local.md` son los datos y las credenciales de ese equipo: no se copia, no va a git y cada equipo crea el suyo. Si falta alguno, la skill lo propone y solo lo crea cuando el usuario acepta. Las contraseñas quedan como `<rellenar>`. Si `CLAUDE.local.md` cae dentro de un repositorio y no está ignorado, avisa.

No sincroniza nada. No copia ficheros, no toca la base de datos y no hace commit. Es Markdown con instrucciones; no lleva scripts.

## Instalación

En cada equipo, un enlace simbólico desde `~/.claude/skills/sjb-sync-equipos` a esta carpeta. No se copia la skill al proyecto ni a `~/.claude`.

Casa (usuario `cancrexo`):

```bash
mkdir -p ~/.claude/skills
ln -s /home/cancrexo/webproyects/00-SNIPPETS-IA/sjb-sync-equipos ~/.claude/skills/sjb-sync-equipos
```

Oficina (usuario `tecnico`):

```bash
mkdir -p ~/.claude/skills
ln -s /home/tecnico/_Dani/_MyWebs/SNIPPETS-IA/sjb-sync-equipos ~/.claude/skills/sjb-sync-equipos
```

Hace falta tener este repositorio en ese equipo. Claude Code carga la skill por el nombre de la carpeta enlazada.

## Limitaciones

- Solo conoce los usuarios `cancrexo` (casa) y `tecnico` (oficina). Otro usuario queda sin equipo asignado.
- No ve el disco del otro equipo. Lo que no esté ya escrito en `SYNC-README.md` o en `CLAUDE.md` queda como `<pendiente>`. No inventa rutas.
- No mete contraseñas en el documento ni en un `CLAUDE.local.md` nuevo: ahí queda `<rellenar>`. Ese fichero no va a git ni se copia entre equipos. `CLAUDE.md` sí se copia.
- No crea `CLAUDE.md` ni `CLAUDE.local.md` hasta que el usuario lo acepte, y no reescribe los que ya existen. Si `CLAUDE.local.md` no está ignorado, solo avisa.
- No ejecuta exportaciones, imports, rsync, copias al servidor, commits ni push. Quien cambia de equipo hace esos pasos.
- No nombra la carpeta de ajustes de Visual Studio Code.
- Un `SYNC-README.md` por proyecto, en su raíz. Si ya existía, conserva lo escrito a mano.
