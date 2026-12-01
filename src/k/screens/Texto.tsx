import { useLoaderData } from "@tanstack/react-router";
import { Alert, AlertDescription, AlertTitle } from "@prototipos/ui/components/alert";
import { ScreenTitle } from "../components/ScreenTitle";
import type { TextoData } from "../content/types";

export default function Texto() {
  const data = useLoaderData({ strict: false }) as TextoData;
  const image = data.image
    ? `${import.meta.env.BASE_URL}${data.image}`
    : undefined;

  return (
    <article>
      <ScreenTitle title={data.title} description={data.description} />
      <h3 className="mb-3 text-base font-medium">{data.heading}</h3>
      <div className="space-y-3 text-sm leading-relaxed">
        {data.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
      {image ? (
        <figure className="mt-4 overflow-hidden rounded-md border border-border bg-muted">
          <img src={image} alt={data.imageAlt ?? ""} className="w-full" />
        </figure>
      ) : null}
      {data.notice ? (
        <Alert className="mt-4">
          <AlertTitle>{data.notice.title}</AlertTitle>
          <AlertDescription>{data.notice.description}</AlertDescription>
        </Alert>
      ) : null}
      {data.list ? (
        <div className="mt-4">
          <h4 className="mb-2 text-sm font-medium">{data.list.title}</h4>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {data.list.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </article>
  );
}
