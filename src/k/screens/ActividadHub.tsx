import { Link, useLoaderData } from "@tanstack/react-router";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@prototipos/ui/components/card";
import { ScreenTitle } from "../components/ScreenTitle";
import type { ActividadData } from "../content/types";

export default function ActividadHub() {
  const data = useLoaderData({ strict: false }) as ActividadData;

  return (
    <div>
      <ScreenTitle title={data.title} description={data.description} />
      <ul className="flex flex-col gap-3">
        {data.items.map((item) => (
          <li key={item.to}>
            <Link to={item.to} className="block">
              <Card className="transition-colors hover:bg-accent">
                <CardHeader>
                  <CardTitle>{item.title}</CardTitle>
                  <CardDescription>{item.description}</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
