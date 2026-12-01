import { useLoaderData } from "@tanstack/react-router";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@prototipos/ui/components/card";
import { ScreenTitle } from "../components/ScreenTitle";
import type { PuntosData } from "../content/types";

export default function Puntos() {
  const data = useLoaderData({ strict: false }) as PuntosData;

  return (
    <div>
      <ScreenTitle title={data.title} description={data.description} />
      <ul className="flex flex-col gap-3">
        {data.lines.map((line) => (
          <li key={line.id}>
            <Card>
              <CardHeader>
                <CardTitle>{line.amount}</CardTitle>
                <CardDescription>{line.reason}</CardDescription>
              </CardHeader>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}
