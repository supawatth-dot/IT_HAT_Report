"use client";

import { ticketRows } from "@/lib/operations-data";

function toCsv() {
  const headers = ["Ticket", "Subject", "Priority", "Owner", "Status"];
  const rows = ticketRows.map((item) => [item.id, item.subject, item.priority, item.owner, item.status]);
  const allRows = [headers, ...rows];

  return allRows
    .map((row) =>
      row
        .map((value) => `"${String(value).replaceAll('"', '""')}"`)
        .join(","),
    )
    .join("\n");
}

export function TicketsReportButton() {
  const handleCreateReport = () => {
    const csv = toCsv();
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const date = new Date().toISOString().slice(0, 10);

    link.href = url;
    link.setAttribute("download", `tickets-report-${date}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <button
      onClick={handleCreateReport}
      className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
      type="button"
    >
      Create Report
    </button>
  );
}
