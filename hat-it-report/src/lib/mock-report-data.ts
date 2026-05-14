import { MonthlyReport } from "@/types/report";

export const ALL_MONTHS = [
  { key: "2025-10", label: "October 2025" },
  { key: "2025-11", label: "November 2025" },
  { key: "2025-12", label: "December 2025" },
  { key: "2026-01", label: "January 2026" },
  { key: "2026-02", label: "February 2026" },
  { key: "2026-03", label: "March 2026" },
  { key: "2026-04", label: "April 2026" },
  { key: "2026-05", label: "May 2026" },
  { key: "2026-06", label: "June 2026" },
] as const;

export const MOCK_REPORTS: MonthlyReport[] = [
  {
    monthKey: "2026-04",
    monthLabel: "April 2026",
    date: "27.04.2026",
    participant: "K. Supawat, Kannithi",
    issues: [
      {
        no: 1,
        title: "UPS — Server shutdown (unstable electricity)",
        ticket: "T00153650",
        cat: "Infrastructure",
        status: "p",
        comment: "EOL check pending; awaiting Wigle network config",
      },
      {
        no: 2,
        title: "Global Print Service Provider project",
        ticket: "T00152866",
        cat: "Project",
        status: "p",
        comment: "Waiting for next process steps",
      },
      {
        no: 4,
        title: "Network issues — Service office fiber optic",
        ticket: "T00151919",
        cat: "Network",
        status: "d",
        comment: "Stable — no complaints after re-wiring",
      },
      {
        no: 8,
        title: "HR website — govt portal performance",
        ticket: "—",
        cat: "Network",
        status: "h",
        comment: "On hold — testing plan prepared",
      },
      {
        no: 10,
        title: "Logistics XML to structured format",
        ticket: "T00163413",
        cat: "Development",
        status: "d",
        comment: "Done; user still using",
      },
      {
        no: 12,
        title: "Open tickets status email — Mie / Philipp",
        ticket: "—",
        cat: "Comms",
        status: "d",
        comment: "Email sent with full details",
      },
    ],
  },
  {
    monthKey: "2026-03",
    monthLabel: "March 2026",
    date: "13.03.2026",
    participant: "K. Supawat, Kannithi",
    issues: [
      {
        no: 1,
        title: "UPS — Server shutdown (unstable electricity)",
        ticket: "T00153650",
        cat: "Infrastructure",
        status: "p",
        comment: "UPS received; coordinating installation with HAG IT",
      },
      {
        no: 4,
        title: "Network issues — Service office fiber optic",
        ticket: "T00151919",
        cat: "Network",
        status: "d",
        comment: "No complaints after fiber re-wiring",
      },
      {
        no: 9,
        title: "Workshop e-form — unproductive activity",
        ticket: "T00167752",
        cat: "Development",
        status: "p",
        comment: "Requirements alignment with Joerg/John",
      },
    ],
  },
  {
    monthKey: "2025-12",
    monthLabel: "December 2025",
    date: "04.12.2025",
    participant: "K. Supawat, Kannithi",
    issues: [
      {
        no: 6,
        title: "Charge Back process — HAG IT billing",
        ticket: "—",
        cat: "Finance",
        status: "d",
        comment: "Training completed; process understood",
      },
      {
        no: 8,
        title: "HR website — govt portal performance",
        ticket: "—",
        cat: "Network",
        status: "p",
        comment: "Testing HAT vs external network to isolate issue",
      },
    ],
  },
];

export const reportByMonth = new Map(MOCK_REPORTS.map((r) => [r.monthKey, r]));
