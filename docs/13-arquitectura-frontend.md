# V5 · Arquitectura de front-end: Player, Studio y Console

**Estado:** propuesta para validación · **Fecha:** 2026-10-02 · **Revisado:** 2026-11-05
**Relacionado:** [02 Arquitectura](./02-arquitectura-v5.md) · [04 §4 Módulos de actividad](./04-api-y-modulos.md) · [05 Aplicaciones](./05-aplicaciones.md) · [09 Entorno de desarrollo](./09-entorno-de-desarrollo.md) · [Visual Direction](./UI_UX/Visual%20Direction.md) · [experiencia-de-usuario-ia](./UI_UX/experiencia-de-usuario-ia.md)

---

## 1. Resumen de decisiones

| Tema                     | Decisión                                                                                                                                                                                                                                  | Motivo                                                                                                                                                              |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tipo de aplicación       | **SPA + PWA** servidas como estáticos desde S3 + CloudFront, para las tres apps                                                                                                                                                           | Apps autenticadas, sin SEO; coste casi nulo, caché en CDN, PWA instalable y shell offline                                                                           |
| Framework                | **React 19 + TypeScript + Vite**                                                                                                                                                                                                          | Continuidad con el equipo; ecosistema; build rápido                                                                                                                 |
| Router                   | **TanStack Router** (rutas por fichero, tipadas, con loaders)                                                                                                                                                                             | Parámetros y *search params* validados con Zod, code-splitting por ruta, integración nativa con TanStack Query y camino directo a TanStack Start si se necesita SSR |
| URLs                     | **Slugs legibles** en lugar de ids (`/p/espacio/u/marte`): generados desde el título, editables, únicos en su ámbito y con alias que redirigen al cambiarlos. La API sigue usando ids y `key` (§4.4)                                      | Enlaces comprensibles y compartibles sin acoplar la URL a los contratos de datos                                                                                    |
| SSR                      | **No en V5.0**; el router elegido permite adoptar **TanStack Start** más adelante sin reescribir rutas (§6)                                                                                                                               | El beneficio real (primer pintado en móvil lento, páginas públicas compartibles) no compensa todavía el coste de servidores y complejidad                           |
| Datos                    | **TanStack Query** + cliente de API generado desde OpenAPI; **Zustand** solo para estado de UI; WebSocket para invalidar en tiempo real                                                                                                   | Una caché de servidor única; sin Redux                                                                                                                              |
| Carga de componentes     | **Code-splitting estático** (imports dinámicos dentro del monorepo) por ruta, por pack de experiencia y por módulo de actividad. **Sin Module Federation** en V5.0 (§5)                                                                   | Seguridad (CSP estricta), versiones coherentes, sin inyección de scripts como el `componentloader` de V4                                                            |
| UI                       | **Design tokens** → variables CSS + **Tailwind** + primitivas **Radix** (vía shadcn/ui) + variantes con `cva`                                                                                                                             | Un sistema, dos expresiones (Player experiencial, Studio operativo)                                                                                                 |
| Temas                    | **Temas como datos** (léxico, iconos, imágenes, superficies) sobre cualquier pack; los widgets no escriben sustantivos de dominio ni importan iconos concretos (§3.5)                                                                     | Partidas tematizadas (Tour, Gran Premio…) sin fork por cliente ni pasar a Immersive                                                                                 |
| Animación                | **Motion** (antes Framer Motion) para UI; **View Transitions** para cambios de pantalla; **Lottie/dotLottie** y **Rive** para animaciones de diseño; **canvas-confetti** para celebraciones; **WebGL** (PixiJS) solo en el pack Immersive | Cada herramienta donde rinde; todo respeta `prefers-reduced-motion`                                                                                                 |
| Medios                   | Imágenes con variantes responsive generadas al subir; vídeo propio en **HLS** (MediaConvert) o Vimeo/YouTube detrás de un mismo componente; todo privado por workspace con URLs firmadas                                                  | Rendimiento en móviles de gama baja y aislamiento entre clientes                                                                                                    |
| Autenticación en cliente | OAuth 2.0 + PKCE con Cognito; *access token* en memoria; *refresh token* en cookie `httpOnly` emitida por la API (patrón BFF ligero)                                                                                                      | Ningún token persistente accesible desde JavaScript                                                                                                                 |

---



## 2. Visión general de las tres apps

```
packages/                                         apps/
├── ui/              design system: tokens,       ├── player/   PWA del jugador (y vista ligera de manager)
│                    primitivas, motion           ├── studio/   herramienta de trabajo por roles
├── api-client/      cliente tipado + hooks Query ├── console/  panel interno de Playmotiv
├── domain/          esquemas Zod compartidos     └── login/    acceso con marca del workspace
├── i18n/            catálogos ICU por namespace
├── player-kit/      widgets de dominio del jugador (XP, ranking, unidad, actividad, premio…)
├── content/         DocumentRenderer + bloques
├── packs/
│   ├── essential/   pack de experiencia (layout, pantallas, motion)
│   ├── journey/
│   └── immersive/
└── modules/<kind>/  cada módulo de actividad: /player, /studio, /server
```

Las tres apps comparten `ui`, `api-client`, `domain` e `i18n`. El Player añade `player-kit`, `packs` y la parte `/player` de los módulos. Studio añade la parte `/studio` de los módulos y los editores.

---



## 3. Modelo de componentes del Player



### 3.1 Capas

```
┌──────────────────────────────────────────────────────────────────────────┐
│ 1. RUNTIME (apps/player)                                                 │
│    bootstrap · sesión · tenant y marca · i18n · QueryClient · realtime    │
│    error boundaries · telemetría · service worker · cola de celebraciones │
├──────────────────────────────────────────────────────────────────────────┤
│ 2. PACK DE EXPERIENCIA (packages/packs/*)                                │
│    layout (chrome) · navegación · composición de cada pantalla · motion   │
├──────────────────────────────────────────────────────────────────────────┤
│ 3. PANTALLAS (rutas)  home · journey · unit · activity · rankings ·      │
│    rewards · profile · team · content · copilot · notifications           │
├──────────────────────────────────────────────────────────────────────────┤
│ 4. WIDGETS DE DOMINIO (packages/player-kit)                              │
│    lógica: hooks headless · presentación: variantes por pack              │
├───────────────────────────────┬──────────────────────────────────────────┤
│ 5. HOST DE MÓDULOS             │ 6. RENDERIZADOR DE CONTENIDO            │
│    quiz · content · video ·    │    bloques → componentes; el bloque      │
│    evidence · recognition…     │    `activity` monta un módulo en línea   │
├───────────────────────────────┴──────────────────────────────────────────┤
│ 7. DESIGN SYSTEM (packages/ui)  tokens · primitivas Radix · Motion        │
├──────────────────────────────────────────────────────────────────────────┤
│ 8. DATOS (packages/api-client)  cliente OpenAPI · hooks Query · WebSocket │
└──────────────────────────────────────────────────────────────────────────┘
```

