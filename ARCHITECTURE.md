# ARCHITECTURE.md — prototipo

Documento de arquitectura para humanos y agentes. Complementa [`AGENTS.md`](./AGENTS.md).

## 1. Visión

```text
Varias apps (HTML + JS estáticos)
  ×  varios presets de tokens (CSS runtime)
    ×  assets estáticos compartidos (images / video / audio)
      ×  una librería UI (@prototipos/ui)
  →  Caddy en penpot.poeticsoft.com/prototipo/…
```

Separación clave:

| Cambia… | Dónde | ¿Rebuild app? |
|---------|--------|----------------|
| Marca / colores / dark values / URLs de imagen de look | `apps/tokens/*.css` | No |
| Ficheros de imagen/vídeo/audio compartidos | `apps/assets/**` | No |
| Componentes / pantallas / utilidades Tailwind usadas | `packages/ui`, `src/{app}` | Sí (`npm run build:*`) |

## 2. Capas del design system

```text
1. Primitivos     --brand-500, --asset-panel, --space-4, --font-family-sans, --radii-md
2. Semánticos     --primary, --background, --image-panel, --panel-foreground, …  (contrato shadcn + extensiones)
3. Theme dark     .dark { --primary: …; --image-panel: …; }
4. @theme inline  --color-primary / --background-image-panel → utilidades bg-primary / bg-panel
5. Tailwind       clases en JSX / componentes
6. Radix          comportamiento a11y (Dialog, Label, Slot, …)
7. shadcn-style   wrappers en @prototipos/ui (código nuestro, no dependencia opaca)
8. Apps           eligen preset + componen pantallas
```

### 2.1 Primitivos vs semánticos

- **Primitivo:** valor de marca (`--brand-500`, `--asset-panel: url(…)`). No se usa en componentes de producto.
- **Semántico:** rol de UI (`--primary`, `--image-panel`). Los componentes solo hablan semántico.
- Un theme/preset **remapea** semánticos → primitivos (o literales), sin tocar React.

### 2.2 Por qué no “optimizar” semánticos solo en `--color-*`

Se adopta el **contrato shadcn**: variables runtime `--primary`, y puente:

```css
@theme inline {
  --color-primary: var(--primary);
}
```

Así `bg-primary` / componentes shadcn no rozan con nombres inventados.

## 3. Tokens (`apps/tokens/`)

### 3.1 Ubicación

Viven bajo **`apps/tokens/`** (no en `packages/`) para ser **ficheros estáticos servibles** por Caddy en `/prototipo/tokens/`.

Presets de prueba:

| Fichero | Primary aproximado |
|---------|-------------------|
| `a-a.css` | azul |
| `a-b.css` | violeta |
| `b-a.css` | verde |
| `b-b.css` | rosa |

### 3.2 Contenido de cada preset

Cada `*.css` incluye:

1. **Primitivos** (`:root`) — color, space, typo, radii  
2. **Semánticos light** (`:root`) — contrato shadcn  
3. **`.dark`** — remap de semánticos  

**No** incluyen `@theme inline` (eso se compila en `main.css` de cada app).

### 3.3 Contrato semántico mínimo (shadcn)

Debe existir en todo preset (light + overrides dark):

```text
--background, --foreground
--card, --card-foreground
--popover, --popover-foreground
--primary, --primary-foreground
--secondary, --secondary-foreground
--muted, --muted-foreground
--accent, --accent-foreground
--destructive, --destructive-foreground
--border, --input, --ring
--radius
--chart-1 … --chart-5
--sidebar, --sidebar-foreground, --sidebar-primary, …
```

Más primitivos: `--space-*`, `--font-family-sans`, `--font-size-*`, `--radii-*`.

Extensión Panel / imagen:

```text
--asset-panel, --asset-panel-dark
--image-panel, --panel-foreground
```

Puente: `packages/ui/src/styles/globals.css` (`@theme` + radius scale `calc`).

### 3.4 Carga en runtime

En el `index.html` de cada app (fuente y build):

