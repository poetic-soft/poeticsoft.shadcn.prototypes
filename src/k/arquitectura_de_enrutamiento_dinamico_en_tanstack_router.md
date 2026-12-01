# Arquitectura de Enrutamiento Dinámico en TanStack Router

Guía técnica para construir aplicaciones multi-tenant, *white-label* o dirigidas por CMS utilizando **TanStack Router**, donde el árbol de rutas, los permisos y la navegación se definen mediante un archivo **JSON externo** sin necesidad de recompilar la aplicación.

---

## 1. Concepto y Fundamentos

De forma literal, TanStack Router no puede consumir un archivo `.json` puro directamente porque los **componentes** y los **loaders** son referencias a funciones de JavaScript (no serializables).

Sin embargo, combinando el **enrutamiento basado en código (Code-based Routing)** con **importaciones dinámicas (`import()`)**, es posible lograr:

1. **Cero recompilación:** Cambiar rutas, jerarquías, URLs o qué módulos ve cada cliente modificando un JSON en el servidor.
2. **Carga condicional ultraligera (Code-Splitting):** Los componentes y loaders se compilan en *chunks* independientes en *build-time*, pero el navegador **solo descarga el código de las rutas incluidas en el JSON activo** y únicamente cuando el usuario navega hacia ellas.
3. **Fuente única de verdad:** El mismo JSON controla las rutas, las guardias de seguridad (`beforeLoad`) y el menú de navegación lateral (Sidebar).

---

## 2. Compromisos de Type-Safety y Ventajas en Runtime

### ¿Se pierde el tipado estático de TanStack Router?
**Sí, parcialmente.** Al ensamblar el árbol en tiempo de ejecución desde un JSON, TypeScript no puede inferir las rutas en tiempo de compilación, por lo que pierdes el autocompletado estricto de paths en `<Link to="..." />` y la inferencia automática de `useLoaderData()`.

### ¿Por qué sigue compensando usar TanStack Router frente a otras alternativas?
Incluso sin inferencia estática del árbol, TanStack Router aporta tres motores de ejecución superiores para arquitecturas dinámicas:

* **Gestión de Search Params como estado de primera clase:** Validación (Zod/Valibot), parseo tipado y serialización estructural en la URL (`?page=2&filters[status]=active`) sin re-renderizados innecesarios.
* **Caché integrada tipo TanStack Query (SWR):** Cada ruta gestiona su propio ciclo de vida de datos (`staleTime`, `gcTime`, invalidación selectiva y deduplicación de peticiones) directamente en el `loader`.
* **Preloading inteligente y paralelo:** Con `defaultPreload: 'intent'`, al pasar el ratón sobre un enlace descarga en paralelo el *chunk* JS (`lazyRouteComponent`) y ejecuta el `loader` antes del clic.

### Cómo recuperar gran parte del tipado en un árbol dinámico
Si tienes un catálogo cerrado de módulos compilados (aunque cada cliente active o reordene los suyos en el JSON), puedes mantener seguridad de tipos mediante dos técnicas:

1. **Contratos tipados en Loaders y Componentes:** Cada loader define su interfaz de retorno (`Promise<AnalyticsData>`) y el componente la consume explícitamente con `useLoaderData({ strict: false }) as AnalyticsData`.
2. **Catálogo de rutas conocidas (`KnownAppPaths`):** Definir un tipo unión con los paths posibles de tu aplicación para hacer *casting* únicamente en los enlaces dinámicos del Sidebar (`to={item.fullPath as KnownAppPaths}`), manteniendo autocompletado en el resto de la app.

### Matriz de decisión: ¿Cuándo usar este enfoque?

| Escenario | Enfoque Recomendado | Motivo |
| :--- | :--- | :--- |
| **Árbol de rutas fijo**, solo se ocultan vistas según roles/permisos. | **File-Based Routing estándar** con `beforeLoad`. | Mantienes el **100% de type-safety** y el code-splitting sigue protegiendo los chunks privados. |
| **Árbol variable por cliente/tenant**, cambio de URLs, jerarquías de layouts o rutas nuevas sin recompilar. | **Ensamblador dinámico desde JSON** (esta guía). | Evitas mantener múltiples builds o redesplegar el frontend ante cambios de estructura. |

---

## 3. Estructura del Archivo JSON (`routes.json`)

El JSON actúa como plano maestro. Define la jerarquía (`children`), las claves hacia los diccionarios de código compilado (`component`, `loader`), las reglas de acceso (`auth`) y los metadatos visuales (`menu`).

