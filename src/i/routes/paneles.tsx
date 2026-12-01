import { useState } from "react";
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
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@prototipos/ui/components/collapsible";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@prototipos/ui/components/dialog";
import { Input } from "@prototipos/ui/components/input";
import { Label } from "@prototipos/ui/components/label";
import {
  Panel,
  PanelDescription,
  PanelOverlay,
  PanelTitle,
} from "@prototipos/ui/components/custom/panel";
import { ScrollArea } from "@prototipos/ui/components/scroll-area";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@prototipos/ui/components/table";
import { cn } from "@prototipos/ui/lib/utils";
import { transitionFor } from "../motion/preset";
import { runViewTransition } from "../motion/view-transition";

export const Route = createFileRoute("/paneles")({
  component: PanelsPage,
});

type Stage = "resumen" | "hitos";

const HITOS = [
  { id: "u1", name: "Unidad 1", state: "Hecha" },
  { id: "u2", name: "Unidad 2", state: "Abierta" },
  { id: "u3", name: "Unidad 3", state: "Cerrada" },
  { id: "u4", name: "Unidad 4", state: "Cerrada" },
  { id: "u5", name: "Unidad 5", state: "Cerrada" },
] as const;

function PanelsPage() {
  const reduced = useReducedMotion() === true;
  const [stage, setStage] = useState<Stage>("resumen");
  const [notes, setNotes] = useState<string[]>([
    "Llegó primera en la última jornada.",
  ]);
  const [draft, setDraft] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [stackOpen, setStackOpen] = useState(false);

  function show(next: Stage) {
    if (next === stage) return;
    runViewTransition(() => setStage(next), ["stage"]);
  }

  return (
    <div className="flex flex-col gap-4">
      <Panel className="vt-hero">
        <PanelOverlay>
          <PanelTitle>Ficha de Ana</PanelTitle>
          <PanelDescription>
            Mismo nombre de transición que su fila en la lista. Al entrar desde
            Lista, la tarjeta y este panel se continúan.
          </PanelDescription>
        </PanelOverlay>
      </Panel>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle>Pantallas</CardTitle>
            <Badge variant="secondary">View Transition</Badge>
          </div>
          <CardDescription>
            Resumen e hitos cambian dentro de la ruta con{" "}
            <code>startViewTransition</code>. El diálogo es Radix; el aviso de
            debajo entra y sale con Motion.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant={stage === "resumen" ? "default" : "outline"}
              onClick={() => show("resumen")}
            >
              Resumen
            </Button>
            <Button
              type="button"
              variant={stage === "hitos" ? "default" : "outline"}
              onClick={() => show("hitos")}
            >
              Hitos
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setStackOpen((open) => !open)}
            >
              {stackOpen ? "Cerrar aviso" : "Aviso"}
            </Button>
          </div>

          <div className="vt-stage">
            {stage === "resumen" ? (
              <div className="flex flex-col gap-3">
                <Collapsible defaultOpen>
                  <CollapsibleTrigger asChild>
                    <Button type="button" variant="outline" size="sm">
                      Notas ({notes.length})
                    </Button>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="pt-3">
                    <ul className="flex flex-col gap-2 text-sm">
                      {notes.map((note, index) => (
                        <li
                          key={`${index}-${note}`}
                          className="rounded-md border border-border px-3 py-2"
                        >
                          {note}
                        </li>
                      ))}
                    </ul>
                  </CollapsibleContent>
                </Collapsible>
                <div>
                  <Button type="button" onClick={() => setDialogOpen(true)}>
                    Añadir nota
                  </Button>
                </div>
              </div>
            ) : (
              <ScrollArea className="h-56 rounded-md border border-border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Unidad</TableHead>
                      <TableHead className="text-right">Estado</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {HITOS.map((hito) => (
                      <TableRow key={hito.id}>
                        <TableCell>{hito.name}</TableCell>
                        <TableCell className="text-right">
                          <Badge
                            variant={
                              hito.state === "Hecha" ? "default" : "outline"
                            }
                          >
                            {hito.state}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </ScrollArea>
            )}
          </div>

          <AnimatePresence initial={false}>
            {stackOpen ? (
              <motion.aside
                key="aviso"
                className={cn(
                  "rounded-md border border-border bg-secondary px-4 py-3 text-sm text-secondary-foreground",
                )}
                initial={reduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: 8 }}
                transition={transitionFor(reduced, "fast")}
              >
                Aviso de pantalla: aparece y se retira sin cambiar de ruta.
              </motion.aside>
            ) : null}
          </AnimatePresence>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nueva nota</DialogTitle>
            <DialogDescription>
              Se añade a la lista del resumen. No sale de esta página.
            </DialogDescription>
          </DialogHeader>
          <form
            className="flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              const text = draft.trim();
              if (!text) return;
              setNotes((prev) => [text, ...prev]);
              setDraft("");
              setDialogOpen(false);
              setStage("resumen");
            }}
          >
            <div className="flex flex-col gap-2">
              <Label htmlFor="note">Nota</Label>
              <Input
                id="note"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
              />
            </div>
            <DialogFooter>
              <Button type="submit">Guardar</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
