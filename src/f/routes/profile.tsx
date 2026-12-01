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
import { Input } from "@prototipos/ui/components/input";
import { Label } from "@prototipos/ui/components/label";

export const Route = createFileRoute("/profile")({
  component: ProfilePage,
});

function ProfilePage() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <CardTitle>Perfil</CardTitle>
          <Badge variant="secondary">ruta /profile</Badge>
        </div>
        <CardDescription>
          Sección independiente: form con Input / Label.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="name">Nombre</Label>
          <Input id="name" defaultValue="Demo User" />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" defaultValue="demo@playmotiv.com" />
        </div>
      </CardContent>
      <CardFooter>
        <Button type="button">Guardar (demo)</Button>
      </CardFooter>
    </Card>
  );
}
