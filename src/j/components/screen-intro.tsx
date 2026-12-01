export function ScreenIntro({
  kicker,
  title,
  intro,
}: {
  kicker: string;
  title: string;
  intro: string;
}) {
  return (
    <header className="flex flex-col gap-1">
      <p className="text-sm font-medium text-primary">{kicker}</p>
      <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
      <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
        {intro}
      </p>
    </header>
  );
}