```html
<link id="ds-tokens" rel="stylesheet" href="/prototipo/tokens/a-a.css" />
```

Cambio manual / futuro router:

```js
document.getElementById("ds-tokens").href = "/prototipo/tokens/b-a.css";
```

Dark:

```js
document.documentElement.classList.toggle("dark", true);
```

**Orden:** el link de tokens debe cargarse **antes** (o al menos estar disponible cuando) se apliquen las utilidades que usan `var(--primary)`, etc. En el HTML generado, tokens van en `<head>` junto a `main.css`.

### 3.5 Assets compartidos (`apps/assets/`)

Misma idea que tokens: ficheros **estáticos servibles**, no empaquetados en el bundle de cada app.

```text
apps/assets/
  images/   → /prototipo/assets/images/…
  video/    → /prototipo/assets/video/…   (reservado)
  audio/    → /prototipo/assets/audio/…   (reservado)
```

| Tipo | Dónde | Cómo se consume |
|------|--------|-----------------|
| Imagen de **look** (superficie, hero de marca) | `apps/assets/images/` + URL en tokens | `--image-panel` / `bg-panel` |
| Imagen/vídeo/audio de **contenido** | misma carpeta tipada | props `src` / JS con URL absoluta |

No meter paths de marca en componentes de `@prototipos/ui`. Cambiar el SVG/WebP o el `url()` del preset **no** requiere rebuild.

### 3.6 Tokens y router (SPA)

Hoy el cambio es **manual** (selector en la demo). Cuando haya router:

- Tema **global**: fijar `#ds-tokens` al boot (+ `localStorage`); el router no lo toca.
- Tema **por ruta**: en el efecto de `location.pathname`, llamar al mismo `setTokens(id)`.
- Anti-FOUC: script mínimo en `<head>` que lea preferencia **antes** de React.

## 4. Build (Vite + Tailwind 4)

### 4.1 Flujo

```text
src/{app}/          (fuente + index.html + vite.config + index.css)
        │  npm run build:{app}
        ▼
apps/{app}/
  index.html        (conserva #ds-tokens; apunta a main.js / main.css)
  main.js
  main.css          (utilidades Tailwind + @theme bridge)
```

No hay servidor de desarrollo en el flujo oficial.

### 4.2 `vite.config.ts` (patrón)

- `root`: directorio de la app (`src/{app}`)
- `base`: `"/prototipo/{app}/"`
- `build.outDir`: `"../../apps/{app}"`
- `emptyOutDir: true` (no borra `apps/tokens/`: está fuera)
- Nombres fijos: `main.js`, `main.css`

### 4.3 `index.css` de cada app

**Apps c–l** (usan UI):

```css
@import "tailwindcss";
@import "@prototipos/ui/globals.css"; /* @theme + base; sin valores de marca */
@source "../../packages/ui/src";
```

**Apps a/b** (sin UI): `@theme` local equivalente; mismos tokens runtime vía `#ds-tokens`.

### 4.4 Escaneo Tailwind / `@source`

- Tailwind **no** genera todas las utilidades del mundo: solo las que encuentra en ficheros escaneados.
- En este monorepo, el plugin Vite **no** bastó para ver clases dentro de `packages/ui` solo por `import`.
- Por eso las apps que usan la librería declaran `@source "../../packages/ui/src"`.
- Efecto: el CSS de esa app incluye utilidades de **todos** los componentes bajo `packages/ui/src` (hoy el set es pequeño). Si la librería crece mucho, valorar `@source` por subcarpetas o CSS empaquetado por la propia UI.

### 4.5 Qué NO va en el bundle

El fichero de preset (`a-a.css`, …) se referencia por URL absoluta `/prototipo/tokens/…`. Vite avisa en build que “doesn't exist at build time” — es **esperado**; se resuelve en runtime vía Caddy.

## 5. UI — `@prototipos/ui` (shadcn monorepo)

