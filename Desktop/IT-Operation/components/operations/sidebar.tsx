"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/operations", label: "Dashboard" },
  { href: "/operations/tickets", label: "Tickets" },
  { href: "/operations/assets", label: "Assets" },
  { href: "/operations/employees", label: "Employees" },
  { href: "/operations/analytics", label: "Analytics" },
  { href: "/operations/settings", label: "Settings" },
];

type SidebarProps = {
  mobile?: boolean;
  onNavigate?: () => void;
};

export function Sidebar({ mobile = false, onNavigate }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={[
        "h-full w-full border-r border-slate-200/80 bg-white/95",
        mobile ? "rounded-2xl shadow-2xl" : "",
      ].join(" ")}
    >
      <div className="flex h-full flex-col p-5">
        <div className="mb-8 rounded-2xl border border-emerald-100 bg-emerald-50/80 p-4">
          <div className="grid grid-cols-[1fr_auto] items-center gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-emerald-700">
                IT Operations
              </p>
              <p className="mt-1 font-[family-name:var(--font-ops-display)] text-base font-semibold leading-tight text-slate-900">
                Intelligence Hub
              </p>
              <p className="mt-1 text-[11px] font-medium text-emerald-700/90">by Supawat.</p>
            </div>
            <div className="relative h-16 w-16 overflow-hidden rounded-lg border border-emerald-200 bg-white p-1 shadow-sm">
              <Image
                src="/images/herrenknecht-30th-logo.png"
                alt="30 years of Herrenknecht Thailand logo"
                fill
                className="object-contain p-0.5"
                sizes="64px"
              />
            </div>
          </div>
        </div>

        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={[
                  "group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                  isActive
                    ? "bg-emerald-600 text-white shadow-lg shadow-emerald-600/25"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
                ].join(" ")}
              >
                <span>{item.label}</span>
                <span
                  className={[
                    "h-2 w-2 rounded-full",
                    isActive ? "bg-white/80" : "bg-transparent group-hover:bg-slate-300",
                  ].join(" ")}
                />
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs text-slate-500">System Status</p>
          <p className="mt-1 text-sm font-semibold text-slate-900">All services operational</p>
          <p className="mt-2 text-xs text-emerald-700">Updated 2 minutes ago</p>
        </div>
      </div>
    </aside>
  );
}
