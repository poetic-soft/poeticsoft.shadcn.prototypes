import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Badge } from "@prototipos/ui/components/badge";
import { Button } from "@prototipos/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@prototipos/ui/components/card";
import { Checkbox } from "@prototipos/ui/components/checkbox";
import { Label } from "@prototipos/ui/components/label";
import { Separator } from "@prototipos/ui/components/separator";

export const Route = createFileRoute("/self-eval")({
  component: SelfEvalPage,
});

const ITEMS = [
  { id: "clarity", label: "Comunico con claridad" },
  { id: "delivery", label: "Cumplo plazos" },
  { id: "collab", label: "Colaboro bien en equipo" },
] as const;

function SelfEvalPage() {
  const [checked, setChecked] = useState<Record<string, boolean>>({
    clarity: true,
    delivery: false,
    collab: true,
  });

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <CardTitle>Autoevaluación</CardTitle>
          <Badge variant="outline">ruta /self-eval</Badge>
        </div>
        <CardDescription>
          Otra sección con su propio chunk (Checkbox + estado local).
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {ITEMS.map((item, i) => (
          <div key={item.id} className="flex flex-col gap-3">
            {i > 0 ? <Separator /> : null}
            <div className="flex items-center gap-3">
              <Checkbox
                id={item.id}
                checked={checked[item.id]}
                onCheckedChange={(v) =>
                  setChecked((prev) => ({ ...prev, [item.id]: v === true }))
                }
              />
              <Label htmlFor={item.id}>{item.label}</Label>
            </div>
          </div>
        ))}
      </CardContent>
      <CardFooter>
        <Button
          type="button"
          variant="secondary"
          onClick={() =>
            setChecked({ clarity: false, delivery: false, collab: false })
          }
        >
          Reset
        </Button>
      </CardFooter>
    </Card>
  );
}