Alineado con [Monorepo](https://ui.shadcn.com/docs/monorepo), [components.json](https://ui.shadcn.com/docs/components-json), [package imports](https://ui.shadcn.com/docs/package-imports), [theming](https://ui.shadcn.com/docs/theming).

**Diferencia consciente:** los *valores* de tema no viven en `globals.css` del paquete; viven en `apps/tokens/*.css` para poder intercambiar presets en runtime.

### 5.1 Layout del paquete

```text
packages/ui/
  components.json       aliases #components / #lib (CLI)
  package.json          imports #… + exports ./components/* ./lib/* ./globals.css
  src/
    components/         button.tsx, card.tsx, …  (destino shadcn add)
      custom/           panel.tsx (excepción)
    hooks/
    lib/utils.ts
    styles/globals.css  @theme + @custom-variant dark + @layer base
```

Workspaces npm: `packages/*`, `src/c`…`src/l` (cada uno con `components.json`).

### 5.4 App F — TanStack Router

- File-based: `src/f/routes/` — plano (`index`, `ranking`, `profile`, `self-eval`) + anidado `p/$program/` (`route`, `index`, `journey`, `rankings/$ranking`)
- Plugin Vite `tanstackRouter({ autoCodeSplitting: true })` → chunks por ruta **y por nivel** (layout padre ≠ hijo)
- `createRouter({ basepath: "/prototipo/f" })` bajo Caddy
- Tokens/dark siguen en `__root` (shell); no van al chunk de cada sección
- Espejo ligero de §4.2 del doc de arquitectura frontend (`/p/$program/…`)
- Entry/CSS hasheados (`assets/main-[hash].js`) para evitar caché de `main.js` fijo

### 5.5 App G — ExperiencePack (lazy) + bootstrap JSON

- Misma base de router que F (`/p/$program/…`)
- `public/bootstrap/programs.json` → servido en `/prototipo/g/bootstrap/programs.json` (dato runtime)
- `bootstrap/load.ts` hace `fetch` (packId, tokens, theme.lexicon, navigation, features); sin caché en memoria en el prototipo
- `bootstrap/ConfigStrip.tsx` deja visible la config aplicada (packId, tokens, theme, nav léxico, features)
- `packs/registry.ts`: `essential` / `journey` vía `import()` (§5.1 fila Pack)
- Loader de `/p/$program`: JSON → `loadPack()` + `applyTokensPreset` + `resolveNav`
- Rutas hijas **no** pintan UI propia: `pack.screens.*`; tagline/labels vienen del JSON
- `features.rankings: false` (p. ej. espacio) oculta el ítem de nav sin tocar código del pack
- Editar `apps/g/bootstrap/programs.json` + recargar = personalizar **sin** rebuild
- Mapa local: [`src/g/tree`](./src/g/tree) · Spec: [`docs/13-arquitectura-frontend.md`](./docs/13-arquitectura-frontend.md)
- URL: `/prototipo/g/`

### 5.6 App H — TanStack Query + loaders

- `QueryClient` en `Router` context + `QueryClientProvider`
- Loaders: `context.queryClient.ensureQueryData(queryOptions…)` (§4.1)
- Pantallas: `useSuspenseQuery` (sin waterfall; datos ya en cache)
- `api/keys.ts` query keys por dominio; `api/queries.ts` con `queryOptions`
- Mock API: `public/api/**/*.json` → `/prototipo/h/api/…` (editar `apps/h/api/` sin rebuild)
- Ranking: botón `invalidateQueries` → refetch
- `defaultPreload: "intent"` (hover precarga)
- Mapa: [`src/h/tree`](./src/h/tree) · URL: `/prototipo/h/`

### 5.8 App I — laboratorio de animación

Ensayo de [docs/13 §8](./docs/13-arquitectura-frontend.md), no el player:

- Tres rutas: `/` lista (Motion `layout` + diálogo), `/paneles` (panel, tabla, diálogo, view transition interna), `/celebrar` (cola de celebraciones)
- `defaultViewTransition` del router con tipos `route` / `forward` / `back`. Sin API, el shell anima el outlet con Motion
- `hero-player`: la fila de Ana y el panel de `/paneles` comparten nombre de view transition
- dotLottie y Rive entran con `import()` al abrir su celebración; confetti, con `import()` al dispararla
- `prefers-reduced-motion` apaga transiciones, confetti y los reproductores
- Mapa: [`src/i/tree`](./src/i/tree) · URL: `/prototipo/i/`

### 5.9 App J — Trophy UI

Catálogo [Trophy](https://ui.trophy.so/docs/components) instalado en `@prototipos/ui` (registro `@trophy` en `components.json`). La app no reimplementa los bloques: los compone en un onboarding de diseño y storytelling.

- Misma base que H: TanStack Router + Query, `ensureQueryData`, `public/api/**/*.json` → `/prototipo/j/api/…`
- Rutas: `/` y `/p/$program/{racha,insignias,puntos,rankings}`
- Editar `apps/j/api/` + «Recargar JSON» = cambiar el relato sin rebuild
- Mapa: [`src/j/tree`](./src/j/tree) · URL: `/prototipo/j/`

### 5.10 App K — Player, rutas desde JSON

Player 0.0.1 (dock abajo). El árbol no está en ficheros de ruta: al arrancar se descarga `tenants/{id}.json`, se aplica el preset de `#ds-tokens` y `buildDynamicRouteTree` crea las rutas con `lazyRouteComponent`. Cada pantalla del registro es un chunk; el navegador solo pide las que el JSON nombra.

- Dos tenants: `norte` (`a-a`, dock completo, quiz) y `sur` (`b-a`, sin quiz, puntos ni avisos)
- El conmutador recarga `?tenant=` y vuelve a crear el router
- Contenido en `public/content/**` → `/prototipo/k/content/…` (editar `apps/k/` sin rebuild)
- El quiz es el único flujo con estado. No hay `beforeLoad`
- Mapa: [`src/k/tree`](./src/k/tree) · URL: `/prototipo/k/`

### 5.11 App L — lienzo de efectos

Un lienzo a pantalla completa. No hay router: los botones cambian el efecto y dejan `?efecto=` en la URL.

- `CloudsA` (`clouds-a.tsx`): terreno volumétrico. El puntero gira la cámara.
- `CloudsB` (`clouds-b.tsx`): [CLOUDS de Vanta](https://github.com/tengbao/vanta/blob/master/src/vanta.clouds.js) (Teng Bao, MIT). Volumen con nivel de detalle. El puntero mueve la cámara alrededor y la mirada también deriva sola.
- `NetA` (`net-a.tsx`): red de puntos. El puntero desplaza las capas (`u_mouse`).
- `ViaA` (`via-a.tsx`): vía en shader. El puntero la dirige (`u_steer`): a los lados gira, arriba acelera.
- `ViaB` (`via-b.tsx`): carretera de luces extraída de [Infinite Lights](https://github.com/Anemolo/Infinite-Lights) (Anemolo / Codrops). Three.js r109 y postprocessing 6.8.5. Mantener pulsado acelera. Cada efecto lleva su gesto. Al desmontar suelta el contexto: el navegador solo admite unos pocos.
- El color del efecto vive en el shader. El contenedor solo usa tokens semánticos (`bg-background`, `text-muted-foreground`).
- En `clouds-a` el buffer se recorta a 320 px en el lado largo: el march no cabe a resolución nativa. `clouds-b` dibuja a un tercio de la densidad de píxeles, como Vanta (`scale` 3, 12 en móvil). `net-a` y `via-a` se dibujan a píxeles de pantalla, hasta 1920 en el lado largo. En un hueco pequeño el canvas ya es menor y no llega al tope. `clouds-b` y `via-b` se cargan al elegirlos, así Three.js no entra en el primer paquete.
- En `clouds-a`, `net-a` y `via-a` el puntero, o las flechas con el foco, vuelve al centro al salir. `clouds-a` gira la cámara; `clouds-b` mueve la cámara alrededor de las nubes y la deja donde está; `net-a` desplaza la red; `via-a` dirige la vía.
- `prefers-reduced-motion` deja el tiempo quieto. El giro del puntero sigue.
- Three.js, Pixi u otro shader entran como otro componente custom y se montan en el mismo lienzo.
- Mapa: [`src/l/tree`](./src/l/tree) · URL: `/prototipo/l/`

### 5.12 App M — Zdog

Un lienzo a pantalla completa para ensayar [Zdog](https://zzz.dog/getting-started) (David DeSandro, MIT). No hay router.

- `ZdogA` (`zdog-a.tsx`): el modelo de la guía. Un `Ellipse` delante (`translate.z` positivo) y un `Rect` detrás.
- `ZdogB` (`zdog-b.tsx`): mandala. Cada pétalo es un `Ellipse` de dos cuartos colgado de un `Anchor` girado en Z. Varias coronas se inclinan en X y se separan en Z. El centro es un `Hemisphere`, con aros, radios (`Shape`) y cuentas. Un `Group` con `updateSort` ordena la profundidad.
- Los dos usan `Illustration` sobre un `canvas`, `zoom` según el lado corto, `dragRotate` y `updateRenderGraph` en cada frame. `?modelo=` elige cuál.
- El arrastre gira la escena y detiene el giro automático. `resize` mide el lienzo y multiplica el buffer por `devicePixelRatio`.
- El color del modelo es el del ejemplo. El contenedor usa `bg-background`.
- Mapa: [`src/m/tree`](./src/m/tree) · URL: `/prototipo/m/`

### 5.7 Sync con docs/13 (checkpoint)

Cubierto: tokens/marca · UI shadcn · assets · router split · pack lazy · bootstrap JSON · Query/loaders · laboratorio de animación (app i) · superficies Trophy de racha, insignias, puntos y ranking (app j) · Player 0.0.1 con el árbol de rutas leído de JSON (app k) · lienzo de efectos WebGL (app l).  
Pendiente: IconSet/tema completo · player-kit · registro módulos actividad.

### 5.2 Consumo en apps

```tsx
import { Button } from "@prototipos/ui/components/button";
import { cn } from "@prototipos/ui/lib/utils";
import { Panel } from "@prototipos/ui/components/custom/panel";
```

```bash
cd packages/ui && npx shadcn@latest add button
# o: cd src/c|d|e|f|g && npx shadcn@latest add button
```

### 5.3 Componentes

| Componente | Ruta | Notas |
|------------|------|--------|
| Button, Input, Label, Card, Dialog, Table | `components/` | Catálogo shadcn |
| Badge, Breadcrumb, Checkbox, Collapsible, DropdownMenu, ScrollArea, Separator | `components/` | Catálogo shadcn (App E) |
| Alert, Progress, RadioGroup | `components/` | Catálogo shadcn (App K) |
| Streak*, Milestone*, Points*, Leaderboard* | `components/` | Registro Trophy (App J) |
| Panel | `components/custom/` | Custom; `bg-panel` (App D) |
| CloudsA, CloudsB, NetA, ViaA, ViaB | `components/custom/` | Custom; cada efecto con su gesto. ViaB es Infinite Lights (App L) |
| ZdogA, ZdogB | `components/custom/` | Custom; guía y mandala Zdog (App M) |
| cn | `lib/utils` | |

La app elige el preset (`#ds-tokens`); la UI no conoce `a-a` / `brand-500`.

## 6. Caddy y hosting

### 6.1 Dominio

`https://penpot.poeticsoft.com`

Penpot (producto) sigue en el `handle` por defecto → `127.0.0.1:9001`.  
Los prototipos son `handle_path` **antes** de ese proxy.

### 6.2 Rutas

| Path | Root disco |
|------|------------|
| `/prototipo/` | `/home/penpot/prototipo/apps/index.html` |
| `/prototipo/tokens/*` | `/home/penpot/prototipo/apps/tokens` |
| `/prototipo/assets/*` | `/home/penpot/prototipo/apps/assets` |
| `/prototipo/a/*` | `/home/penpot/prototipo/apps/a` |
| `/prototipo/b/*` | `/home/penpot/prototipo/apps/b` |
| `/prototipo/c/*` | `/home/penpot/prototipo/apps/c` |
| `/prototipo/d/*` | `/home/penpot/prototipo/apps/d` |
| `/prototipo/e/*` | `/home/penpot/prototipo/apps/e` |
| `/prototipo/f/*` | `/home/penpot/prototipo/apps/f` |
| `/prototipo/g/*` | `/home/penpot/prototipo/apps/g` |
| `/prototipo/h/*` | `/home/penpot/prototipo/apps/h` |
| `/prototipo/i/*` | `/home/penpot/prototipo/apps/i` |
| `/prototipo/j/*` | `/home/penpot/prototipo/apps/j` |
| `/prototipo/k/*` | `/home/penpot/prototipo/apps/k` |
| `/prototipo/l/*` | `/home/penpot/prototipo/apps/l` |

Script: `scripts/configure-caddy.sh` (reescribe el bloque `penpot.poeticsoft.com` del Caddyfile y hace `systemctl reload caddy`).

### 6.3 Permisos

El proceso Caddy corre como usuario `caddy`.  
`/home/penpot` debe permitir **traverse** (p.ej. `711`); si está en `700`, las apps devuelven **403**.

### 6.4 SPA

Cada app usa `try_files {path} /index.html` por si en el futuro hay rutas client-side.

## 7. Git

- Remoto: `origin` → `git@github.com:Kaldeera/playmotiv.cloud.v5.prototypes.git`
- En este host: SSH con `~/.ssh/id_ed25519_github` y `core.sshCommand = ssh -F ~/.ssh/config` (evita un problema de permisos del ssh_config del sistema).
- Se versionan también los **builds** en `apps/{a…l}/` para que Caddy sirva tras clone/pull sin obligatoriedad de build inmediato (igual conviene rebuild tras cambios de fuente).
- `src/f|g|h|i/routeTree.gen.ts` lo genera el plugin de TanStack en build; conviene versionarlo tras el `build:*` correspondiente.
- `node_modules/` está en `.gitignore`.

## 8. Decisiones conscientes (y alternativas aparcadas)

| Decisión | Motivo |
|----------|--------|
| Tokens en `apps/tokens`, no en `packages/` | Servir CSS runtime sin publicar un paquete npm de tokens |
| Assets en `apps/assets/{images,video,audio}` | Compartidos multi-app; tipados; swap vía URL en tokens sin rebuild |
| Layout shadcn monorepo (`#imports`, exports, components.json por workspace) | CLI `add` fiable |
| Valores de tema en `apps/tokens`, no en `globals.css` del UI | Presets intercambiables sin rebuild |
| Sin `npm run dev` oficial | Un solo entorno de verdad: Caddy + build |
| `@source` de `packages/ui/src` en apps C/D | CSS de componentes completo |
| Builds committed | Prototipos servidos desde disco en este servidor |

Alternativas futuras (no implementadas): CSS de utilidades generado una sola vez por la librería UI; presets por marca con naming más semántico (`brand-acme.css`); registro shadcn CLI; tema por ruta con router.

## 9. Diagrama mental de una request (App D / Panel)

```text
Browser
  GET /prototipo/d/
    → apps/d/index.html
       → link /prototipo/tokens/a-b.css
            (--asset-panel → url(/prototipo/assets/images/panel-a-b.svg)
             --image-panel → var(--asset-panel))
       → link /prototipo/d/main.css
            ( .bg-panel { background-image: var(--image-panel) } )
       → script /prototipo/d/main.js       (React + Panel)
  GET /prototipo/assets/images/panel-a-b.svg
    → apps/assets/images/panel-a-b.svg
  Usuario cambia preset / dark
    → solo cambia #ds-tokens o classList .dark
    → misma UI, otra imagen
```