```json
{
  "routes": [
    {
      "path": "/login",
      "component": "login"
    },
    {
      "path": "/dashboard",
      "component": "dashboard",
      "loader": "load-dashboard",
      "menu": {
        "label": "Inicio",
        "icon": "home",
        "order": 1
      },
      "auth": {
        "requiresAuth": true
      }
    },
    {
      "path": "/admin",
      "component": "admin-layout",
      "menu": {
        "label": "Administración",
        "icon": "shield",
        "order": 2
      },
      "auth": {
        "requiresAuth": true,
        "roles": ["ADMIN", "SUPERADMIN"],
        "redirectTo": "/login"
      },
      "children": [
        {
          "path": "/usuarios",
          "component": "users-list",
          "loader": "load-users",
          "menu": {
            "label": "Usuarios",
            "order": 1
          },
          "auth": {
            "permissions": ["users:read"],
            "redirectTo": "/unauthorized"
          }
        },
        {
          "path": "/usuarios/$userId",
          "component": "user-detail"
        }
      ]
    }
  ]
}
```

* **Rutas sin propiedad `menu`:** Existen en el router (como `/login` o rutas de detalle `/usuarios/$userId`), pero quedan ocultas en la barra de navegación.
* **Herencia de seguridad:** TanStack Router evalúa `beforeLoad` de arriba hacia abajo; proteger una ruta padre protege automáticamente a todas sus hijas.

---

## 4. Tipos y Contexto de Autenticación

Para que las rutas puedan evaluar permisos sin hacer peticiones redundantes, definimos un contexto tipado que se inyectará globalmente en el router, junto con el catálogo de rutas conocidas para mantener el tipado en los enlaces.

### `types.ts`

```ts
export type KnownAppPaths =
  | '/'
  | '/login'
  | '/unauthorized'
  | '/dashboard'
  | '/admin'
  | '/admin/usuarios'
  | '/admin/usuarios/$userId'

export interface AuthState {
  isAuthenticated: boolean
  roles: string[]
  permissions: string[]
}

export interface RouterContext {
  auth: AuthState
}

export interface RouteAuthConfig {
  requiresAuth?: boolean
  roles?: string[]
  permissions?: string[]
  redirectTo?: string
}

export interface RawRouteNode {
  path: string
  component?: string
  loader?: string
  menu?: {
    label: string
    icon?: string
    order?: number
  }
  auth?: RouteAuthConfig
  children?: RawRouteNode[]
}
```

---

## 5. Registro Compilado con Carga Diferida (Lazy Chunks)

El empaquetador (Vite, Webpack, Rollup) analiza estáticamente los `import()` para generar *chunks* separados durante el `build`.

### `registry.ts`

```ts
// Cada entrada genera un chunk JS independiente en build-time.
// No se descargan hasta que el usuario navega a esa ruta.
export const componentRegistry: Record<string, () => Promise<any>> = {
  'login': () => import('./pages/Login'),
  'dashboard': () => import('./pages/Dashboard'),
  'admin-layout': () => import('./layouts/AdminLayout'),
  'users-list': () => import('./pages/UsersList'),
  'user-detail': () => import('./pages/UserDetail'),
}

// Loaders pesados también pueden aislarse del bundle inicial
export const loaderRegistry: Record<string, (ctx: any) => Promise<any>> = {
  'load-dashboard': async (ctx) => {
    const { fetchDashboard } = await import('./loaders/dashboardLoader')
    return fetchDashboard(ctx)
  },
  'load-users': async (ctx) => {
    const { fetchUsers } = await import('./loaders/usersLoader')
    return fetchUsers(ctx)
  },
}
```

#### Ejemplo de contrato tipado entre Loader y Componente

```tsx
// loaders/dashboardLoader.ts
export interface DashboardData {
  activeUsers: number
  monthlyRevenue: number
}

export async function fetchDashboard(): Promise<DashboardData> {
  const res = await fetch('/api/dashboard')
  return res.json()
}

// pages/Dashboard.tsx
import { useLoaderData } from '@tanstack/react-router'
import { DashboardData } from '../loaders/dashboardLoader'

export function Dashboard() {
  const data = useLoaderData({ strict: false }) as DashboardData
  return <div>Ingresos del mes: {data.monthlyRevenue}</div>
}
```

