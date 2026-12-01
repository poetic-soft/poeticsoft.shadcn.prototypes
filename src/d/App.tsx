import { useEffect, useState } from "react";
import { Button } from "@prototipos/ui/components/button";
import { Label } from "@prototipos/ui/components/label";
import {
  Panel,
  PanelDescription,
  PanelOverlay,
  PanelTitle,
} from "@prototipos/ui/components/custom/panel";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@prototipos/ui/components/table";

const TOKEN_OPTIONS = [
  { id: "a-a", label: "a-a (azul)" },
  { id: "a-b", label: "a-b (violeta)" },
  { id: "b-a", label: "b-a (verde)" },
  { id: "b-b", label: "b-b (rosa)" },
] as const;

const INVOICES = [
  { id: "INV001", status: "Paid", method: "Credit Card", amount: "$250.00" },
  { id: "INV002", status: "Pending", method: "PayPal", amount: "$150.00" },
  { id: "INV003", status: "Unpaid", method: "Bank Transfer", amount: "$350.00" },
] as const;

function setTokensHref(id: string) {
  const el = document.getElementById("ds-tokens") as HTMLLinkElement | null;
  if (el) el.href = `/prototipo/tokens/${id}.css`;
}

export default function App() {
  const [dark, setDark] = useState(false);
  const [tokens, setTokens] = useState("a-b");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  useEffect(() => {
    setTokensHref(tokens);
  }, [tokens]);

  return (
    <main className="min-h-screen bg-background text-foreground font-sans p-6">
      <div className="mx-auto flex max-w-lg flex-col gap-8">
        <header className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="text-xl font-semibold">App D</h1>
              <p className="text-sm text-muted-foreground">
                Imagen semántica: Panel custom + Table shadcn
              </p>
            </div>
            <Button variant="outline" onClick={() => setDark((v) => !v)}>
              {dark ? "Light" : "Dark"}
            </Button>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="tokens">Preset tokens</Label>
            <select
              id="tokens"
              className="h-10 rounded-md border border-input bg-background px-3 text-sm text-foreground"
              value={tokens}
              onChange={(e) => setTokens(e.target.value)}
            >
              {TOKEN_OPTIONS.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        </header>

        <section className="flex flex-col gap-2">
          <h2 className="text-sm font-medium">Panel (custom)</h2>
          <Panel className="min-h-48">
            <PanelOverlay>
              <PanelTitle>Fondo en el componente</PanelTitle>
              <PanelDescription>
                <code className="text-panel-foreground/90">bg-panel</code> va
                en el root de Panel.
              </PanelDescription>
            </PanelOverlay>
          </Panel>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-sm font-medium">
            Table — vía 1: wrapper (Table intacta)
          </h2>
          <p className="text-sm text-muted-foreground">
            El look vive fuera; Table no conoce assets.
          </p>
          <div className="overflow-hidden rounded-md border border-border bg-panel bg-cover bg-center p-4">
            <div className="rounded-md bg-background/90 backdrop-blur-sm">
              <Table>
                <TableCaption>Invoices — wrapper + bg-panel</TableCaption>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-24">Invoice</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {INVOICES.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell className="font-medium">{row.id}</TableCell>
                      <TableCell>{row.status}</TableCell>
                      <TableCell>{row.method}</TableCell>
                      <TableCell className="text-right">{row.amount}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-sm font-medium">
            Table — vía 2: className en el root shadcn
          </h2>
          <p className="text-sm text-muted-foreground">
            Misma utilidad semántica en el{" "}
            <code className="text-foreground">&lt;table&gt;</code> vía{" "}
            <code className="text-foreground">className</code>.
          </p>
          <div className="overflow-hidden rounded-md border border-border">
            <Table className="bg-panel bg-cover bg-center text-panel-foreground">
              <TableCaption className="text-panel-foreground/80 px-2 pb-3">
                Invoices — className=&quot;bg-panel…&quot;
              </TableCaption>
              <TableHeader>
                <TableRow className="border-panel-foreground/20 hover:bg-transparent">
                  <TableHead className="w-24 text-panel-foreground/80">
                    Invoice
                  </TableHead>
                  <TableHead className="text-panel-foreground/80">
                    Status
                  </TableHead>
                  <TableHead className="text-panel-foreground/80">
                    Method
                  </TableHead>
                  <TableHead className="text-right text-panel-foreground/80">
                    Amount
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {INVOICES.map((row) => (
                  <TableRow
                    key={row.id}
                    className="border-panel-foreground/20 hover:bg-black/20"
                  >
                    <TableCell className="font-medium">{row.id}</TableCell>
                    <TableCell>{row.status}</TableCell>
                    <TableCell>{row.method}</TableCell>
                    <TableCell className="text-right">{row.amount}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </section>

        <p className="text-sm text-muted-foreground">
          En ambos casos:{" "}
          <code className="text-foreground">bg-panel</code> →{" "}
          <code className="text-foreground">--image-panel</code> →{" "}
          <code className="text-foreground">/prototipo/assets/images/…</code>.
          Sin URLs en el componente Table.
        </p>
      </div>
    </main>
  );
}