| Capa                  | Responsabilidad                                                                                                                                                                                                                                                                     | Regla                                                                         |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| 1. Runtime            | Arranque (`/me/programs/{id}` devuelve definición filtrada, estado, pack, tema resuelto y tokens), sesión, inyección de tokens de marca como variables CSS, idioma, conexión WebSocket, límites de error por pantalla y por módulo, telemetría de uso, cola de celebraciones (§8.4) | No conoce clientes ni packs concretos                                         |
| 2. Pack               | Implementa la interfaz `ExperiencePack` (§3.2): layout, navegación, qué widgets componen cada pantalla y en qué variante, preset de animación, assets propios                                                                                                                       | No llama a la API directamente; usa hooks de `player-kit`                     |
| 3. Pantallas          | Catálogo **fijo** de rutas (§4). Cada ruta resuelve sus datos con loaders y delega la presentación en el pack                                                                                                                                                                       | Ninguna pantalla por cliente                                                  |
| 4. Widgets de dominio | `useXp()`, `useRanking()`, `useUnitProgress()`… (lógica) + componentes con variantes (`<RankingList variant="podium" />`)                                                                                                                                                           | Un widget no sabe qué pack lo usa; el estilo viene de tokens y variantes      |
| 5. Host de módulos    | Monta el `Component` del módulo con `PlayerProps` (actividad, asignación, `run`/`submission`, callbacks), dentro de un error boundary y de un *Suspense* propio                                                                                                                     | El módulo solo habla con la API a través de las funciones que le pasa el host |
| 6. Contenido          | `DocumentRenderer` traduce bloques JSON a componentes; cada bloque es un componente tipado                                                                                                                                                                                          | Nunca HTML libre (`legacyHtml` solo para migración, saneado)                  |
| 7. Design system      | Tokens, primitivas accesibles, iconos, tipografía, motion                                                                                                                                                                                                                           | Sin dependencias de dominio                                                   |
| 8. Datos              | Funciones tipadas generadas desde OpenAPI; *query keys* por dominio; invalidación por eventos                                                                                                                                                                                       | La única forma de acceder a la API                                            |

### 3.2 Contrato de un pack de experiencia

```ts
interface ExperiencePack {
  id: 'essential' | 'journey' | 'immersive'
  Layout: React.FC<{ nav: NavItem[]; children: React.ReactNode }>       // chrome: dock, sidebar o inmersivo
  screens: {
    Home: React.FC<HomeProps>
    Journey: React.FC<JourneyProps>
    Unit: React.FC<UnitProps>
    Rankings: React.FC<RankingsProps>
    Rewards: React.FC<RewardsProps>
    Profile?: React.FC<ProfileProps>                                     // si falta, se usa la estándar
  }
  widgetVariants: Partial<Record<WidgetName, string>>                    // p. ej. ranking: 'podium', unitCard: 'milestone'
  motion: MotionPreset                                                   // duraciones, curvas, intensidad de celebraciones
  celebrations: CelebrationSet                                           // animaciones para XP, nivel, premio, unidad completada
  themeSlots: ImageSlot[]                                                // huecos de imagen que pinta este pack (§3.5)
  icons: IconSet                                                         // iconos por defecto para los nombres semánticos
  assets?: () => Promise<PackAssets>                                     // assets propios del pack (carga diferida)
}
```

- Las pantallas de un pack se componen con widgets de `player-kit`; un pack nuevo es diseño de sistema, no una app por cliente.
- La marca del cliente (color, logo, tipografía de una lista cerrada) se aplica con **tokens**, encima de cualquier pack.
- La temática de la partida (léxico, iconos, imágenes) la pone un **tema**, que es dato y no código (§3.5).
- Packs en V5.0: **Essential**. **Journey** (con la segunda expresión del design system) e **Immersive** en V5.1 ([07](./07-roadmap-y-estimacion.md), decidido el 2026-10-19).


### 3.3 Widgets de dominio: lógica separada de presentación

```tsx
// player-kit: lógica reutilizable por cualquier pack
export function useRanking(programId: string, rankingKey: string, cycle?: string) {
  return useQuery(rankingQuery(programId, rankingKey, cycle))   // top N + mi posición
}

// player-kit: componente con variantes tematizables
export const RankingList = ({ variant = 'table', ...props }: RankingListProps) => { … }

// pack journey: decide variante y composición
<RankingList variant="podium" limit={3} highlightMe />
```

Variantes iniciales: `table`, `podium`, `cards` (ranking, con indicador de tendencia ↑/↓ que viene calculado y con signo resuelto desde la API, y, en rankings por mejora, la mejora junto al valor actual y el de referencia, [03 §3.4.2](./03-modelo-dominio-y-datos.md)); `card`, `milestone`, `map-node` (unidad); `bar`, `ring`, `level-badge` (XP); `list`, `celebration` (notificaciones). Para competiciones por equipos ([03 §3.4.3](./03-modelo-dominio-y-datos.md)), el ranking admite filas de equipo y hay un widget de equipo (`useTeam()`: posición, distancia al siguiente, progreso del reto colectivo y mi aportación) con variantes `card` y `contributions`; todo llega calculado del servidor. En V5.1 se añaden el widget de racha (`flame`, `calendar`) y el de recompensa diaria (`useDailyReward()`: campaña activa, paso de hoy y próximos, reclamo; variantes `popup` y `strip`; el inventario (`useInventory()`, giros disponibles y caducidad) y la ruleta (variantes `wheel` y `chest`, el cofre sorpresa), que se abre cuando la persona gasta un giro y anima hasta el resultado que devuelve el servidor, [03 §3.4.5](./03-modelo-dominio-y-datos.md)). También en V5.1, el widget de sorteo (`Draw`: mis boletos, fecha, bases y resultado, [03 §3.4.6](./03-modelo-dominio-y-datos.md)).

**Momentos y kudos** ([03 §3.7.2](./03-modelo-dominio-y-datos.md)). `useMoments(programId, scope)` (feed paginado de `/me/programs/{id}/moments`, con agregados y contadores del periodo que ya llegan resueltos de la API) y el widget **`Moments`** con variantes `list` (feed vertical, 10–15 momentos), `ticker` (una línea que rota, para la cabecera de la home) y `summary` (solo contadores del periodo); tiempo relativo, el evento `moment.created` del WebSocket inserta el momento nuevo arriba con una transición discreta, y si la API indica que no hay actividad reciente el widget se oculta o pinta la llamada a la acción. Tocar un momento lleva a lo celebrado (la insignia y cómo se consigue), no a la persona. Si el programa tiene kudos, `useKudos()` (mutación optimista, §9) y el botón 👏 con `aria-pressed` y contador anunciado; el ranking pinta el 👏 solo en las filas con un momento `ranking_*` vigente. "Mi actividad" en el perfil lista mis momentos y sus kudos.

**Avatar** ([03 §3.3](./03-modelo-dominio-y-datos.md), [análisis](./analisis/avatar-del-usuario.md)). Widget headless **`Avatar`** en `player-kit`: recibe el avatar ya resuelto por el servidor (base, piezas equipadas y estado dinámico; nunca las reglas de desbloqueo) en `/me/profile` y en las respuestas de rankings, reconocimientos, duelos y momentos, y lo compone por capas en SVG/HTML. Tamaños `xs`–`xl`; en `xs` (rankings largos) solo base y marco. Base (iniciales, foto, personaje) en la GA de V5.0; en V5.1, el **armario** del Player para equipar cosméticos y una imagen plana generada en servidor para correo, push y `live_session`. Accesibilidad: `alt` con nombre y estatus ("Avatar de Ana, nivel 5, líder"), el estatus nunca solo por color y las animaciones de Immersive con `prefers-reduced-motion`.

**Indicadores de novedades** ([03 §3.7.1](./03-modelo-dominio-y-datos.md)). `player-kit` ofrece `useNews(programId)` (contador por sección, de `/me/programs/{id}/news`), `useMarkSeen()` (mutación optimista, §9) y el widget **`NewBadge`** con variantes `dot`, `count` y `label` ("Nuevo"), tematizable por pack y con `aria-label` ("3 novedades"). Cada entrada de `experience.navigation` declara `badge: 'count' | 'dot' | 'none'` (por defecto, número en notificaciones y recompensas y punto en contenido); el pack decide dónde se pinta. Los widgets de unidad, recompensa y documento muestran el punto con el `is_new` que trae cada elemento. El loader de `/u/$unit`, `/a/$activity` y `/c/$document` marca el elemento como visto al abrirlo, y el evento `news.changed` del WebSocket invalida el contador.

### 3.4 Studio y Console

