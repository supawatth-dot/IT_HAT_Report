import { ReactNode } from "react";

type SectionHeaderProps = {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  action?: ReactNode;
};

export function SectionHeader({ title, subtitle, actionLabel, action }: SectionHeaderProps) {
  return (
    <div className="mb-5 flex items-center justify-between gap-3">
      <div>
        <h2 className="font-[family-name:var(--font-ops-display)] text-xl font-semibold tracking-tight text-slate-900 md:text-2xl">
          {title}
        </h2>
        {subtitle ? <p className="mt-1 text-sm text-slate-500">{subtitle}</p> : null}
      </div>
      {action ? (
        action
      ) : actionLabel ? (
        <button className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 hover:bg-slate-100">
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}
