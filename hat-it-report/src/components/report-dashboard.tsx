"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as XLSX from "xlsx";
import { ALL_MONTHS, reportByMonth } from "@/lib/mock-report-data";
import { Issue, MonthlyReport } from "@/types/report";
import { createClient } from "@/lib/supabase/client";

const STATUS_LABEL: Record<Issue["status"], string> = {
  d: "Done",
  p: "In-progress",
  h: "On-hold",
  n: "Not raised",
};

const STATUS_CLASS: Record<Issue["status"], string> = {
  d: "bg-emerald-100 text-emerald-700",
  p: "bg-amber-100 text-amber-700",
  h: "bg-rose-100 text-rose-700",
  n: "bg-stone-100 text-stone-600",
};

function getStats(report?: MonthlyReport) {
  if (!report) return { total: 0, done: 0, progress: 0, hold: 0, rate: 0 };
  const done = report.issues.filter((x) => x.status === "d").length;
  const progress = report.issues.filter((x) => x.status === "p").length;
  const hold = report.issues.filter((x) => x.status === "h").length;
  const total = done + progress + hold;
  const rate = total ? Math.round((done / total) * 100) : 0;
  return { total, done, progress, hold, rate };
}

function parseStatus(value: unknown): Issue["status"] {
  const s = String(value ?? "").toLowerCase();
  if (/done|complete|closed/.test(s)) return "d";
  if (/hold/.test(s)) return "h";
  if (/not raised|n\/a|none/.test(s)) return "n";
  return "p";
}

function detectCategory(title: string): Issue["cat"] {
  const s = title.toLowerCase();
  if (/ups|server|electric/.test(s)) return "Infrastructure";
  if (/network|fiber|internet|wifi|vpn/.test(s)) return "Network";
  if (/print|project/.test(s)) return "Project";
  if (/laptop|notebook|asset|hardware|accessor/.test(s)) return "Asset";
  if (/form|xml|develop|tool|workshop/.test(s)) return "Development";
  if (/charge|bill|finance|cost/.test(s)) return "Finance";
  if (/email|comms|announce|ticket process/.test(s)) return "Comms";
  return "General";
}

