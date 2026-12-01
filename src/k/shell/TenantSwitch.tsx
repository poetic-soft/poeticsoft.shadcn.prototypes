import { Button } from "@prototipos/ui/components/button";
import { switchTenant, usePlayerConfig } from "../player-config";

export function TenantSwitch() {
  const { catalog, tenant } = usePlayerConfig();

  return (
    <div className="flex gap-1" role="group" aria-label="Tenant">
      {catalog.tenants.map((item) => (
        <Button
          key={item.id}
          type="button"
          size="sm"
          variant={item.id === tenant.id ? "default" : "outline"}
          onClick={() => {
            if (item.id !== tenant.id) switchTenant(item.id);
          }}
        >
          {item.label}
        </Button>
      ))}
    </div>
  );
}
