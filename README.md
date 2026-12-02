# prototipo

UI `@prototipos/ui` (shadcn monorepo), tokens CSS dinámicos, assets, apps vía Caddy.

**Onboarding:** [`AGENTS.md`](./AGENTS.md) · [`ARCHITECTURE.md`](./ARCHITECTURE.md) · [`tree`](./tree).

## Prompt para agentes

```text
Trabajas en /home/penpot/prototipo
(remoto: git@github.com:Kaldeera/playmotiv.cloud.v5.prototypes.git).

ANTES: lee AGENTS.md → ARCHITECTURE.md → tree.

Modelo:
- apps/tokens/*.css = look runtime (#ds-tokens); sin rebuild al cambiar preset
- packages/ui = shadcn monorepo (#imports, exports, globals.css solo @theme)
- Import: @prototipos/ui/components/button (no barril)
- Custom solo en packages/ui/src/components/custom/
- src/{app}/ fuente → apps/{app}/ build Caddy
- Flujo: npm run build[:a|b|c|d|e|f|g|h|i|j] → https://penpot.poeticsoft.com/prototipo/{app}/
- Apps c–j: @import "@prototipos/ui/globals.css" + @source packages/ui
- App f: TanStack Router (file-based, autoCodeSplitting, nested /p/$program)
- App g: bootstrap JSON + ExperiencePack (essential|journey) → pack.screens
- App h: TanStack Query + loaders ensureQueryData + mock API JSON
- App i: Motion + View Transitions + dotLottie + Rive + canvas-confetti
- App j: Trophy UI (racha, insignias, oficio, ranking) + Query + JSON
- Sin rebuild: apps/g/bootstrap/*.json · apps/h/api/**/*.json · apps/j/api/**/*.json
- shadcn add: cd packages/ui && npx shadcn@latest add <nombre>
- Detalle: src/g/tree · src/h/tree · src/i/tree · src/j/tree · Spec: docs/13-arquitectura-frontend.md

Tarea:
<…>

Al terminar: ficheros tocados, rebuild/Caddy, commit/push.
```

## Apps

| App | URL | Notas |
|-----|-----|--------|
| a / b | …/prototipo/a/ …/b/ | Tailwind; tokens runtime |
| c | …/prototipo/c/ | `@prototipos/ui/components/…` |
| d | …/prototipo/d/ | Panel + Table + imagen semántica |
| e | …/prototipo/e/ | Árbol anidado (Collapsible, etc.) |
| f | …/prototipo/f/ | TanStack Router + lazy routes anidadas |
| g | …/prototipo/g/ | Bootstrap JSON + packs lazy + screens |
| h | …/prototipo/h/ | TanStack Query + ensureQueryData |
| i | …/prototipo/i/ | Motion, View Transitions, Lottie, Rive, confetti |
| j | …/prototipo/j/ | Trophy UI + Query + JSON de onboarding |
| m | …/prototipo/m/ | Lienzo Zdog |

## Comandos

```bash
cd /home/penpot/prototipo
npm install
npm run build
cd packages/ui && npx shadcn@latest add card
sudo bash scripts/configure-caddy.sh   # solo si cambian rutas
```