> **Tip para Vite:** Si tienes decenas de vistas, puedes automatizar `componentRegistry` usando `import.meta.glob('./pages/*.tsx')` (sin `{ eager: true }`).

---

## 6. Lógica Compartida de Validación de Permisos

Extraer la evaluación de permisos a una función pura garantiza que tanto el enrutador (`beforeLoad`) como el menú visual (`Sidebar`) apliquen exactamente las mismas reglas.

### `authUtils.ts`

```ts
import { AuthState, RouteAuthConfig } from './types'

export function hasRouteAccess(auth: AuthState, authConfig?: RouteAuthConfig): boolean {
  if (!authConfig) return true

  // 1. Validar sesión activa
  if (authConfig.requiresAuth && !auth.isAuthenticated) {
    return false
  }

  // 2. Validar roles (basta con tener uno de los roles permitidos)
  if (authConfig.roles?.length) {
    const hasRole = authConfig.roles.some((role) => auth.roles.includes(role))
    if (!hasRole) return false
  }

  // 3. Validar permisos granulares (debe cumplir todos los requeridos)
  if (authConfig.permissions?.length) {
    const hasAllPermissions = authConfig.permissions.every((perm) =>
      auth.permissions.includes(perm)
    )
    if (!hasAllPermissions) return false
  }

  return true
}
```

---

## 7. Ensamblador Dinámico del Árbol de Rutas

Este módulo traduce cada nodo del JSON en una ruta real de TanStack Router, inyectando:
* La guardia de seguridad `beforeLoad`.
* El componente envuelto en `lazyRouteComponent`.
* El `loader` correspondiente.

### `routerBuilder.ts`

```ts
import {
  createRoute,
  redirect,
  lazyRouteComponent,
} from '@tanstack/react-router'
import { RawRouteNode, RouteAuthConfig, RouterContext } from './types'
import { componentRegistry, loaderRegistry } from './registry'
import { hasRouteAccess } from './authUtils'

function createAuthGuard(authConfig?: RouteAuthConfig) {
  if (!authConfig) return undefined

  return ({ context, location }: { context: RouterContext; location: any }) => {
    if (!hasRouteAccess(context.auth, authConfig)) {
      const isUnauthenticated = authConfig.requiresAuth && !context.auth.isAuthenticated

      throw redirect({
        to: authConfig.redirectTo || (isUnauthenticated ? '/login' : '/unauthorized'),
        // Si requiere login, guardamos la URL destino para volver tras autenticarse
        search: isUnauthenticated ? { redirect: location.href } : undefined,
      })
    }
  }
}

export function buildDynamicRouteTree(jsonConfig: RawRouteNode[], parentRoute: any) {
  return jsonConfig.map((node) => {
    const route = createRoute({
      getParentRoute: () => parentRoute,
      path: node.path,
      beforeLoad: createAuthGuard(node.auth),
      component:
        node.component && componentRegistry[node.component]
          ? lazyRouteComponent(componentRegistry[node.component])
          : undefined,
      loader: node.loader ? loaderRegistry[node.loader] : undefined,
    })

    if (node.children?.length) {
      route.addChildren(buildDynamicRouteTree(node.children, route))
    }

    return route
  })
}
```

> **Ventaja de rendimiento:** Como `beforeLoad` se ejecuta **antes** del `loader` y **antes** de que `lazyRouteComponent` resuelva el `import()`, si un usuario sin permisos intenta acceder a una ruta privada, **nunca se descarga el chunk JS de esa pantalla ni se ejecuta su petición de datos**.

---

## 8. Generación Dinámica de la Barra de Navegación (Sidebar)

Utilizamos el mismo JSON para construir un árbol de navegación limpio, ordenado, con rutas absolutas resueltas y filtrado según los permisos del usuario actual.

### `menuBuilder.ts`

