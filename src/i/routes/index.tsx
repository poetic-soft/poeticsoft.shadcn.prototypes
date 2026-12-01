import { useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";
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
  DialogHeader,
  DialogTitle,
} from "@prototipos/ui/components/dialog";
import { cn } from "@prototipos/ui/lib/utils";
import { transitionFor } from "../motion/preset";
import { Score } from "../motion/score";

export const Route = createFileRoute("/")({
  component: ListPage,
});

type Row = { id: string; name: string; score: number };

const SEED: Row[] = [
  { id: "ana", name: "Ana", score: 980 },
  { id: "luis", name: "Luis", score: 910 },
  { id: "maria", name: "María", score: 870 },
  { id: "nora", name: "Nora", score: 840 },
  { id: "ivan", name: "Iván", score: 790 },
];

function ListPage() {
  const reduced = useReducedMotion() === true;
  const [rows, setRows] = useState(SEED);
  const [openId, setOpenId] = useState<string | null>(null);
  const open = rows.find((row) => row.id === openId) ?? null;

  function bump(id: string) {
    setRows((prev) =>
      prev
        .map((row) => (row.id === id ? { ...row, score: row.score + 40 } : row))
        .sort((a, b) => b.score - a.score),
    );
  }

  function shuffle() {
    setRows((prev) =>
      prev
        .map((row) => ({
          ...row,
          score: 700 + Math.floor(Math.random() * 400),
        }))
        .sort((a, b) => b.score - a.score),
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <CardTitle>Lista</CardTitle>
          <Badge variant="secondary">Motion layout</Badge>
        </div>
        <CardDescription>
          Sube puntos y la fila se reordena con <code>layout</code>. La ficha
          de Ana comparte el nombre de view transition{" "}
          <code>hero-player</code> con el panel de la ruta Paneles.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={shuffle}>
            Reordenar
          </Button>
        </div>

        <LayoutGroup>
          <ul className="flex flex-col gap-2">
            {rows.map((row, index) => (
              <motion.li
                key={row.id}
                layout
                className={cn(
                  "flex flex-wrap items-center gap-3 rounded-md border border-border bg-card px-3 py-2",
                  row.id === "ana" && "vt-hero",
                )}
                initial={reduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  layout: transitionFor(reduced),
                  opacity: {
                    ...transitionFor(reduced),
                    delay: reduced ? 0 : index * 0.04,
                  },
                  y: {
                    ...transitionFor(reduced),
                    delay: reduced ? 0 : index * 0.04,
                  },
                }}
              >
                <span className="w-6 text-sm text-muted-foreground">
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{row.name}</p>
                  <p className="text-sm text-muted-foreground">
                    <Score value={row.score} /> puntos
                  </p>
                </div>
                {index < 3 ? (
                  <Badge variant="outline">Top {index + 1}</Badge>
                ) : null}
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => bump(row.id)}
                >
                  +40
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => setOpenId(row.id)}
                >
                  Ficha
                </Button>
                {row.id === "ana" ? (
                  <Link
                    to="/paneles"
                    className="text-sm text-primary underline-offset-4 hover:underline"
                  >
                    Abrir panel
                  </Link>
                ) : null}
              </motion.li>
            ))}
          </ul>
        </LayoutGroup>
      </CardContent>

      <Dialog
        open={open !== null}
        onOpenChange={(next) => {
          if (!next) setOpenId(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{open?.name ?? "Ficha"}</DialogTitle>
            <DialogDescription>
              Diálogo Radix. El puesto sale de la lista animada.
            </DialogDescription>
          </DialogHeader>
          {open ? (
            <p className="text-sm">
              Puesto {rows.findIndex((row) => row.id === open.id) + 1} ·{" "}
              <Score value={open.score} /> puntos
            </p>
          ) : null}
        </DialogContent>
      </Dialog>
    </Card>
  );
}
