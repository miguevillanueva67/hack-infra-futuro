# Mapa del proyecto

Resumen de todo lo que dejamos listo antes del hackatón, cómo funciona cada pieza y cómo se usa.

## La idea en una frase
Dejamos una **caja de herramientas** lista: el sábado elegimos el problema y solo construimos encima, sin perder tiempo configurando.

## El mapa

```mermaid
flowchart LR
    subgraph PC["💻 Tu computador"]
        CC["Claude Code<br/>(ícono del escritorio)"]
        OB["Obsidian<br/>(lee notas/)"]
        LOCAL["Proyecto en<br/>Documentos/hack-infra-futuro"]
        ENV[".env.local<br/>(claves, solo aquí)"]
    end
    subgraph NUBE["☁️ Internet"]
        GH["GitHub (privado)<br/>código + notas"]
        VC["Vercel (privado)<br/>app publicada"]
        MCP["Servidor MCP<br/>/api/mcp"]
        FC["Firecrawl<br/>buscar y leer webs"]
        CR["Croma<br/>datos de gobierno<br/>(clave en el evento)"]
        EL["ElevenLabs<br/>voz (opcional)"]
    end
    CC -- "edita" --> LOCAL
    OB -- "edita" --> LOCAL
    ENV --- LOCAL
    LOCAL -- "guarda y sube" --> GH
    GH -- "publica solo" --> VC
    VC --> MCP
    MCP --> FC
    MCP -. "pendiente" .-> CR
    EL -. "puede usar" .-> MCP
```

## Cada pieza: qué es, para qué sirve y dónde está

| Pieza | Qué es | Para qué sirve en el hackatón | Dónde está |
|---|---|---|---|
| **GitHub** | Donde se guarda el código y las notas, con historial. | Todo el equipo trabaja sobre lo mismo. | github.com/miguevillanueva67/hack-infra-futuro (privado) |
| **Vercel** | Servicio que publica la app en internet. | Cada vez que se sube algo a GitHub, Vercel lo publica solo en 1 a 2 minutos. | hack-infra-futuro-gamma.vercel.app (privado: solo con tu sesión de Vercel) |
| **App web** | Página hecha con Next.js. | Aquí irá la parte visual de la demo, si la necesitamos. | `app/page.tsx` |
| **Servidor MCP** | Un "enchufe estándar" que cualquier agente de IA puede usar. | **Es el corazón del desafío**: infraestructura que los agentes pueden usar. | `app/api/mcp/route.ts` |
| **Firecrawl** | Servicio que busca y lee páginas web. | Le da al MCP información pública de sitios .gob.cl. Ya funciona. | Herramientas `buscar_web` y `leer_pagina` |
| **Croma** | API de datos de gobierno del track. | Datos oficiales para el MCP. Falta la clave (se obtiene en el evento). | Herramienta `consultar_croma` (lista para conectar) |
| **ElevenLabs** | Voz con IA. | Opcional: demo donde le hablas a un agente que usa nuestro MCP. | Conector en Claude |
| **Claude Code** | Claude trabajando directo sobre el proyecto. | Es quien programa: tú le pides en español y él construye. | Ícono "Claude Code - Hackatón" o pestaña Code |
| **CLAUDE.md** | Instrucciones para Claude. | Claude sabe quiénes somos, que no programamos y que la prioridad es que la demo funcione. | Raíz del proyecto |
| **Skills** | Atajos que Claude entiende. | "publica", "trae los últimos cambios", "agrega una herramienta al MCP", "simplifica". | `.claude/skills/` |
| **Notas / Obsidian** | La memoria compartida del equipo. | Idea, decisiones, avances y pitch. Claude las lee antes de trabajar. | `notas/` (esta bóveda) |
| **.env.local** | Archivo con las claves secretas. | Que el proyecto funcione en tu PC sin publicar claves. | Solo en tu PC; nunca se sube |

## Cómo fluye el trabajo el día del hackatón
1. **Antes de empezar:** a Claude Code, "trae los últimos cambios".
2. **Construir:** "agrega una herramienta al MCP que…" o "cambia la página para que…".
3. **Probar en tu PC:** "levanta la app" y abre http://localhost:3000.
4. **Publicar:** "publica". Queda en Vercel en 1 a 2 minutos.
5. **Anotar:** "guarda y sube mis notas" (avances y decisiones).
6. **Si algo falla más de 20 minutos:** "simplifica".

## Seguridad y privacidad
- El repo es privado. La app en Vercel es privada (Deployment Protection: All Deployments).
- **Para la demo:** si un agente externo (ElevenLabs, Claude con conector) o los jueces deben entrar, desactiva la protección en Vercel → Settings → Deployment Protection, y actívala de nuevo al terminar. Opcional: crear `MCP_TOKEN` en Vercel para que el MCP pida contraseña.
- Las claves solo van en `.env.local` y en Vercel. Nunca en notas, chats grupales ni GitHub.

## Estado
- ✅ Cuentas: GitHub, Vercel, Firecrawl, ElevenLabs (conector).
- ✅ Repo, app y MCP publicados y probados (búsqueda real en gob.cl).
- ✅ Tu PC: Git, Node.js, proyecto instalado, Claude Code con ícono, Obsidian.
- ✅ Notas: [[Ideas]], [[Pitch]], [[Equipo y horario]], [[Guía de instalación del equipo]].
- ⏳ Pendiente: clave de Croma (en el evento), invitar al equipo al repo, elegir la idea el sábado a las 17:30.
