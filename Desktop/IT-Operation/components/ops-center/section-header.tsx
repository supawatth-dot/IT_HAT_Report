import { Button } from "@/components/ui/button";

type SectionHeaderProps = {
  title: string;
  subtitle: string;
  actionLabel?: string;
};

export function SectionHeader({ title, subtitle, actionLabel }: SectionHeaderProps) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight md:text-3xl">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
      </div>
      {actionLabel ? <Button variant="outline">{actionLabel}</Button> : null}
    </div>
  );
}
