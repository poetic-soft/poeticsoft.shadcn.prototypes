import { Link } from "@tanstack/react-router";
import { TenantSwitch } from "./TenantSwitch";

export function PassThroughNotFound() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-4 bg-background p-4 text-foreground">
      <p className="text-sm">Esa pantalla no está en este tenant.</p>
      <TenantSwitch />
      <Link to="/" className="text-sm text-primary underline-offset-4 hover:underline">
        Volver al inicio
      </Link>
    </div>
  );
}