Mismas capas 1, 7 y 8; en lugar de packs, un **shell operativo** (barra lateral persistente, cabecera con selector de workspace y programa, panel lateral del copiloto) y áreas por rol ([05 §3](./05-aplicaciones.md)).


| Pieza de Studio                                   | Tecnología                                                                                                                                                                                                        | Notas                                                                                                |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Tablas densas (participantes, respuestas, cargas) | **TanStack Table** + virtualización (**TanStack Virtual**)                                                                                                                                                        | Filtros y orden en la URL (*search params* tipados)                                                  |
| Formularios                                       | **React Hook Form** + resolver **Zod** con los esquemas de `packages/domain`                                                                                                                                      | El mismo esquema valida en cliente y en servidor                                                     |
| Editor de definición                              | Árbol con **dnd-kit**; cada nodo abre el `ConfigForm` de su módulo                                                                                                                                                | Concurrencia optimista: la definición lleva versión (`ETag`) y se avisa si otro usuario guardó antes |
| Expresiones CEL                                   | **CodeMirror 6** con autocompletado de métricas/actividades + builder visual                                                                                                                                      | El servidor valida y devuelve errores con posición                                                   |
| Grafo de roleplay                                 | **React Flow (xyflow)**                                                                                                                                                                                           | Carga diferida; solo en Contenido                                                                    |
| Editor de contenidos                              | **BlockNote** (sobre Tiptap/ProseMirror) con bloques propios                                                                                                                                                      | Carga diferida                                                                                       |
| Gráficos e informes                               | **ECharts** o **Recharts** (decidir en F2)                                                                                                                                                                        | Mismos componentes para informes estándar y portal manager                                           |
| Vista previa del Player                           | `iframe` del Player con **token de vista previa** (definición en borrador, reloj simulado, rol/equipo elegido) y puente `postMessage`: seleccionar un elemento en la vista previa selecciona el nodo en el editor | Sin compartir estado de React entre apps                                                             |
| Copiloto                                          | Panel con *streaming* (SSE/WebSocket) y tarjetas de propuesta con diff y botón "aplicar"                                                                                                                          | [06](./06-ia-playlia.md)                                                                             |


Console reutiliza el shell y los componentes de tabla y formulario de Studio; no necesita editores.

### 3.5 Temas: tematización ligera sobre cualquier pack

**Pregunta** ([tematidas-light](./Requerimientos/prompts/tematidas-light.md)): ¿se pueden hacer partidas tematizadas (un Tour ciclista, un Gran Premio, una expedición) con fondos, textos e iconos sobre el pack Essential, sin llegar a Immersive? ¿Cómo entran esos textos e iconos en widgets genéricos? ¿Rompe eso una versión estándar y cerrada para partners?

**Respuesta corta.** Sí, y sin código por cliente, si se separan tres ejes que en V4 iban mezclados en cada story:

| Eje | Responde a | Qué es | Quién lo crea |
|-----|------------|--------|---------------|
| **Pack** | *Cómo se compone* | Código: layout, composición de pantallas, variantes de widgets, motion (§3.2) | Playmotiv (diseño de sistema) |
| **Tema** | *De qué va* | Datos: léxico, iconos, imágenes, paleta de superficie y celebraciones opcionales | Catálogo de Playmotiv; game manager o partner, dentro de límites |
| **Marca** | *De quién es* | Tokens: logo, color de acento, tipografía de la lista cerrada (§10) | Workspace |

Un tema funciona sobre Essential y Journey. Immersive es un pack con su propio tipo de tema, que amplía este con capas de entorno y escenas Rive (§3.5.6).

#### 3.5.1 Cómo funciona hoy (V4)

En V4 un tema es un **fork de la story**. Las stories `tour` y `grandprix` de `playmotiv.cloud.player.v4` comparten 20 de sus 29 componentes con el mismo nombre, y las diferencias son casi todas de tematización: en `accelerator.js` cambian 12 de 149 líneas, que son el título ("Sprints" frente a "Acelerador"), el texto de carga, el icono importado y un fondo; en `menu.js`, 3 líneas; en `profile.js`, 2. Los textos están escritos en el JSX en español, los iconos se importan como SVG del bundle (`assets/icons/tour/…`) y la clave del KPI que decide el maillot está fija en el componente (`'rkg_ptos_venta_cnr'` en `quizz-ranking.js`). Solo los menús son datos (título e imagen desde WordPress). Resultado: cambiar "Sprints" por "Acelerador" cuesta un bundle, un despliegue y un componente más que mantener.

#### 3.5.2 Qué se tematiza: catálogo cerrado de huecos

Un tema no añade pantallas ni componentes: rellena **huecos con nombre** que los widgets de `player-kit` y los packs ya consultan.

| Capa | Huecos | Ejemplo Tour | Formato y límites |
|------|--------|--------------|-------------------|
| **Léxico** | Lista cerrada de ~20 términos de dominio: `points`, `xp`, `level`, `unit` (por `kind`: `stage`, `capsule`, `mission`…), `activity`, `ranking`, `leader`, `reward`, `team`, `cycle`, `streak`, `badge`… | `points` → kilómetros, `unit.stage` → etapa, `cycle` → jornada, `leader` → maillot amarillo, `team` → equipo ciclista | Por idioma: singular, plural y género gramatical; longitud máxima por término |
| **Microcopy** | Lista blanca de mensajes que admiten texto propio: saludo de la home, titulares de celebración, estados vacíos, texto de carga | "¡Etapa ganada!", "Aún no hay clasificación: sal a rodar" | ICU MessageFormat, mismos parámetros que el mensaje original |
| **Iconos** | Nombres semánticos (~30–40): `points`, `level`, `ranking`, `reward`, `unit.locked`, `unit.open`, `unit.done`, `nav.home`, `nav.rankings`, `streak`… | `points` → rueda, `ranking` → maillot, `unit.done` → bandera a cuadros | SVG monocromo saneado que hereda `currentColor` |
| **Imágenes** | Fondos por pantalla (`home`, `journey`, `unit`, `rankings`, `rewards`, `login`), cabecera, ilustraciones de estados vacíos, nodos del mapa (Journey) | Carretera de montaña en la home, pelotón en rankings | Variantes móvil y escritorio, punto focal, velo de contraste obligatorio |
| **Paleta de superficie** | Fondo, superficies y un acento secundario | Asfalto oscuro con amarillo secundario | Validada AA contra los textos y el acento de la marca |
| **Celebraciones** | Animación por evento (`xp.gained`, `level.reached`, `unit.completed`, `reward.granted`) | Cruce de meta | dotLottie; si falta, la del pack |
| **Avatar** | Lista cerrada de personajes (8–16; GA de V5.0) y, en V5.1, cosméticos por slot con su regla de desbloqueo y marcos por nivel | Ciclistas; casco y maillot | Imágenes con `alt`; reglas de desbloqueo validadas contra niveles, insignias, rankings e inventario del programa |

Lo que **no** es tema, aunque lo pida una temática:

| Petición | Dónde va | Ejemplo |
|----------|----------|---------|
| Cambia palabras, iconos, imágenes o colores | Tema | "Sprints" en lugar de "Acelerador" |
| Cambia el nombre de *una* unidad, ranking o premio concreto | Definición del programa (`LocalizedText` de la entidad) | Ranking "Maillot de la montaña" |
| Imagen que depende del jugador o del ranking | Datos: insignia (`BadgeDef`) con imagen, escudo del equipo, premio por posición | El maillot por posición o la camiseta por atributo (`userData.Camiseta`) de V4 |
| Cambia la composición de una pantalla | Variante de widget o pack | Podio en lugar de tabla |
| Cambia las reglas | Definición o módulo | Calendario de jornadas de la liga |

Esta tabla es la que evita que el tema se convierta en un manifiesto de UI genérico (lo que [05 §2.1](./05-aplicaciones.md) descarta).

#### 3.5.3 Cómo entran en los widgets genéricos

