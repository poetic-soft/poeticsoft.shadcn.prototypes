import { useLoaderData } from "@tanstack/react-router";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@prototipos/ui/components/card";
import { Progress } from "@prototipos/ui/components/progress";
import { ScreenTitle } from "../components/ScreenTitle";
import type { InicioData } from "../content/types";

export default function Inicio() {
  const data = useLoaderData({ strict: false }) as InicioData;

  return (
    <div>
      <ScreenTitle title={data.title} description={data.description} />
      <div className="mb-4">
        <div className="mb-2 flex items-baseline justify-between gap-3 text-sm">
          <span>Progreso</span>
          <span className="text-muted-foreground">{data.progress.label}</span>
        </div>
        <Progress value={data.progress.value} />
      </div>
      <Card>
        <CardHeader>
          <CardDescription>Unidad</CardDescription>
          <CardTitle>{data.unidad.title}</CardTitle>
          <CardDescription>{data.unidad.description}</CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
