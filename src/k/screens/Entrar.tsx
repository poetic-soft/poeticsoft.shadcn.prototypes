import { Link, useLoaderData } from "@tanstack/react-router";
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
  DialogTrigger,
} from "@prototipos/ui/components/dialog";
import { ScreenTitle } from "../components/ScreenTitle";
import type { EntrarData } from "../content/types";

export default function Entrar() {
  const data = useLoaderData({ strict: false }) as EntrarData;

  return (
    <div>
      <ScreenTitle title={data.title} description={data.description} />
      <ul className="flex flex-col gap-3">
        {data.partidas.map((partida) => {
          const card = (
            <Card className={partida.to ? "transition-colors hover:bg-accent" : undefined}>
              <CardHeader>
                <CardTitle>{partida.title}</CardTitle>
                <CardDescription>{partida.when}</CardDescription>
              </CardHeader>
              <CardContent>
                <Badge variant="secondary">{partida.status}</Badge>
              </CardContent>
            </Card>
          );
          return (
            <li key={partida.id}>
              {partida.to ? (
                <Link to={partida.to} className="block">
                  {card}
                </Link>
              ) : (
                card
              )}
            </li>
          );
        })}
      </ul>
      <Dialog>
        <DialogTrigger asChild>
          <Button className="mt-4" variant="outline">
            Bases
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{data.bases.title}</DialogTitle>
            <DialogDescription>{data.bases.intro}</DialogDescription>
          </DialogHeader>
          <ul className="list-disc space-y-2 pl-5 text-sm">
            {data.bases.rules.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </DialogContent>
      </Dialog>
    </div>
  );
}