Regla de construcción de `player-kit` y de los packs, verificada por lint y en Storybook desde el primer componente: **ningún widget escribe un sustantivo de dominio ni importa un icono concreto**.

**Textos.** Los mensajes del catálogo ICU referencian términos, no los escriben. El runtime monta el catálogo en el arranque por capas (pack → tema → ajustes del programa) e inyecta los términos como argumentos:

```jsonc
// catálogo base (es): los términos llegan como argumentos (forma, plural y género)
"ranking.myPosition": "Tu posición en {rankingGender, select, f {la} other {el}} {rankingOne}",
"unit.unlocked":      "{unitGender, select, f {Nueva} other {Nuevo}} {unitOne} desbloquead{unitGender, select, f {a} other {o}}",
"xp.gained":          "+{amount, number} {amount, plural, one {{pointsOne}} other {{pointsOther}}}"

// tema Tour (es)
"lexicon": {
  "points":     { "one": "kilómetro", "other": "kilómetros", "gender": "m" },
  "unit.stage": { "one": "etapa", "other": "etapas", "gender": "f" },
  "ranking":    { "one": "clasificación", "other": "clasificaciones", "gender": "f" }
}
```

```tsx
const t = useT('ranking')           // inyecta los términos del tema activo
t('myPosition')                     // "Tu posición en la clasificación" (sin tema: "en el ranking")
<Icon name="ranking" />             // maillot con el tema Tour, Lucide por defecto
<ThemeImage slot="rankings.background" />   // pelotón; nada si el tema no lo define
```

- El **género y el plural** se resuelven con `select` y `plural` de ICU, que funcionan igual en español, italiano, francés o griego. Donde la concordancia complica demasiado el mensaje, el tema sobrescribe ese mensaje completo (lista blanca de microcopy) en lugar de forzar la plantilla.
- Los **iconos** se resuelven por nombre contra el `IconSet` activo: el del pack por defecto y el del tema encima. Un nombre sin icono en el tema usa el del pack, nunca un hueco vacío.
- Las **imágenes** las pinta el pack donde su layout lo prevé. Cada pack declara qué huecos usa (`themeSlots`), y Studio solo muestra esos.

#### 3.5.4 Modelo y contrato

```ts
type ThemeDefinition = {
  schemaVersion: 1
  key: string; name: LocalizedText
  packs: ('essential' | 'journey')[]                    // packs con los que se ha probado
  lexicon: Partial<Record<TermKey, Record<Locale, TermForms>>>
  messages?: Partial<Record<ThemableMessageKey, LocalizedText>>   // lista blanca
  icons?: Partial<Record<IconName, AssetRef>>
  images?: Partial<Record<ImageSlot, ResponsiveAssetRef>>
  palette?: { surface?: ColorScale; accentSecondary?: Color; onImage?: 'light' | 'dark' }
  celebrations?: Partial<Record<CelebrationEvent, AssetRef>>
  avatar?: {
    presets?: { key: string; image: AssetRef; alt: LocalizedText }[]           // GA de V5.0
    cosmetics?: { key: string; slot: AvatarSlot; image: AssetRef; name: LocalizedText
                  unlock: { level: number } | { badge: string } | { item: string }
                        | { ranking: string; positionMax: number } }[]       // V5.1
    levelFrames?: { level: number; image: AssetRef }[]                        // V5.1
  }
}
type AvatarSlot = 'frame' | 'head' | 'body' | 'background' | 'badge'
type TermForms = { one: string; other: string; gender?: 'm' | 'f' | 'n' }
```

- Entidad `themes` ([03 §3.6](./03-modelo-dominio-y-datos.md)) con ámbito `platform` (catálogo de Playmotiv) o `workspace`, versionada como las definiciones: el programa fija tema y versión en `experience.theme`, así que editar un tema no cambia partidas en curso hasta que se publica una versión del programa que lo adopte.
- Para personalizar un tema del catálogo se **duplica** en el workspace; el del catálogo no se edita desde un cliente.
- El arranque (`/me/programs/{id}`) devuelve el tema ya resuelto: solo el idioma del jugador y URLs firmadas de los assets ([04 §2](./04-api-y-modulos.md)).
- Capas de tema: base → pack → **tema** → marca → ajustes del programa (§10). La marca gana en logo, acento y tipografía; el tema, en léxico, iconos, imágenes y superficies.

#### 3.5.5 Validación y edición en Studio

| Comprobación | Nivel |
|--------------|-------|
| Léxico completo en todos los idiomas del programa | Error: bloquea publicar |
| Términos y microcopy dentro de la longitud máxima de su hueco | Aviso, con vista previa de la cadena más larga |
| Contraste AA de texto sobre imágenes (con velo) y del acento de marca sobre las superficies del tema | Error |
| SVG saneado en servidor (sin scripts, sin referencias externas, sin estilos en línea) y monocromo en huecos de icono | Error |
| Formato y peso de imágenes y animaciones | Error |

El editor de temas es un formulario por capas con la **vista previa del Player** a la derecha (§3.4), que muestra los widgets reales con el tema aplicado. Lo usan el game manager (temas de su workspace) y Playmotiv (catálogo). En V5.1 el copiloto propone un tema desde el brief ("tematízalo como un Tour"): léxico, microcopy y selección de iconos e imágenes de la biblioteca del workspace o del catálogo, siempre como propuesta que se revisa ([06](./06-ia-playlia.md)). Generar imágenes con IA queda fuera hasta verificar modelos disponibles en región UE, licencias y coste.

#### 3.5.6 Relación con Immersive

Immersive es otro pack, con composición propia (entorno a pantalla completa que se transforma con el progreso, PixiJS, Rive). Su tema (`ImmersiveTheme`) **extiende** `ThemeDefinition` con capas de entorno y estados de progreso, de modo que léxico, iconos, validaciones y editor se reutilizan. Un tema light sobre Essential consigue gran parte de la sensación de "partida tematizada" a una fracción del coste de un entorno inmersivo; Immersive queda para campañas de alto impacto. `ImmersiveTheme` añade `avatar.stages[]`: un estado de la máquina Rive del personaje por tramo de nivel, para que el avatar sea el progreso hecho personaje (V5.1).

#### 3.5.7 ¿Se aleja de una versión estándar y cerrada para partners?

No; es lo que la hace viable. Hoy cada tematización es un fork. Con temas como datos, la versión estándar no se bifurca:

| | V4 (story por cliente) | V5 con temas |
|---|---|---|
| Qué cambia por partida | Código, estilos, bundle | Un registro `themes` y sus assets |
| Quién lo hace | Desarrollo | Diseño o el propio game manager; el partner, si su plan lo permite |
| Despliegue | Uno por cliente | Ninguno |
| Seguridad | Código y assets dentro del bundle | Sin CSS, HTML ni JS; SVG saneado; CSP intacta |
| Mantenimiento | Cada fork envejece por separado | Un solo Player; los temas se prueban en regresión visual |

Lo que mantiene la versión **cerrada**: el catálogo de huecos, términos e iconos es fijo y lo amplía Playmotiv; los temas no pueden añadir pantallas, componentes ni estilos libres; y todo pasa las validaciones anteriores. Un partner elige temas del catálogo, los duplica y edita, o crea los suyos según su plan. Compartir temas de un partner con sus workspaces hijos (ámbito `organization`) se deja para V5.1.

Riesgos y cómo se cubren: la combinatoria tema × idioma (validación de completitud y traducción asistida marcada para revisión, [03 §7](./03-modelo-dominio-y-datos.md)), textos que rompen el layout (longitudes máximas y capturas de Storybook con la cadena más larga) y temáticas que en realidad piden una mecánica (tabla de §3.5.2: se resuelven en la definición o en un módulo, no en el tema).

#### 3.5.8 Alcance y coste