export default function ReportDashboard() {
  const [month, setMonth] = useState("2026-04");
  const [selectedIssueKey, setSelectedIssueKey] = useState<string | null>(null);
  const [notesByIssue, setNotesByIssue] = useState<Record<string, string>>({});
  const [dbReport, setDbReport] = useState<MonthlyReport | null>(null);
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUserEmail(data.user?.email ?? null);
    });
  }, []);

  const fallbackReport = reportByMonth.get(month) ?? null;
  const report = dbReport ?? fallbackReport;

  useEffect(() => {
    let mounted = true;
    fetch(`/api/reports/${month}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!mounted) return;
        setDbReport(data?.report ?? null);
      })
      .catch(() => setDbReport(null));

    return () => {
      mounted = false;
    };
  }, [month]);

  const monthLabel = useMemo(
    () => ALL_MONTHS.find((m) => m.key === month)?.label ?? month,
    [month],
  );

  const stats = getStats(report ?? undefined);

  const selectedIssue = useMemo(() => {
    if (!report || !selectedIssueKey) return null;
    return report.issues.find((i) => `${report.monthKey}-${i.no}` === selectedIssueKey) ?? null;
  }, [report, selectedIssueKey]);

  useEffect(() => {
    if (!selectedIssue?.id || !selectedIssueKey) return;
    fetch(`/api/issues/${selectedIssue.id}/notes`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        setNotesByIssue((prev) => ({ ...prev, [selectedIssueKey]: data?.note ?? prev[selectedIssueKey] ?? "" }));
      })
      .catch(() => undefined);
  }, [selectedIssue?.id, selectedIssueKey]);

  const handleImportFile = async (file: File) => {
    setImporting(true);
    try {
      const ab = await file.arrayBuffer();
      const wb = XLSX.read(ab, { type: "array", cellDates: true });
      const sheetName = wb.SheetNames.find((n) => /mom/i.test(n)) ?? wb.SheetNames[0];
      if (!sheetName) {
        alert("ไม่พบ sheet ใน Excel file");
        return;
      }
      const ws = wb.Sheets[sheetName];
      const rows = XLSX.utils.sheet_to_json<(string | number | Date | null)[]>(ws, { header: 1, defval: null });

      let meetingDate = "";
      let participant = "";
      const issues: Issue[] = [];

      for (const row of rows) {
        if (!row) continue;
        if (String(row[1] ?? "").trim().toLowerCase() === "date") {
          const raw = row[2];
          if (raw instanceof Date && !isNaN(raw.getTime())) {
            meetingDate = raw.toISOString().slice(0, 10);
          } else {
            meetingDate = String(raw ?? "").trim();
          }
        }
        if (String(row[1] ?? "").trim().toLowerCase() === "participant") {
          participant = String(row[2] ?? "").trim();
        }

        const topic = String(row[1] ?? "").trim();
        if (/^\d+\./.test(topic)) {
          const no = Number(topic.match(/^\d+/)?.[0] ?? issues.length + 1);
          const title = topic.replace(/^\d+\.\s*/, "").split("\n")[0].trim();
          const ticket = String(row[2] ?? "—").trim() || "—";
          const status = parseStatus(row[3]);
          const comment = String(row[4] ?? "").trim();
          issues.push({ no, title, ticket, cat: detectCategory(title), status, comment });
        }
      }

      if (!issues.length) {
        alert("ไม่พบ issues ในไฟล์ Excel");
        return;
      }

      const res = await fetch("/api/reports/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          monthKey: month,
          meetingDate: meetingDate || null,
          participant: participant || null,
          sourceFile: file.name,
          issues,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.error ?? "import failed");
      }

      const data = await fetch(`/api/reports/${month}`).then((r) => (r.ok ? r.json() : null));
      setDbReport(data?.report ?? null);
      alert(`Import สำเร็จ (${issues.length} issues)`);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Import failed";
      alert(`Import ไม่สำเร็จ: ${msg}`);
    } finally {
      setImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const saveNote = async () => {
    if (!selectedIssue?.id || !selectedIssueKey) return;
    setSaving(true);
    try {
      const noteText = notesByIssue[selectedIssueKey] ?? "";
      const res = await fetch(`/api/issues/${selectedIssue.id}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ noteText }),
      });
      if (!res.ok) throw new Error("save failed");
      alert("บันทึก note สำเร็จ");
    } catch {
      alert("บันทึก note ไม่สำเร็จ");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="mx-auto max-w-7xl p-6">
      <div className="overflow-hidden rounded-xl border border-slate-200">
        <header className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 p-4 text-white">
          <div>
            <h1 className="text-sm font-medium">HAT | IT Department — Monthly Report</h1>
            <p className="mt-1 text-xs text-slate-300">
              {report ? `Meeting: ${report.date} · ${report.participant}` : `No data — ${monthLabel}`}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={month}
              onChange={(e) => {
                setMonth(e.target.value);
                setSelectedIssueKey(null);
              }}
              className="rounded-md border border-slate-500 bg-slate-800 px-3 py-2 text-xs text-white"
            >
              {ALL_MONTHS.map((m) => (
                <option key={m.key} value={m.key}>
                  {m.label}
                </option>
              ))}
            </select>
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={importing}
              className="rounded-md bg-blue-600 px-3 py-2 text-xs font-medium hover:bg-blue-700 disabled:opacity-50"
            >
              {importing ? "Importing..." : "Import Excel"}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleImportFile(f);
              }}
            />
            {userEmail ? (
              <button
                onClick={async () => {
                  await supabase.auth.signOut();
                  setUserEmail(null);
                  window.location.reload();
                }}
                className="rounded-md border border-slate-600 px-3 py-2 text-xs text-slate-300 hover:bg-slate-800"
              >
                {userEmail.split("@")[0]} · Sign out
              </button>
            ) : (
              <a
                href="/login"
                className="rounded-md border border-slate-600 px-3 py-2 text-xs text-slate-300 hover:bg-slate-800"
              >
                Sign in
              </a>
            )}
          </div>
        </header>

        <section className="bg-slate-50 p-4">
          {!report ? (
            <div className="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
              ไม่มีข้อมูลสำหรับ {monthLabel}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
                <KpiCard label="Active" value={stats.total} />
                <KpiCard label="Done" value={stats.done} />
                <KpiCard label="In-progress" value={stats.progress} />
                <KpiCard label="On-hold" value={stats.hold} />
                <KpiCard label="Completion" value={`${stats.rate}%`} />
              </div>

              <div className="mt-4 overflow-auto rounded-lg border border-slate-200 bg-white">
                <table className="w-full min-w-[860px] text-left text-sm">
                  <thead className="bg-slate-100 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-3 py-2">#</th>
                      <th className="px-3 py-2">Issue / Topic</th>
                      <th className="px-3 py-2">Ticket</th>
                      <th className="px-3 py-2">Category</th>
                      <th className="px-3 py-2">Status</th>
                      <th className="px-3 py-2">Comment</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.issues.map((item) => {
                      const issueKey = `${report.monthKey}-${item.no}`;
                      const isActive = selectedIssueKey === issueKey;

                      return (
                        <tr
                          key={`${item.no}-${item.title}`}
                          className={`cursor-pointer border-t border-slate-100 ${isActive ? "bg-blue-50" : ""}`}
                          onClick={() => setSelectedIssueKey(issueKey)}
                        >
                          <td className="px-3 py-2 text-slate-500">{item.no}</td>
                          <td className="px-3 py-2 font-medium text-slate-800">{item.title}</td>
                          <td className="px-3 py-2">
                            <span className="rounded bg-slate-100 px-2 py-1 font-mono text-xs">{item.ticket}</span>
                          </td>
                          <td className="px-3 py-2 text-slate-700">{item.cat}</td>
                          <td className="px-3 py-2">
                            <span className={`rounded-full px-2 py-1 text-xs font-medium ${STATUS_CLASS[item.status]}`}>
                              {STATUS_LABEL[item.status]}
                            </span>
                          </td>
                          <td className="px-3 py-2 text-slate-600">{item.comment}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="mt-4 rounded-lg border border-slate-200 bg-white p-4">
                {!selectedIssue ? (
                  <p className="text-sm text-slate-500">คลิกแต่ละหัวข้อในตาราง เพื่อเปิดรายละเอียดและแก้ไข note</p>
                ) : (
                  <div className="space-y-3">
                    <div>
                      <p className="text-xs uppercase text-slate-500">Selected issue</p>
                      <h3 className="text-base font-semibold text-slate-800">{selectedIssue.title}</h3>
                      <p className="mt-1 text-sm text-slate-600">{selectedIssue.comment}</p>
                    </div>

                    <div>
                      <label className="mb-2 block text-xs uppercase text-slate-500">Note</label>
                      <textarea
                        className="min-h-28 w-full rounded-md border border-slate-300 p-3 text-sm outline-none focus:border-blue-500"
                        placeholder="พิมพ์โน้ตหรือ action items ของหัวข้อนี้..."
                        value={notesByIssue[selectedIssueKey ?? ""] ?? ""}
                        onChange={(e) =>
                          setNotesByIssue((prev) => ({
                            ...prev,
                            [selectedIssueKey ?? ""]: e.target.value,
                          }))
                        }
                      />
                      <div className="mt-2 flex items-center gap-2">
                        <button
                          onClick={saveNote}
                          disabled={!selectedIssue.id || saving}
                          className="rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white disabled:opacity-50"
                        >
                          {saving ? "Saving..." : "Save note"}
                        </button>
                        {!selectedIssue.id && (
                          <span className="text-xs text-amber-600">เดือนจาก mock data ยังไม่ผูก DB issue_id</span>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}

function KpiCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3">
      <div className="text-[11px] uppercase tracking-wide text-slate-500">{label}</div>
      <div className="mt-1 text-2xl font-semibold text-slate-800">{value}</div>
    </div>
  );
}
