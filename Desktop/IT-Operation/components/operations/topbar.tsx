"use client";

type TopbarProps = {
  onOpenMenu: () => void;
};

export function Topbar({ onOpenMenu }: TopbarProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1600px] items-center gap-3 px-4 md:px-7">
        <button
          type="button"
          onClick={onOpenMenu}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 md:hidden"
          aria-label="Open navigation"
        >
          <span className="text-lg leading-none">=</span>
        </button>

        <div className="relative w-full max-w-lg">
          <input
            aria-label="Search"
            placeholder="Search tickets, assets, employees..."
            className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-4 pr-10 text-sm text-slate-900 outline-none ring-emerald-500 transition focus:ring-2"
          />
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
            /
          </span>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <button className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-100">
            Notifications
          </button>
          <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span className="font-medium text-slate-700">Executive View</span>
          </div>
        </div>
      </div>
    </header>
  );
}