| Versión | Alcance |
|---------|---------|
| V5.0 | Regla de widgets sin sustantivos ni iconos fijos (desde el primer componente; añadirla después obliga a revisar todos los widgets), léxico y microcopy en i18n, `IconSet` e imágenes por hueco, entidad `themes` y su API, editor en Studio con vista previa y validaciones, **2 temas de catálogo** |
| V5.1 | Copiloto que propone temas, ámbito `organization` para partners, `ImmersiveTheme` |

Coste V5.0: **1–1,5 PM** (mecanismo en `player-kit` e i18n 0,4–0,6; entidad, API y validaciones 0,2–0,3; editor de Studio 0,3–0,5; 2 temas de catálogo 0,1–0,2 de integración, con el diseño a cargo del diseñador/a del equipo). Cada tema nuevo del catálogo es después trabajo de diseño (orden de 1–2 semanas), sin ingeniería. Como Immersive reutiliza el mecanismo, su estimación en V5.1 baja de 4–5 a 3,5–4,5 PM ([07 §2](./07-roadmap-y-estimacion.md)).

---



## 4. Router



### 4.1 Por qué TanStack Router


| Necesidad                                                      | Cómo la cubre                                                                                   |
| -------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| URLs reales y enlaces profundos (notificaciones, emails, push) | Historial del navegador (no `#/` como en V4); CloudFront redirige cualquier ruta a `index.html` |
| Parámetros fiables                                             | Parámetros y *search params* tipados y validados con Zod                                        |
| Datos antes de pintar                                          | `loader` de ruta con `queryClient.ensureQueryData` → sin cascadas de peticiones                 |
| Carga por partes                                               | Code-splitting automático por ruta                                                              |
| Estados de carga y error                                       | `pendingComponent` y `errorComponent` por ruta                                                  |
| Protección de rutas (experiencia de usuario)                   | `beforeLoad` comprueba sesión y rol; la autorización real la hace la API                        |
| Evolución a SSR                                                | Es el router de **TanStack Start**: las rutas se reutilizan si se adopta (§6)                   |


Alternativa considerada: **React Router 7** (modo *data* o *framework*). Es válida; TanStack Router gana por el tipado de extremo a extremo y la integración con Query.

### 4.2 Mapa de rutas del Player

Los segmentos `$program`, `$unit`, `$activity`, `$ranking` y `$document` son **slugs**, no ids (§4.4). Ejemplos: `/p/espacio/u/marte`, `/p/ventas-2026/a/quiz-semana/pregunta/3`, `/p/ventas-2026/rankings/ventas-por-tienda?cycle=3`.

```
/                                   selector de programa; con una sola partida, entra directo en ella
/p/$program/                        home del pack
/p/$program/journey                 recorrido (unidades y progreso)
/p/$program/u/$unit                 detalle de unidad (cápsula, etapa, misión)
/p/$program/a/$activity/$           host de actividad; el módulo gestiona sus subrutas en el splat
/p/$program/rankings/$ranking       ranking (?cycle=, ?team=)
/p/$program/rewards                 recompensas y canjes
/p/$program/inventory               inventario y ruleta (V5.1)
/p/$program/team                    vista ligera de manager (solo rol manager/trainer)
/p/$program/c/$document             contenido
/p/$program/copilot                 copiloto del jugador (V5.1)
/rewards                            "Mis premios": premios de todos los programas, incluidos los archivados
/notifications · /profile           globales
```

- La **navegación del programa** (`ProgramDefinition.experience.navigation`) solo apunta a estas rutas; no puede crear rutas nuevas.
- Los **módulos** reciben el resto de la URL (`$`) y usan un subrouter propio (p. ej. `/a/quiz-semana/pregunta/3`), de modo que una partida a medias se puede retomar desde un enlace.
- **Prefetch**: al hacer *hover* o enfocar un enlace se precargan el código y los datos de la ruta; al entrar en una unidad se precarga el módulo de la siguiente actividad.



### 4.3 Rutas de Studio

```
/w/$workspace/programs                         lista
/w/$workspace/programs/$program/design/…       editor de definición (árbol, métricas, reglas, mensajes)
/w/$workspace/programs/$program/operate/…      cargas, ciclos, recompensas, salud
/w/$workspace/programs/$program/responses/…    respuestas y feedback
/w/$workspace/programs/$program/reports/…      informes
/w/$workspace/team/…                           portal del manager
/w/$workspace/content/…                        documentos, bancos, escenarios, plantillas
/w/$workspace/settings/…                       marca, SSO, usuarios, integraciones
```

`$workspace` es `workspaces.slug` (ya existe, [03 §3.1](./03-modelo-dominio-y-datos.md)) y `$program` el mismo slug de programa que usa el Player, así que un enlace de Studio a la vista previa se traduce directamente. Se reserva `new` como slug de programa (`/w/$workspace/programs/new`).

### 4.4 Slugs en las URLs

**Problema.** Con ids, las rutas son crípticas, y en V5 serían peores que en V4: la V4 usa ids numéricos (`/games/12/…`, `./{eventId}` en el player), pero la V5 usa UUIDv7 ([03 §8](./03-modelo-dominio-y-datos.md)), lo que daría `/p/0192f3a1-…/u/0192f3a4-…`. Las URLs aparecen en emails, notificaciones push y mensajes que el cliente reenvía; que se lean ("espacio › marte") ayuda a orientarse y a confiar en el enlace.

**Alternativas consideradas**

| Opción | Ejemplo | Pros | Contras |
|--------|---------|------|---------|
| Ids (diseño anterior) | `/p/0192f3a1-…/u/0192f3a4-…` | Nada que mantener | Ilegible; no aporta seguridad (la autorización es del servidor) |
| Usar la `key` lógica como segmento | `/p/ventas_2026/u/mes` | Sin campo nuevo | La `key` es un contrato (fórmulas CEL, cargas `target.unit`, rutas de la API, integraciones) y se congela al publicar; un cambio de título no podría reflejarse sin romper cargas. En V4 ya pasó: `kpiId`/`rankingId` se tomaban del slug de WordPress (`api.v4/src/game/db.sync.methods.js`), acoplando la clave de negocio a algo editable |
| Id corto + slug decorativo (estilo Stack Overflow) | `/p/7k2q-espacio/u/9xd1-marte` | Renombrar nunca rompe; sin unicidad que gestionar | Menos limpia; sigue siendo críptica a medias |
| **Slug propio editable, único en su ámbito, con alias** (propuesto) | `/p/espacio/u/marte` | URL limpia; editable como en WordPress; desacoplada de los contratos | Unicidad, alias y validación (coste bajo, abajo) |

**Diseño**

