import { useLoaderData } from "@tanstack/react-router";
import { Alert, AlertDescription, AlertTitle } from "@prototipos/ui/components/alert";
import { ScreenTitle } from "../components/ScreenTitle";
import type { AvisosData } from "../content/types";

export default function Avisos() {
  const data = useLoaderData({ strict: false }) as AvisosData;

  return (
    <div>
      <ScreenTitle title={data.title} description={data.description} />
      <ul className="flex flex-col gap-3">
        {data.items.map((item) => (
          <li key={item.id}>
            <Alert variant={item.variant}>
              <AlertTitle>{item.title}</AlertTitle>
              <AlertDescription>{item.description}</AlertDescription>
            </Alert>
          </li>
        ))}
      </ul>
    </div>
  );
}
