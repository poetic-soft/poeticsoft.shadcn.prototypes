import {
  Component,
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Badge } from "@prototipos/ui/components/badge";
import { Button } from "@prototipos/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@prototipos/ui/components/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@prototipos/ui/components/dialog";
import { burst } from "../motion/confetti";
import { transitionFor } from "../motion/preset";
import { Score } from "../motion/score";

const LottieBadge = lazy(() => import("../players/lottie-badge"));
const RiveMascot = lazy(() => import("../players/rive-mascot"));

export const Route = createFileRoute("/celebrar")({
  component: CelebratePage,
});

type Kind = "xp" | "level" | "top" | "unit";

type Item = { id: number; kind: Kind };

const COPY: Record<Kind, { title: string; body: string }> = {
  xp: {
    title: "+40 puntos",
    body: "El número entra con un muelle de Motion y un burst corto de confetti.",
  },
  level: {
    title: "Nivel alcanzado",
    body: "Secuencia dotLottie. El reproductor se descarga al abrir esta celebración.",
  },
  top: {
    title: "Top 3",
    body: "canvas-confetti desde los dos lados. Con movimiento reducido no dispara.",
  },
  unit: {
    title: "Unidad completada",
    body: "Rive con máquina de estados. El runtime entra en su propio chunk.",
  },
};

function CelebratePage() {
  const reduced = useReducedMotion() === true;
  const nextId = useRef(1);
  const [queue, setQueue] = useState<Item[]>([]);
  const current = queue[0] ?? null;
  const waiting = Math.max(0, queue.length - 1);

  useEffect(() => {
    if (!current) return;
    if (current.kind !== "xp" && current.kind !== "top") return;
    void burst(current.kind);
  }, [current]);

  function enqueue(kind: Kind) {
    const id = nextId.current++;
    setQueue((prev) => [...prev, { id, kind }]);
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <CardTitle>Celebrar</CardTitle>
          <Badge variant="secondary">cola de una en una</Badge>
          {waiting > 0 ? <Badge variant="outline">en cola {waiting}</Badge> : null}
        </div>
        <CardDescription>
          Los eventos se muestran en orden, sin montar Lottie ni Rive hasta que
          toca su celebración. Cerrar el diálogo vacía la cola.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-2">
        <Button type="button" onClick={() => enqueue("xp")}>
          Sumar XP
        </Button>
        <Button type="button" variant="outline" onClick={() => enqueue("level")}>
          Subir nivel
        </Button>
        <Button type="button" variant="outline" onClick={() => enqueue("top")}>
          Top 3
        </Button>
        <Button type="button" variant="outline" onClick={() => enqueue("unit")}>
          Unidad hecha
        </Button>
      </CardContent>

      <Dialog
        open={current !== null}
        onOpenChange={(open) => {
          if (!open) setQueue([]);
        }}
      >
        <DialogContent aria-live="polite">
          <AnimatePresence mode="wait">
            {current ? (
              <motion.div
                key={current.id}
                className="flex flex-col gap-4"
                initial={reduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -8 }}
                transition={transitionFor(reduced)}
              >
                <DialogHeader>
                  <DialogTitle>{COPY[current.kind].title}</DialogTitle>
                  <DialogDescription>{COPY[current.kind].body}</DialogDescription>
                  {waiting > 0 ? (
                    <Badge variant="outline">en cola {waiting}</Badge>
                  ) : null}
                </DialogHeader>

                {current.kind === "xp" ? (
                  <p className="text-3xl font-semibold">
                    +<Score value={40} from={0} />
                  </p>
                ) : null}

                {current.kind === "level" ? (
                  <PlayerBoundary resetKey={current.id}>
                    {reduced ? (
                      <Badge variant="secondary">Secuencia en pausa</Badge>
                    ) : (
                      <Suspense fallback={<PlayerWait label="Cargando Lottie…" />}>
                        <LottieBadge />
                      </Suspense>
                    )}
                  </PlayerBoundary>
                ) : null}

                {current.kind === "top" ? (
                  <p className="text-sm text-muted-foreground">
                    {reduced
                      ? "Confetti desactivado por prefers-reduced-motion."
                      : "Confetti en curso."}
                  </p>
                ) : null}

                {current.kind === "unit" ? (
                  <PlayerBoundary resetKey={current.id}>
                    {reduced ? (
                      <Badge variant="secondary">Rive en pausa</Badge>
                    ) : (
                      <Suspense fallback={<PlayerWait label="Cargando Rive…" />}>
                        <RiveMascot />
                      </Suspense>
                    )}
                  </PlayerBoundary>
                ) : null}

                <div className="flex flex-wrap gap-2">
                  <Button type="button" size="sm" variant="secondary" onClick={() => enqueue("xp")}>
                    + XP
                  </Button>
                  <Button type="button" size="sm" variant="secondary" onClick={() => enqueue("level")}>
                    + Nivel
                  </Button>
                  <Button type="button" size="sm" variant="secondary" onClick={() => enqueue("top")}>
                    + Top 3
                  </Button>
                  <Button type="button" size="sm" variant="secondary" onClick={() => enqueue("unit")}>
                    + Unidad
                  </Button>
                </div>
                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setQueue((prev) => prev.slice(1))}
                  >
                    {waiting > 0 ? "Siguiente" : "Listo"}
                  </Button>
                </DialogFooter>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </DialogContent>
      </Dialog>
    </Card>
  );
}

function PlayerWait({ label }: { label: string }) {
  return <p className="text-sm text-muted-foreground">{label}</p>;
}

class PlayerBoundary extends Component<
  { children: ReactNode; resetKey: number },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidUpdate(prev: { resetKey: number }) {
    if (prev.resetKey !== this.props.resetKey && this.state.failed) {
      this.setState({ failed: false });
    }
  }

  render() {
    if (this.state.failed) {
      return (
        <p className="text-sm text-muted-foreground">
          No se pudo cargar la animación.
        </p>
      );
    }
    return this.props.children;
  }
}
