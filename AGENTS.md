# AGENTS.md — prototipo

> **Léelo antes de explorar el código.**  
> Root: `/home/penpot/prototipo`  
> Remoto: `git@github.com:Kaldeera/playmotiv.cloud.v5.prototypes.git`  
> Detalle: [`ARCHITECTURE.md`](./ARCHITECTURE.md) · Árbol: [`tree`](./tree)

## 1. Qué es este proyecto

Monorepo alineado con el modelo [shadcn monorepo](https://ui.shadcn.com/docs/monorepo) + arquitectura propia:

- **Tokens CSS en runtime** (`apps/tokens/`) — cambiar marca/tema **sin** rebuild (`#ds-tokens`)
- **Assets** (`apps/assets/{images,video,audio}/`)
- **UI** `@prototipos/ui` — catálogo shadcn/Radix vía CLI; custom solo si hace falta
- **Apps** estáticas bajo Caddy: `https://penpot.poeticsoft.com/prototipo/{app}/`
- **Sin** `npm run dev` como flujo oficial (build → Caddy)

## 2. Mapa de carpetas

| Ruta | Rol |
|------|-----|
| `packages/ui/` | `@prototipos/ui` (layout shadcn monorepo) |
| `packages/ui/src/components/` | Componentes shadcn (`button.tsx`, …) |
| `packages/ui/src/components/custom/` | Propios (p. ej. `panel`) |
| `packages/ui/src/styles/globals.css` | `@theme` + base (sin valores de marca) |
| `packages/ui/components.json` | CLI shadcn del paquete UI |
| `src/c` … `src/m` | Apps workspace + `components.json` |
| `apps/tokens/*.css` | Presets intercambiables (valores) |
| `apps/{a…i}/` | Builds servidos por Caddy |
| `src/g/public/bootstrap/` | JSON runtime (se copia a `apps/g/bootstrap/`) |
| `src/g/tree` | Mapa archivo → función de la app G |
| `docs/13-arquitectura-frontend.md` | Spec V5 Player (referencia de sync) |

## 3. Apps

| App | URL | Notas |
|-----|-----|--------|
| **a** / **b** | `/prototipo/a/` `/b/` | Tailwind a pelo; tokens runtime |
| **c** | `/prototipo/c/` | `@prototipos/ui/components/…` |
| **d** | `/prototipo/d/` | Panel custom + Table + assets |
| **e** | `/prototipo/e/` | Árbol anidado solo shadcn/Radix |
| **f** | `/prototipo/f/` | TanStack Router + code splitting (plano + `/p/$program`) |
| **g** | `/prototipo/g/` | Bootstrap JSON + ExperiencePack; rutas → `pack.screens` |
| **h** | `/prototipo/h/` | TanStack Query + loaders `ensureQueryData` + mock API JSON |
| **i** | `/prototipo/i/` | Motion, View Transitions, dotLottie, Rive, canvas-confetti |
| **j** | `/prototipo/j/` | Trophy UI (racha, insignias, oficio, ranking) + Query + JSON |
| **k** | `/prototipo/k/` | Player 0.0.1. Rutas ensambladas en runtime desde JSON. Dos tenants |
| **l** | `/prototipo/l/` | Lienzo a pantalla completa para efectos (shader, three.js, pixi) |
| **m** | `/prototipo/m/` | Lienzo Zdog. `zdog-b` mandala, `zdog-a` el modelo de la guía |

### Sync con `docs/13` (estado)

| Hecho | App / dónde |
|-------|-------------|
| Tokens runtime / marca | a–i (`#ds-tokens`) |
| Design system shadcn | `@prototipos/ui` |
| Imágenes semánticas | d |
| Split por ruta (plano + anidado) | f |
| Pack lazy `import()` + screens | g |
| Bootstrap JSON (packId, tokens, theme, nav, features) sin rebuild | g (`apps/g/bootstrap/programs.json`) |
| Query + loaders `ensureQueryData` + query keys + invalidate | h (`apps/h/api/*.json`) |
| Motion, View Transitions, Lottie/Rive, confetti | i (`src/i/tree`) |
| Trophy UI (streak, milestone, points, leaderboard) | j (`src/j/tree`, JSON en `apps/j/api/`) |
| Player 0.0.1 + árbol de rutas desde JSON (dos tenants) | k (`src/k/tree`, JSON en `apps/k/tenants/`) |
| Lienzo de efectos (`clouds-*`, `net-a`, `via-a` shader, `via-b` Infinite Lights) | l (`src/l/tree`, `components/custom/`) |
| Lienzo Zdog (`ZdogA` guía, `ZdogB` mandala) | m (`src/m/tree`, `components/custom/`) |

**Siguiente sync (pendiente):** tema/IconSet completo · player-kit · host módulos (`kind → import()`).

## 4. Reglas duras

1. **UI = shadcn/Radix.** Añadir con CLI (ver §6). Custom solo en `components/custom/` si no hay equivalente.
2. **No** hardcodear marca (ni hex ni URLs de assets) en componentes.
3. **Valores** de look → `apps/tokens/*.css` + `<link id="ds-tokens">`.  
   **Puente** Tailwind → `packages/ui/src/styles/globals.css` (apps c–h lo importan).  
   No meter `:root { --primary: … }` en el globals del paquete.
4. Apps c–l: `@import "@prototipos/ui/globals.css"` + `@source "../../packages/ui/src"`.
5. Imports de UI (docs monorepo):
   ```ts
   import { Button } from "@prototipos/ui/components/button";
   import { cn } from "@prototipos/ui/lib/utils";
   ```
6. Tras editar `src/` o `packages/ui/` → `npm run build:*`. Solo tokens/assets **o** JSON en `apps/g/bootstrap/` / `apps/h/api/` → no rebuild.
7. Validar en URL Caddy. No secretos en git.

## 5. Comandos

```bash
cd /home/penpot/prototipo
npm install
npm run build:c    # → apps/c/
npm run build:d
npm run build:e
npm run build:f    # TanStack Router (genera routeTree + chunks)
npm run build:g    # ExperiencePack lazy + rutas anidadas
npm run build:h    # TanStack Query + mock API
npm run build:i    # Motion + View Transitions + Lottie/Rive + confetti
npm run build:j    # Trophy UI + Query + JSON de onboarding
npm run build:k    # Player: router JSON en runtime + dos tenants
npm run build:l    # Lienzo de shaders (WebGL2)
npm run build      # a…l

# Añadir componente shadcn al paquete UI:
cd packages/ui && npx shadcn@latest add button

# O desde una app (enruta ui → packages/ui):
cd src/k && npx shadcn@latest add button

sudo bash scripts/configure-caddy.sh   # solo si cambian rutas
```

## 6. Checklist: nuevo componente

1. ¿Existe en [shadcn/ui](https://ui.shadcn.com/docs/components) o en un registro (`@trophy`)? → `npx shadcn@latest add <nombre>` (desde `packages/ui` o `src/c`…`src/m`).
2. Cae en `packages/ui/src/components/`.
3. Custom → `packages/ui/src/components/custom/`; justificar.
4. Rebuild apps consumidoras.

## 7. Anti-patrones

| Evitar | Hacer |
|--------|--------|
| Reinventar clones “shadcn-style” | `shadcn add` / registry |
| `:root` de marca en `globals.css` del UI | `apps/tokens` + `#ds-tokens` |
| `import from "@prototipos/ui"` (barril) | `@prototipos/ui/components/button` |
| Custom dentro de `components/` suelto | `components/custom/` |
| `@source` en apps a/b | Solo c–l |
| Inventar rutas desde el JSON bootstrap | Solo claves del catálogo fijo (§4.2) |
