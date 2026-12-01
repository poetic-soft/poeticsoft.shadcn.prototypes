import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider, createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import { routeTransitionTypes } from "./motion/preset";
import "./index.css";

const router = createRouter({
  routeTree,
  basepath: "/prototipo/i",
  defaultPreload: "intent",
  defaultViewTransition: {
    types: routeTransitionTypes,
  },
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