| Aspecto | Regla |
|---------|-------|
| Qué entidades | Las que aparecen en rutas y tienen título: programa, unidad, actividad, ranking y documento. **Nunca** personas, participantes ni equipos (serían datos personales o de clientes en URLs, logs e historial) |
| `slug` frente a `key` | Campos distintos. `key` = contrato técnico (fórmulas, cargas, API), inmutable tras publicar. `slug` = presentación, editable siempre. Al crear la entidad ambos se proponen desde el título, así que normalmente coinciden |
| Generación | `slugify(nombre en el idioma por defecto)`: minúsculas, sin acentos (ñ→n, ç→c), solo `[a-z0-9-]`, guiones simples, máximo 60 caracteres. Si choca, sufijo `-2`, `-3`… Si el título no deja caracteres latinos, se usa la `key` |
| Edición | Campo editable en Studio con vista previa de la URL y validación en línea. Es como el *permalink* de WordPress |
| Unicidad | Programa: por workspace (el workspace lo da el dominio). Documento: por workspace. Unidad, actividad y ranking: por programa, cada tipo con su espacio de nombres (las rutas llevan prefijo `/u/`, `/a/`, `/rankings/`). Las unidades son jerárquicas pero su slug es plano por programa, para que `/u/$unit` no dependa de la posición en el árbol |
| Alias al cambiar | El slug anterior queda como alias (`slug_aliases`, [03 §3.2](./03-modelo-dominio-y-datos.md)) y redirige al actual (`redirect` con `replace` en `beforeLoad`). Así no se rompen los enlaces de emails y push ya enviados. Un alias no se puede reutilizar como slug de otra entidad del mismo ámbito mientras exista la original |
| Idioma | Un slug por entidad en V5.0, no por idioma: un enlace reenviado entre personas con distinto idioma debe resolver igual. Slugs por idioma (estilo WPML), en backlog si un cliente lo pide |
| Resolución | En el cliente, sin peticiones extra: `/me/programs` (ya necesario para el selector) trae `slug` y alias de cada programa, y el bootstrap `/me/programs/{id}` trae los de unidades, actividades y rankings. El router traduce slug → id/`key` y llama a la API con ids ([04 §1](./04-api-y-modulos.md)). Un slug desconocido muestra "no encontrado", igual que un programa sin acceso: no hay forma de distinguir "no existe" de "no es tuyo" |
| Seguridad | Los slugs son adivinables y los ids no, pero los ids nunca fueron un control: la autorización la hace la API con la identidad del token y RLS. Como el título pasa a la URL (logs de CloudFront, historial, telemetría), se envía `Referrer-Policy: strict-origin-when-cross-origin` y la telemetría registra la plantilla de ruta con ids, no la URL con slugs ([12](./12-reporting-y-analitica.md)) |
| Analítica y eventos | Siempre por id/`key`: un slug puede cambiar y partiría las series |

Coste estimado: **0,2–0,4 PM** (utilidad de slug y validación en el paquete de dominio, tabla de alias y su proyección al publicar, campo en Studio, resolución en el router). Se absorbe en los rangos de "Player runtime" y "Studio: Diseñador" de [07 §2](./07-roadmap-y-estimacion.md); no cambia los totales.

---



## 5. Carga de componentes



### 5.1 Qué se carga y cuándo


| Qué                                                                                       | Cómo                                         | Cuándo                                                   |
| ----------------------------------------------------------------------------------------- | -------------------------------------------- | -------------------------------------------------------- |
| Runtime + design system + pantallas básicas                                               | Bundle inicial                               | Siempre (objetivo < 300 KB gzip)                         |
| Pack de experiencia                                                                       | `import()` del pack del programa             | Al conocer el pack en el bootstrap; solo se descarga uno |
| Pantallas                                                                                 | Code-splitting por ruta                      | Al navegar o al precargar                                |
| Módulos de actividad                                                                      | Registro de imports dinámicos por `kind`     | Al abrir una actividad o al precargar la siguiente       |
| Librerías pesadas (Rive, Lottie, PixiJS, reproductor HLS, BlockNote, React Flow, ECharts) | `import()` dentro del componente que las usa | Solo si la pantalla las necesita                         |
| Assets del pack Immersive                                                                 | Carga progresiva tras el primer pintado      | En segundo plano                                         |


```ts
// apps/player/src/modules/registry.ts
export const playerModules = {
  content:     () => import('@pm/module-content/player'),
  video:       () => import('@pm/module-video/player'),
  quiz:        () => import('@pm/module-quiz/player'),
  challenge:   () => import('@pm/module-challenge/player'),
  recognition: () => import('@pm/module-recognition/player'),
  evidence:    () => import('@pm/module-evidence/player'),
  // GA de V5.0: duel (quiz), roleplay (secuencial); V5.1+: form, live_session, roleplay con ramas, sequence…
} satisfies Record<ModuleKind, () => Promise<{ default: PlayerModule }>>
```

**Actividades compuestas (`sequence`, V5.1).** El componente del `sequence` es un *stepper*: para cada paso carga el `PlayerStep` del módulo del paso con el mismo registro (`playerModules[kind]`) y precarga el del siguiente mientras se juega el actual, así que solo hay en memoria el paso en curso y el próximo. La corrección del paso (`step.grade`) viaja en el mismo chunk que el componente, porque es la misma función que usa el servidor ([04 §4.1.2](./04-api-y-modulos.md)).

### 5.2 ¿Carga dinámica remota (Module Federation)?


| Opción                                        | Pros                                                                                           | Contras                                                                                                                                          |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Code-splitting en el monorepo** (propuesto) | Un solo build, tipos compartidos, dependencias únicas, CSP estricta, sin servidores de módulos | Añadir un módulo requiere desplegar el Player (minutos con CI/CD)                                                                                |
| Module Federation 2.0 / import maps           | Desplegar módulos por separado; módulos de terceros                                            | Versiones de React y librerías compartidas, CSP más abierta, superficie de ataque (lo que hacía `componentloader` en V4), depuración más difícil |


Recomendación: **sin carga remota en V5.0**. Se reconsidera solo si aparecen módulos de partners o de clientes, y entonces con manifiestos firmados y lista de orígenes permitidos.

### 5.3 Versiones de módulos

- Cada actividad guarda la versión del módulo con la que se publicó; el módulo incluye `migrateConfig` para leer configuraciones antiguas.
- Un cambio incompatible crea un *major* nuevo que convive en el registro (`quiz@1`, `quiz@2`) mientras haya actividades activas con la versión anterior.

---



## 6. Renderizado en servidor y TanStack Start



### 6.1 Qué es TanStack Start

Framework *full-stack* sobre TanStack Router y Vite: SSR con *streaming*, funciones de servidor tipadas, prerenderizado estático y modo SPA, desplegable en distintos entornos (incluido AWS Lambda mediante adaptadores). Antes de adoptarlo hay que **verificar su madurez y soporte de AWS en el momento de decidir**; en 2025 estaba en fase de *release candidate*.

### 6.2 ¿Lo necesitamos?


| Beneficio del SSR                                  | ¿Aplica a Playmotiv?                                                                                                                                                              |
| -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| SEO                                                | No: todo el contenido es privado                                                                                                                                                  |
| Primer pintado más rápido en móviles lentos        | Parcialmente: se consigue casi lo mismo con un bundle inicial pequeño, el endpoint único de arranque, *skeletons* y el service worker (las visitas siguientes cargan desde caché) |
| Previsualización al compartir enlaces (Open Graph) | Solo en páginas públicas futuras: insignias o certificados compartibles, página de campaña. Se resuelve con prerender o con una función pequeña                                   |
| Marca del cliente antes de cargar JavaScript       | Se resuelve en CloudFront: una función de borde inyecta los tokens del workspace por dominio en el HTML estático                                                                  |



| Coste del SSR |                                                                                                    |
| ------------- | -------------------------------------------------------------------------------------------------- |
| Servidores    | Una ejecución por petición (Lambda o contenedor) frente a ficheros estáticos en CDN                |
| Autenticación | La sesión tiene que estar disponible en el servidor (cookies) y en el cliente                      |
| Complejidad   | Hidratación, código que corre en dos entornos, convivencia con PWA, WebSocket y módulos con estado |
| Cumplimiento  | Un componente más que asegurar y auditar                                                           |




### 6.3 Recomendación

1. **V5.0: SPA + PWA con TanStack Router**, estáticos en S3 + CloudFront.
2. Escribir rutas y loaders de forma compatible con Start (sin depender de `window` en loaders, datos vía `api-client`).
3. Reevaluar **TanStack Start** cuando haya páginas públicas (certificados, insignias compartibles, landing de campañas) o si las métricas reales (LCP en móviles de clientes) no cumplen el objetivo. Podría usarse solo para esas páginas, sin cambiar el Player.

---



## 7. Integración con recursos visuales



### 7.1 Imágenes


