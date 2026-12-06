# Guía de instalación para el equipo

> **Actualización 2026-12-06:** Vercel está apagado. Para trabajar solo necesitas las partes 1 a 5 (cuentas, programas, proyecto, Claude Code y Obsidian). La parte 6 (clave `MCP_TOKEN`) ya no hace falta salvo que corras el MCP local. Guía actual: `docs/Guia-workflow-github.pdf`.

Tiempo estimado: 30 a 40 minutos por persona. Hazlo **antes** del sábado 17:30.
Los pasos sirven para Windows; cuando en Mac cambia algo, está indicado con 🍎.

---

## Parte 0. Lo que hace Miguel (dueño del repo)

1. Invitar a cada integrante al repo en GitHub: github.com/miguevillanueva67/hack-infra-futuro → **Settings** → **Collaborators** → **Add people** → su usuario de GitHub.
2. Compartir la clave de Firecrawl **por mensaje privado** (nunca en un grupo, en notas ni en GitHub). Otra opción: que cada uno cree su propia cuenta gratis en firecrawl.dev.
3. Compartir la clave del MCP (`MCP_TOKEN`) **por mensaje privado**.
4. ✅ Hecho (2026-12-05): Vercel quedó en **Standard Protection**; la dirección principal es pública y el MCP pide clave.

---

## Parte 1. Cuentas (10 min)

| Cuenta | Dónde | Nota |
|---|---|---|
| GitHub | github.com → Sign up | Envía tu usuario a Miguel para que te invite. |
| Claude | claude.ai | Necesitas un plan que incluya Claude Code (Pro o superior). |
| Firecrawl (opcional) | firecrawl.dev | Solo si no usas la clave de Miguel. |
| Vercel | No es necesaria | Se publica sola al subir cambios a `main`. |

Después de que Miguel te invite, **acepta la invitación** en el correo que te envía GitHub (o en github.com/notifications).

---

## Parte 2. Programas a instalar (15 min)

Instálalos en este orden. En todos: Siguiente → Siguiente → Finalizar, dejando las opciones por defecto.

1. **App de escritorio de Claude**: claude.ai/download. Inicia sesión con tu cuenta.
2. **Git**: git-scm.com/download/win
   🍎 Mac: abre Terminal y escribe `git --version`. Si no está, macOS ofrece instalarlo; acepta.
3. **Node.js (versión LTS)**: nodejs.org → botón **LTS**.
4. **Claude Code de terminal** (opcional; la pestaña **Code** de la app ya sirve):
   - Abre **PowerShell** (tecla Windows → escribe PowerShell → Enter) y pega:
     `irm https://claude.ai/install.ps1 | iex`
   - 🍎 Mac (Terminal): `curl -fsSL https://claude.ai/install.sh | bash`
   - Cierra y vuelve a abrir PowerShell, y escribe `claude --version`.
   - **Si dice que no encuentra `claude`** (le pasó a Miguel): pega esto en PowerShell, ciérralo y ábrelo de nuevo:
     `[Environment]::SetEnvironmentVariable('Path', [Environment]::GetEnvironmentVariable('Path','User') + ";$env:USERPROFILE\.local\bin", 'User')`

**Comprobar:** en PowerShell escribe `git --version` y `node -v`. Ambos deben mostrar un número.

---

## Parte 3. Bajar el proyecto (5 min)

En PowerShell, pega una línea a la vez y presiona Enter después de cada una:

```
cd $HOME\Documents
git clone https://github.com/miguevillanueva67/hack-infra-futuro
cd hack-infra-futuro
npm install
copy .env.example .env.local
```
🍎 Mac: usa `cd ~/Documents` y `cp .env.example .env.local`.

- Si se abre una ventana "Connect to GitHub", elige **Sign in with your browser** e inicia sesión.
- Abre el archivo `.env.local` con el Bloc de notas, pega la clave después de `FIRECRAWL_API_KEY=` y guarda. **Este archivo nunca se sube a GitHub.**

