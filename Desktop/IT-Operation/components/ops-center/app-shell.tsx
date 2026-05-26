"use client";

import { ReactNode, useState } from "react";
import { motion } from "framer-motion";
import { Sidebar } from "@/components/ops-center/sidebar";
import { Topbar } from "@/components/ops-center/topbar";

type AppShellProps = {
  children: ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen">
      <div className="mx-auto grid min-h-screen max-w-[1800px] grid-cols-1 md:grid-cols-[300px_1fr] p-3 md:p-4">
        <div className="hidden md:block">
          <Sidebar />
        </div>

        <div className="glass-panel ml-0 overflow-hidden rounded-2xl border border-white/10 md:ml-4">
          <Topbar onOpenSidebar={() => setOpen(true)} />
          <main className="p-4 md:p-6">
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
              {children}
            </motion.div>
          </main>
        </div>
      </div>

      {open ? (
        <div className="fixed inset-0 z-50 bg-black/60 p-4 md:hidden">
          <div className="h-full w-72 max-w-[90vw]">
            <Sidebar onNavigate={() => setOpen(false)} />
          </div>
        </div>
      ) : null}
    </div>
  );
}
