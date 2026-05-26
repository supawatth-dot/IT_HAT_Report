"use client";

import { motion } from "framer-motion";
import { ReactNode, useState } from "react";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";

type OperationsShellProps = {
  children: ReactNode;
};

export function OperationsShell({ children }: OperationsShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto grid min-h-screen max-w-[1800px] grid-cols-1 md:grid-cols-[280px_1fr]">
        <div className="hidden md:block">
          <Sidebar />
        </div>

        <div className="flex min-h-screen flex-col">
          <Topbar onOpenMenu={() => setMobileMenuOpen(true)} />
          <main className="flex-1 p-4 md:p-7">
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
            >
              {children}
            </motion.div>
          </main>
        </div>
      </div>

      {mobileMenuOpen ? (
        <div className="fixed inset-0 z-40 bg-slate-900/40 p-4 md:hidden">
          <div className="mb-3 flex justify-end">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl bg-white px-3 py-2 text-sm font-medium text-slate-700"
            >
              Close
            </button>
          </div>
          <div className="h-[calc(100%-44px)]">
            <Sidebar mobile onNavigate={() => setMobileMenuOpen(false)} />
          </div>
        </div>
      ) : null}
    </div>
  );
}