```ts
import { AuthState, RawRouteNode } from './types'
import { hasRouteAccess } from './authUtils'

export interface MenuItem {
  fullPath: string
  label: string
  icon?: string
  children: MenuItem[]
}

// Normaliza y concatena segmentos de ruta (ej: "/admin" + "/usuarios" -> "/admin/usuarios")
function joinPaths(base: string, segment: string): string {
  const cleanBase = base.endsWith('/') ? base.slice(0, -1) : base
  const cleanSegment = segment.startsWith('/') ? segment : `/${segment}`
  return `${cleanBase}${cleanSegment}` || '/'
}

export function buildAuthorizedMenu(
  nodes: RawRouteNode[],
  auth: AuthState,
  parentPath = ''
): MenuItem[] {
  return nodes
    // 1. Filtra nodos sin acceso (corta también toda su descendencia)
    .filter((node) => hasRouteAccess(auth, node.auth))
    // 2. Ordena según la propiedad menu.order
    .sort((a, b) => (a.menu?.order ?? 99) - (b.menu?.order ?? 99))
    // 3. Transforma y resuelve hijos recursivamente
    .flatMap((node) => {
      const fullPath = joinPaths(parentPath, node.path)
      const authorizedChildren = node.children
        ? buildAuthorizedMenu(node.children, auth, fullPath)
        : []

      // Si es una ruta técnica/oculta sin 'menu', promovemos sus hijos visibles si los tuviera
      if (!node.menu) {
        return authorizedChildren
      }

      return [
        {
          fullPath,
          label: node.menu.label,
          icon: node.menu.icon,
          children: authorizedChildren,
        },
      ]
    })
}
```

### `Sidebar.tsx`

```tsx
import { useMemo } from 'react'
import { Link } from '@tanstack/react-router'
import { buildAuthorizedMenu, MenuItem } from './menuBuilder'
import { KnownAppPaths, RawRouteNode } from './types'
import { useAuth } from './useAuth' // Hook de estado global (Zustand, Context, etc.)

const iconMap: Record<string, string> = {
  home: '🏠',
  shield: '🛡️',
}

function MenuBranch({ items }: { items: MenuItem[] }) {
  if (!items.length) return null

  return (
    <ul className="space-y-1 pl-3">
      {items.map((item) => (
        <li key={item.fullPath}>
          <Link
            to={item.fullPath as KnownAppPaths}
            // Evita marcar el padre como activo si estamos en una subruta
            activeOptions={{ exact: item.children.length > 0 }}
            activeProps={{ className: 'font-bold text-blue-600 bg-blue-50' }}
            className="flex items-center gap-2 rounded px-3 py-2 text-gray-700 hover:bg-gray-100"
          >
            {item.icon && <span>{iconMap[item.icon] ?? '•'}</span>}
            <span>{item.label}</span>
          </Link>

          {item.children.length > 0 && <MenuBranch items={item.children} />}
        </li>
      ))}
    </ul>
  )
}

export function Sidebar({ routeConfig }: { routeConfig: RawRouteNode[] }) {
  const auth = useAuth()

  const menuItems = useMemo(
    () => buildAuthorizedMenu(routeConfig, auth),
    [routeConfig, auth.isAuthenticated, auth.roles, auth.permissions]
  )

  return (
    <aside className="w-64 border-r bg-white p-4">
      <nav aria-label="Navegación principal">
        <MenuBranch items={menuItems} />
      </nav>
    </aside>
  )
}
```

---

## 9. Inicialización de la Aplicación y Revalidación Reactiva

Antes de montar React, descargamos la configuración JSON correspondiente al cliente o entorno, construimos el árbol y creamos la instancia del router.

### `main.tsx`

```tsx
import { useEffect } from 'react'
import ReactDOM from 'react-dom/client'
import {
  createRootRouteWithContext,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { RouterContext, RawRouteNode } from './types'
import { buildDynamicRouteTree } from './routerBuilder'
import { useAuth } from './useAuth'

function App({ router }: { router: any }) {
  const auth = useAuth()

  // Re-evalúa las guardias beforeLoad de la ruta activa si cambia la sesión o los roles
  useEffect(() => {
    router.invalidate()
  }, [auth.isAuthenticated, auth.roles, auth.permissions, router])

  return (
    <RouterProvider
      router={router}
      context={{ auth }}
    />
  )
}

async function bootstrapApp() {
  // 1. Descargar la definición del árbol desde API / CDN
  const response = await fetch('/api/app-route-tree.json')
  const config: { routes: RawRouteNode[] } = await response.json()

  // 2. Crear ruta raíz con contexto tipado y ensamblar hijos
  const rootRoute = createRootRouteWithContext<RouterContext>()()
  const children = buildDynamicRouteTree(config.routes, rootRoute)
  const routeTree = rootRoute.addChildren(children)

  // 3. Instanciar el router con precarga inteligente al hacer hover
  const router = createRouter({
    routeTree,
    defaultPreload: 'intent',
    context: {
      auth: { isAuthenticated: false, roles: [], permissions: [] },
    },
  })

  // 4. Montar la aplicación
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <App router={router} />
  )
}

bootstrapApp()
```