| Paso          | Diseño                                                                                                                                              |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Subida        | Studio pide una URL firmada (`/assets:presign`) y sube directo a S3, en el prefijo del workspace                                                    |
| Proceso       | Una Lambda (**Sharp**) genera variantes **AVIF/WebP** en varios anchos, un *placeholder* ligero (**ThumbHash**) y guarda dimensiones y punto focal  |
| Entrega       | CloudFront con URLs o cookies firmadas (activos privados por workspace) y caché inmutable por hash                                                  |
| Componente    | `<Media>`: `srcset`/`sizes`, carga diferida, relación de aspecto fija (sin saltos de layout), *placeholder* mientras carga, recorte por punto focal |
| Accesibilidad | Texto alternativo localizado obligatorio para imágenes de contenido; sugerencia automática por IA (revisable)                                       |




### 7.2 Vídeo


| Origen              | Uso                                                                                                                                 | Implementación                                                                                                                                     |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Vimeo / YouTube** | Clientes que ya tienen sus vídeos ahí                                                                                               | Adaptadores de sus reproductores con la misma interfaz de eventos                                                                                  |
| **Propio (S3)**     | Contenido privado del cliente                                                                                                       | Subida multiparte → **AWS Elemental MediaConvert** → **HLS** con varias calidades, miniaturas y subtítulos (WebVTT) → CloudFront con URLs firmadas |
| Reproductor         | Un solo componente `<VideoPlayer>` sobre **hls.js** con controles propios accesibles (o **Media Chrome** / **Vidstack**, a evaluar) | Mismo aspecto con cualquier origen                                                                                                                 |
| Seguimiento         | Eventos `play`, `progress` (cada N segundos), `ended` al módulo `video` (`track`), con opción de impedir saltar hacia delante       | Completado por porcentaje visto ([04 §4.2](./04-api-y-modulos.md))                                                                                 |


Alternativa gestionada: **Mux** o **Cloudflare Stream** (menos trabajo, pero un subprocesador más; [10](./10-seguridad-y-cumplimiento.md)).

### 7.3 Otros recursos


| Recurso               | Tratamiento                                                                                                                                                                                  |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Animaciones de diseño | Ficheros **Lottie/dotLottie** y **Rive** como assets del pack o del programa                                                                                                                 |
| Documentos            | PDF con visor integrado (**pdf.js**) y descarga controlada                                                                                                                                   |
| Captura de evidencias | Cámara del móvil (`capture`), compresión en el navegador antes de subir, lectura de fecha/GPS (EXIF), subida reanudable para vídeos                                                          |
| Fuentes               | Lista cerrada, autoalojadas, `font-display: swap`, subconjuntos por idioma                                                                                                                   |
| Iconos                | Nombres semánticos (`<Icon name="points" />`) resueltos contra el `IconSet` del pack (un único set, p. ej. Lucide) y, encima, el del tema; iconos de tema y de marca como SVG saneado (§3.5) |

La **biblioteca de assets** de Studio muestra dónde se usa cada recurso, evita borrar recursos en uso y permite reemplazar un asset manteniendo sus referencias.

---



## 8. Animaciones y transiciones



### 8.1 Principios (Visual Direction)

- **Player**: expresivo; el movimiento refuerza progreso y logro, nunca decora.
- **Studio y Console**: mínimo y funcional (aparición de paneles, *feedback* de acciones).
- **Siempre**: `prefers-reduced-motion` desactiva o reduce animaciones; solo se animan `transform` y `opacity`; objetivo de 60 fps en móviles de gama baja.



### 8.2 Herramientas por tipo


| Tipo                        | Herramienta                                                                                       | Ejemplos                                                                      |
| --------------------------- | ------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Microinteracciones y layout | **Motion** (`motion/react`): `AnimatePresence`, animaciones de layout, gestos                     | Botones, tarjetas que se expanden, listas que se reordenan (ranking que sube) |
| Cambio de pantalla          | **View Transitions API** a través del router (con *fallback* a Motion en navegadores sin soporte) | Pasar de la tarjeta de una cápsula a su detalle con continuidad visual        |
| Números y progreso          | Motion (`useSpring`)                                                                              | Contadores de XP, barras y anillos de progreso                                |
| Animaciones de diseño       | **Lottie/dotLottie** (secuencias cerradas) y **Rive** (interactivas, con máquina de estados)      | Subida de nivel, premio desbloqueado, mascota o entorno que reacciona         |
| Celebraciones               | **canvas-confetti** + Lottie                                                                      | Actividad completada, top 3                                                   |
| Entornos inmersivos         | CSS/SVG con parallax; **PixiJS** (WebGL) solo en el pack Immersive, con *fallback* estático       | Fondo marino que se transforma con el progreso                                |




### 8.3 Tokens de movimiento

Cada pack define un `MotionPreset` (duraciones, curvas, intensidad de celebraciones) que se expone como tokens (`--motion-duration-fast`, `--motion-ease-emphasized`…) y como objeto para Motion. Studio usa siempre el preset `subtle`.

### 8.4 Cola de celebraciones

Heredera de las *wow notifications* de V4:

1. El servidor emite eventos (`xp.gained`, `level.reached`, `reward.granted`, `unit.completed`; `streak.extended` desde V5.1 y `daily_reward.claimed` desde V5.2) que llegan por WebSocket o en la respuesta de la acción.
2. El runtime los encola y los muestra **de uno en uno**, en orden, sin interrumpir una actividad en curso. Desde V5.2, si el arranque trae una recompensa diaria pendiente, su popup entra el primero en la cola; al recuperar el foco con otra fecha local, el runtime vuelve a consultar el arranque.
3. Cada evento usa la animación del pack (`celebrations`) y el modo de presentación de la regla de mensaje (`list`, `fullscreen`, `celebration`).
4. Lo ya mostrado se marca como visto para no repetirlo en otro dispositivo.

---



## 9. Estado, datos y tiempo real


| Tipo de estado      | Herramienta                                     | Ejemplo                                     |
| ------------------- | ----------------------------------------------- | ------------------------------------------- |
| Datos del servidor  | **TanStack Query** con *query keys* por dominio | Definición del programa, progreso, rankings |
| Estado de la URL    | *Search params* tipados del router              | Filtros, pestañas, ciclo seleccionado       |
| Estado de UI        | **Zustand** (pequeños *stores* por app)         | Panel abierto, preferencias de la sesión    |
| Estado de un módulo | Local al módulo                                 | Pregunta actual de un quiz                  |


- **Tiempo real**: un WebSocket por sesión recibe eventos de dominio y los traduce en `invalidateQueries` o `setQueryData` (ranking actualizado, notificación nueva, carga aplicada). Sustituye el *polling* cada 10 s de V4.
- **Mutaciones**: actualizaciones optimistas solo donde el servidor no decide el resultado (marcar notificación como leída o una novedad como vista); en el resto, se espera la respuesta.
- **Persistencia offline**: la caché de Query se guarda en IndexedDB para mostrar el último estado sin conexión (solo lectura). Las acciones requieren conexión, salvo los eventos de seguimiento (`track`), que se encolan y se reenvían.

---



## 10. Tematización, idioma y accesibilidad

| Tema          | Diseño                                                                                                                                                                                                                                               |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tokens        | Primitivos (paleta, tipografía, espacios, radios) → semánticos (`--color-accent`, `--surface-raised`…) → variables CSS; Tailwind lee las variables                                                                                                   |
| Capas de tema | Base de Playmotiv → pack → tema (§3.5) → marca del workspace → ajustes del programa. Validados (contraste mínimo AA) al guardarlos en Studio                                                                                                         |
| Modo oscuro   | Studio y Console: sí. Player: según pack                                                                                                                                                                                                             |
| Idioma        | Catálogos **ICU MessageFormat** por *namespace*, con los términos del léxico del tema como argumentos (§3.5.3) (i18next con ICU o FormatJS, decidir en F0); textos del programa como `LocalizedText`; formato de fechas, números y moneda con `Intl` |
| Accesibilidad | **WCAG 2.1 AA**: primitivas Radix (foco, teclado, ARIA), contraste validado, subtítulos en vídeos, textos alternativos, pruebas automáticas con axe                                                                                                  |

