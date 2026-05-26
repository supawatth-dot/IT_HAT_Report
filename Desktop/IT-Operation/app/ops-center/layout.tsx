import { ReactNode } from "react";
import { AppShell } from "@/components/ops-center/app-shell";

export default function OpsCenterLayout({ children }: { children: ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
