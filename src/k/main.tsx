import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import {
  RouterProvider,
  createRootRoute,
  createRouter,
  retainSearchParams,
} from "@tanstack/react-router";
import { applyTokens, loadCatalog, loadTenant } from "./bootstrap/load";
import { PlayerConfigProvider } from "./player-config";
import { buildMenu } from "./router/menuBuilder";
import { buildDynamicRouteTree } from "./router/routerBuilder";
import { PassThroughNotFound } from "./shell/NotFound";
import "./index.css";

async function boot(requested: string | null) {
  const catalog = await loadCatalog();
  const known = catalog.tenants.some((item) => item.id === requested);
  const tenantId = known && requested ? requested : catalog.default;
  if (requested !== tenantId) {
    const url = new URL(window.location.href);
    url.searchParams.set("tenant", tenantId);
    window.history.replaceState(null, "", url);
  }

  const tenant = await loadTenant(tenantId);
  window.sessionStorage.setItem(TENANT_KEY, tenantId);
  applyTokens(tenant.tokens);

  const rootRoute = createRootRoute({
    notFoundComponent: PassThroughNotFound,
    search: {
      middlewares: [retainSearchParams(["tenant"])],
    },
  });
  const routeTree = rootRoute.addChildren(
    buildDynamicRouteTree(tenant.routes, rootRoute),
  );
  const router = createRouter({
    routeTree,
    basepath: "/prototipo/k",
    defaultPreload: "intent",
  });

  return {
    router,
    config: { catalog, tenant, menu: buildMenu(tenant.routes) },
  };
}

const TENANT_KEY = "k-tenant";
const fromQuery = new URLSearchParams(window.location.search).get("tenant");
const requested =
  fromQuery ?? window.sessionStorage.getItem(TENANT_KEY);
const rootEl = document.getElementById("root");
if (!rootEl) throw new Error("Falta #root");

boot(requested)
  .then(({ router, config }) => {
    createRoot(rootEl).render(
      <StrictMode>
        <PlayerConfigProvider value={config}>
          <RouterProvider router={router} />
        </PlayerConfigProvider>
      </StrictMode>,
    );
  })
  .catch((error: unknown) => {
    rootEl.textContent =
      error instanceof Error ? error.message : "No se pudo cargar el tenant";
  });
