import { ReactNode } from "react";
import { Manrope, Sora } from "next/font/google";
import { OperationsShell } from "../../components/operations/operations-shell";

type OperationsLayoutProps = {
  children: ReactNode;
};

const manrope = Manrope({ subsets: ["latin"], variable: "--font-ops-body" });
const sora = Sora({ subsets: ["latin"], variable: "--font-ops-display" });

export default function OperationsLayout({ children }: OperationsLayoutProps) {
  return (
    <div className={`${manrope.variable} ${sora.variable} font-[family-name:var(--font-ops-body)]`}>
      <OperationsShell>{children}</OperationsShell>
    </div>
  );
}