---



## 11. PWA, rendimiento y seguridad en cliente



### 11.1 PWA

- Service worker con **Workbox** (`vite-plugin-pwa`): shell y assets en caché, actualización controlada ("hay una nueva versión"), página offline.
- Instalable; **Web Push** con VAPID para notificaciones ([04 §7](./04-api-y-modulos.md)). Como en la V4, el permiso se pide en la primera apertura de la app instalada; en iOS solo hay push con la app añadida a la pantalla de inicio y el permiso exige un toque del usuario, así que se pide con un botón, no al cargar.
- Si un cliente exige app en tiendas: envolver el Player con **Capacitor** sin reescribirlo. Decidido (Pau, 2026-10-14): PWA en V5.0 y el resto de opciones solo bajo demanda. Análisis: [analisis/pwa-y-app-nativa](./analisis/pwa-y-app-nativa.md).



### 11.2 Presupuestos de rendimiento (verificados en CI)


| Métrica               | Objetivo (móvil de gama baja, 4G) |
| --------------------- | --------------------------------- |
| JS inicial del Player | < 300 KB gzip                     |
| LCP                   | < 2,5 s                           |
| INP                   | < 200 ms                          |
| CLS                   | < 0,1                             |


Medición real con **web-vitals** enviada a la telemetría, por workspace y pack.

### 11.3 Seguridad

- **Content Security Policy** estricta enviada por CloudFront: scripts solo del propio dominio, sin `eval` ni scripts en línea; `frame-src` limitado a los orígenes de vídeo y videoconferencia permitidos.
- **Tokens**: flujo OAuth con PKCE; *access token* de corta duración en memoria; *refresh token* en cookie `httpOnly`, `Secure`, `SameSite=Strict` gestionada por la API.
- **Contenido**: el renderizador solo admite bloques tipados; cualquier HTML heredado pasa por **DOMPurify**.
- **Referrer**: `Referrer-Policy: strict-origin-when-cross-origin`, porque las URLs llevan slugs con títulos de programa y unidad (§4.4).
- **Vista previa e impersonación**: tokens especiales de solo lectura con banner visible ([09 §8](./09-entorno-de-desarrollo.md)).
- **Dependencias**: lista permitida, auditoría en CI y SBOM ([10](./10-seguridad-y-cumplimiento.md)).
- **Temas**: solo datos (sin CSS, HTML ni JS); los SVG se sanean en servidor al subirlos y los assets viven en el prefijo del workspace o del catálogo de plataforma (§3.5).

---



## 12. Build, despliegue y observabilidad

| Tema                   | Diseño                                                                                                                                                                                                                                                                                                                                       |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Build                  | Vite por app dentro del monorepo (Turborepo); ficheros con *hash*; mapas de código fuente privados (subidos a Sentry, no publicados)                                                                                                                                                                                                         |
| Hosting                | Un bucket S3 + distribución CloudFront por app; reescritura de rutas a `index.html`; cabeceras de seguridad por política de CloudFront                                                                                                                                                                                                       |
| Dominios               | `{workspace}.playmotiv.app` (decidido, Pau, 2026-10-22; la V4 sigue en `playmotiv.cloud`) y dominios propios del cliente bajo demanda; una función de borde resuelve el workspace por el host y sirve sus ficheros de marca (`brand.css`, manifest, iconos), sin scripts en línea ([análisis](./analisis/subdominio-y-marca-por-cliente.md)) |
| Entornos               | Previews por PR, dev, staging y prod ([09 §10](./09-entorno-de-desarrollo.md))                                                                                                                                                                                                                                                               |
| Errores                | **Sentry** con contexto de workspace, pack y módulo                                                                                                                                                                                                                                                                                          |
| Telemetría de producto | Eventos de uso (pantalla, actividad, tiempos) a la API → analítica ([12](./12-reporting-y-analitica.md))                                                                                                                                                                                                                                     |

---



## 13. Pruebas


| Nivel                | Herramienta                                                                                      |
| -------------------- | ------------------------------------------------------------------------------------------------ |
| Unidad y componentes | **Vitest** + **Testing Library**                                                                 |
| Catálogo visual      | **Storybook**: design system, widgets × variantes × packs, módulos con datos simulados (**MSW**) |
| Regresión visual     | Capturas de Storybook (Chromatic o Playwright) por pack                                          |
| Accesibilidad        | **axe** en Storybook y en e2e                                                                    |
| End to end           | **Playwright**: flujos clave en Player, Studio y Console, en móvil y escritorio                  |
| Rendimiento          | Lighthouse CI con los presupuestos de §11.2                                                      |


---



## 14. Alcance por versión

| Versión | Front-end                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| V5.0    | Runtime, pack Essential, temas light con editor en Studio y 2 temas de catálogo (§3.5), widgets de dominio, host de módulos (content, video, quiz, challenge, recognition, evidence, duel.quiz, roleplay secuencial), avatar base, renderizador de contenido, Studio (diseñador, operación, revisión de evidencias, manager, contenido, informes, workspace), Console, Login, PWA y Web Push, tiempo real, celebraciones con Motion y Lottie, indicadores de novedades (§3.3) |
| V5.1    | Pack Journey, pack Immersive (Rive, PixiJS) con `ImmersiveTheme`, copiloto que propone temas, módulos form, live_session y roleplay con ramas, copiloto del jugador, widget de rachas, inventario y ruleta, avatar cosmético, momentos y kudos, PWA reforzada                                                                                                                                                                                                                 |
| V5.2+   | Módulos board, duel.metric y roleplay con IA, widget y popup de recompensa diaria (V5.2); scorm y app en tiendas en backlog; TanStack Start para páginas públicas si se confirma la necesidad, app en tiendas con Capacitor si se pide                                                                                                                                                                                                                                        |

El esfuerzo está incluido en las filas "Design system", "Player runtime + packs", "Temas light", "Studio" y "Módulos" de [07 §2](./07-roadmap-y-estimacion.md).

---



## 15. Decisiones a validar

| #  | Decisión                        | Propuesta                                                                                                                                                                             |
| -- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1  | Router                          | TanStack Router (alternativa: React Router 7)                                                                                                                                         |
| 2  | SSR                             | No en V5.0; reevaluar TanStack Start para páginas públicas                                                                                                                            |
| 3  | Carga remota de módulos         | No; code-splitting en el monorepo                                                                                                                                                     |
| 4  | Librería de gráficos            | ECharts o Recharts, prueba en F2                                                                                                                                                      |
| 5  | Vídeo propio                    | MediaConvert + HLS (alternativa gestionada: Mux)                                                                                                                                      |
| 6  | Librería de i18n                | i18next con ICU o FormatJS, decidir en F0                                                                                                                                             |
| 7  | Animaciones de diseño           | Lottie para secuencias y Rive para interactivas; formación del diseñador en Rive                                                                                                      |
| 8  | ~~Identificadores en las URLs~~ | **Decidido (2026-10-09, Pau):** slugs editables con alias, separados de `key` (§4.4). Descartado: id corto + slug decorativo                                                          |
| 9  | ~~Slugs por idioma~~            | **Decidido (2026-10-09, Pau):** un único slug por entidad, sin traducciones. Slugs por idioma en backlog si un cliente lo necesita                                                    |
| 10 | Temas light en V5.0             | Sí: tema como dato con catálogo cerrado de huecos, sobre Essential y Journey (§3.5). Alternativas descartadas: fork del pack por temática (modelo V4) y CSS o HTML libre por programa |
| 11 | Temas iniciales del catálogo    | Dos, por ejemplo una carrera (Tour o Gran Premio) y una expedición; a elegir con comercial según clientes piloto                                                                      |