---

## Parte 4. Abrir el proyecto con Claude Code (2 min)

- **Opción app (recomendada):** app de Claude → pestaña **Code** → elige la carpeta `Documents\hack-infra-futuro`.
- **Opción terminal:** en PowerShell, `cd $HOME\Documents\hack-infra-futuro` y luego `claude`. La primera vez inicia sesión en el navegador.

**Primera prueba:** escríbele a Claude "levanta la app". Luego abre http://localhost:3000 en tu navegador. Debe aparecer "Gobierno listo para agentes".

Atajos que ya entiende (skills del equipo):
- "trae los últimos cambios" / "guarda y sube mis notas"
- "publica" (sube a GitHub y Vercel publica)
- "agrega una herramienta al MCP que haga…"
- "esto no funciona, simplifica"

---

## Parte 5. Obsidian (opcional, recomendado para el rol de negocio/pitch) (5 min)

Obsidian sirve para leer y escribir las notas del equipo con una interfaz cómoda. Claude Code lee las mismas notas, así que todos trabajan con el mismo contexto.

1. Descarga Obsidian en obsidian.md e instálalo (es gratis).
2. Ábrelo → **Open folder as vault** → elige la carpeta `Documents\hack-infra-futuro\notas`.
3. Empieza por la nota **Inicio**.

Reglas para no pisarnos:
- **Antes** de escribir: pídele a Claude "trae los últimos cambios".
- **Después** de escribir: pídele "guarda y sube mis notas".
- No edites la misma nota que otra persona al mismo tiempo. Si pasa, Claude deja ambas versiones y avisa.
- Nunca escribas claves en las notas.

No necesitas Obsidian Sync (es de pago): las notas se sincronizan por GitHub.

---

## Parte 6. Conectarte al MCP del equipo (2 min)

El proyecto ya trae la conexión (archivo `.mcp.json`). Solo falta tu copia de la clave.

1. Abre **PowerShell**, pega esta línea cambiando `PEGA_LA_CLAVE` por la clave que te mandó Miguel, y presiona Enter:
   `[Environment]::SetEnvironmentVariable('MCP_TOKEN', 'PEGA_LA_CLAVE', 'User')`
   - 🍎 Mac (Terminal): `echo 'export MCP_TOKEN="PEGA_LA_CLAVE"' >> ~/.zshrc`, y abre Claude Code desde una Terminal nueva.
2. Cierra Claude Code por completo y vuelve a abrirlo en la carpeta del proyecto.
3. Cuando pregunte si confías en el servidor MCP **gobierno**, acepta.
4. Prueba: "usa el MCP gobierno y muéstrame las notas del equipo".

El MCP publicado muestra las notas de la última versión subida a GitHub. Para escribir notas, usa Obsidian o Claude Code y luego "guarda y sube mis notas".

---

## Parte 7. Conectores opcionales en Claude

- **ElevenLabs** (si hacemos demo por voz): claude.ai → Settings → Connectors → ElevenLabs → Connect.
- **Firecrawl** para investigar páginas desde el chat: no es necesario, porque el proyecto ya lo usa por código.

---

## Checklist final (marca todo antes de llegar)

- [ ] Acepté la invitación de GitHub al repo.
- [ ] `git --version` y `node -v` muestran números.
- [ ] La carpeta `Documents\hack-infra-futuro` existe y `npm install` terminó sin errores.
- [ ] `.env.local` tiene la clave de Firecrawl.
- [ ] Configuré `MCP_TOKEN` (Parte 6) y Claude Code muestra las notas con el MCP **gobierno**.
- [ ] Claude Code abre la carpeta y "levanta la app" muestra la página en localhost:3000.
- [ ] (Opcional) Obsidian abre la bóveda `notas`.
- [ ] Computador cargado y con cargador para 24 horas.

¿Algo falla? Dile a Claude Code exactamente qué mensaje de error aparece. Si no se resuelve en 20 minutos, pide ayuda al equipo.
