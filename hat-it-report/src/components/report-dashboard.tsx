"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as XLSX from "xlsx";
import { ALL_MONTHS, reportByMonth } from "@/lib/mock-report-data";
import { Issue, MonthlyReport } from "@/types/report";

// ─── constants ────────────────────────────────────────────────────────────────

const STATUS_META: Record<Issue["status"], { label: string; dot: string; bg: string; text: string }> = {
  d: { label: "Done",        dot: "bg-emerald-400", bg: "bg-emerald-50",  text: "text-emerald-700" },
  p: { label: "In-progress", dot: "bg-amber-400",   bg: "bg-amber-50",    text: "text-amber-700"   },
  h: { label: "On-hold",     dot: "bg-rose-400",    bg: "bg-rose-50",     text: "text-rose-700"    },
  n: { label: "Not raised",  dot: "bg-slate-300",   bg: "bg-slate-50",    text: "text-slate-500"   },
};

const CAT_COLOR: Record<string, string> = {
  Infrastructure: "bg-violet-100 text-violet-700",
  Network:        "bg-blue-100   text-blue-700",
  Project:        "bg-cyan-100   text-cyan-700",
  Asset:          "bg-orange-100 text-orange-700",
  Development:    "bg-indigo-100 text-indigo-700",
  Finance:        "bg-green-100  text-green-700",
  Comms:          "bg-pink-100   text-pink-700",
  General:        "bg-slate-100  text-slate-600",
};

// ─── helpers ──────────────────────────────────────────────────────────────────

function getStats(report?: MonthlyReport) {
  if (!report) return { total: 0, done: 0, progress: 0, hold: 0, rate: 0 };
  const done     = report.issues.filter((x) => x.status === "d").length;
  const progress = report.issues.filter((x) => x.status === "p").length;
  const hold     = report.issues.filter((x) => x.status === "h").length;
  const total    = done + progress + hold;
  return { total, done, progress, hold, rate: total ? Math.round((done / total) * 100) : 0 };
}

function parseStatus(value: unknown): Issue["status"] {
  const s = String(value ?? "").toLowerCase();
  if (/done|complete|closed/.test(s)) return "d";
  if (/hold/.test(s))                  return "h";
  if (/not raised|n\/a|none/.test(s)) return "n";
  return "p";
}

function detectCategory(title: string): Issue["cat"] {
  const s = title.toLowerCase();
  if (/ups|server|electric/.test(s))          return "Infrastructure";
  if (/network|fiber|internet|wifi|vpn/.test(s)) return "Network";
  if (/print|project/.test(s))                return "Project";
  if (/laptop|notebook|asset|hardware|accessor/.test(s)) return "Asset";
  if (/form|xml|develop|tool|workshop/.test(s)) return "Development";
  if (/charge|bill|finance|cost/.test(s))     return "Finance";
  if (/email|comms|announce|ticket process/.test(s)) return "Comms";
  return "General";
}

// ─── sub-components ───────────────────────────────────────────────────────────

function KpiCard({
  label, value, sub, accent,
}: {
  label: string; value: string | number; sub?: string; accent: string;
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/70 animate-fade-in">
      <div className={`absolute inset-x-0 top-0 h-1 ${accent}`} />
      <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">{label}</p>
      <p className="mt-2 text-3xl font-bold text-slate-800">{value}</p>
      {sub && <p className="mt-1 text-xs text-slate-400">{sub}</p>}
    </div>
  );
}

function StatusBadge({ status }: { status: Issue["status"] }) {
  const m = STATUS_META[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${m.bg} ${m.text}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${m.dot}`} />
      {m.label}
    </span>
  );
}

function CategoryTag({ cat }: { cat: string }) {
  const cls = CAT_COLOR[cat] ?? "bg-slate-100 text-slate-600";
  return (
    <span className={`rounded-md px-2 py-0.5 text-xs font-medium ${cls}`}>{cat}</span>
  );
}

function ProgressRing({ rate }: { rate: number }) {
  const r = 28;
  const circ = 2 * Math.PI * r;
  const offset = circ - (rate / 100) * circ;
  const color = rate >= 80 ? "#10b981" : rate >= 50 ? "#f59e0b" : "#ef4444";

  return (
    <svg width="72" height="72" className="-rotate-90">
      <circle cx="36" cy="36" r={r} fill="none" stroke="#e2e8f0" strokeWidth="6" />
      <circle
        cx="36" cy="36" r={r} fill="none"
        stroke={color} strokeWidth="6"
        strokeDasharray={circ} strokeDashoffset={offset}
        strokeLinecap="round"
        style={{ transition: "stroke-dashoffset 0.8s ease" }}
      />
    </svg>
  );
}

// ─── main component ───────────────────────────────────────────────────────────

export default function ReportDashboard() {
  const [month, setMonth]               = useState("2026-04");
  const [selectedIssueKey, setSelectedIssueKey] = useState<string | null>(null);
  const [notesByIssue, setNotesByIssue] = useState<Record<string, string>>({});
  const [dbReport, setDbReport]         = useState<MonthlyReport | null>(null);
  const [saving, setSaving]             = useState(false);
  const [importing, setImporting]       = useState(false);
  const fileInputRef                    = useRef<HTMLInputElement | null>(null);

  const fallbackReport = reportByMonth.get(month) ?? null;
  const report         = dbReport ?? fallbackReport;

  useEffect(() => {
    let mounted = true;
    fetch(`/api/reports/${month}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => { if (mounted) setDbReport(data?.report ?? null); })
      .catch(() => setDbReport(null));
    return () => { mounted = false; };
  }, [month]);

  const monthLabel = useMemo(
    () => ALL_MONTHS.find((m) => m.key === month)?.label ?? month,
    [month],
  );

  const stats          = getStats(report ?? undefined);
  const selectedIssue  = useMemo(() => {
    if (!report || !selectedIssueKey) return null;
    return report.issues.find((i) => `${report.monthKey}-${i.no}` === selectedIssueKey) ?? null;
  }, [report, selectedIssueKey]);

  useEffect(() => {
    if (!selectedIssue?.id || !selectedIssueKey) return;
    fetch(`/api/issues/${selectedIssue.id}/notes`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        setNotesByIssue((prev) => ({
          ...prev,
          [selectedIssueKey]: data?.note ?? prev[selectedIssueKey] ?? "",
        }));
      })
      .catch(() => undefined);
  }, [selectedIssue?.id, selectedIssueKey]);

  const handleImportFile = async (file: File) => {
    setImporting(true);
    try {
      const ab = await file.arrayBuffer();
      const wb = XLSX.read(ab, { type: "array", cellDates: true });
      const sheetName = wb.SheetNames.find((n) => /mom/i.test(n)) ?? wb.SheetNames[0];
      if (!sheetName) { alert("ไม่พบ sheet ใน Excel file"); return; }
      const ws   = wb.Sheets[sheetName];
      const rows = XLSX.utils.sheet_to_json<(string | number | null)[]>(ws, { header: 1, defval: null });

      let meetingDate = ""; let participant = "";
      const issues: Issue[] = [];

      for (const row of rows) {
        if (!row) continue;
        if (String(row[1] ?? "").trim().toLowerCase() === "date") {
          const raw = row[2];
          meetingDate = raw instanceof Date && !isNaN(raw.getTime())
            ? raw.toISOString().slice(0, 10)
            : String(raw ?? "").trim();
        }
        if (String(row[1] ?? "").trim().toLowerCase() === "participant")
          participant = String(row[2] ?? "").trim();

        const topic = String(row[1] ?? "").trim();
        if (/^\d+\./.test(topic)) {
          const no     = Number(topic.match(/^\d+/)?.[0] ?? issues.length + 1);
          const title  = topic.replace(/^\d+\.\s*/, "").split("\n")[0].trim();
          const ticket = String(row[2] ?? "—").trim() || "—";
          const status = parseStatus(row[3]);
          const comment = String(row[4] ?? "").trim();
          issues.push({ no, title, ticket, cat: detectCategory(title), status, comment });
        }
      }
      if (!issues.length) { alert("ไม่พบ issues ในไฟล์ Excel"); return; }

      const res = await fetch("/api/reports/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ monthKey: month, meetingDate: meetingDate || null, participant: participant || null, sourceFile: file.name, issues }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.error ?? "import failed");
      }
      const data = await fetch(`/api/reports/${month}`).then((r) => (r.ok ? r.json() : null));
      setDbReport(data?.report ?? null);
      alert(`Import สำเร็จ (${issues.length} issues)`);
    } catch (e) {
      alert(`Import ไม่สำเร็จ: ${e instanceof Error ? e.message : "Import failed"}`);
    } finally {
      setImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const saveNote = async () => {
    if (!selectedIssue?.id || !selectedIssueKey) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/issues/${selectedIssue.id}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ noteText: notesByIssue[selectedIssueKey] ?? "" }),
      });
      if (!res.ok) throw new Error("save failed");
      alert("บันทึก note สำเร็จ");
    } catch { alert("บันทึก note ไม่สำเร็จ"); }
    finally { setSaving(false); }
  };

  // ── render ────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-slate-50 to-blue-50/30">
      {/* top nav bar */}
      <nav className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-xs font-bold text-white shadow">
              IT
            </span>
            <div>
              <p className="text-sm font-semibold text-slate-800">HAT IT Department</p>
              <p className="text-[11px] text-slate-400">Monthly Issue Tracker</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={month}
              onChange={(e) => { setMonth(e.target.value); setSelectedIssueKey(null); }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {ALL_MONTHS.map((m) => (
                <option key={m.key} value={m.key}>{m.label}</option>
              ))}
            </select>

            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={importing}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-50"
            >
              {importing ? (
                <>
                  <span className="h-3 w-3 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Importing…
                </>
              ) : (
                <>
                  <UploadIcon />
                  Import Excel
                </>
              )}
            </button>
            <input ref={fileInputRef} type="file" accept=".xlsx,.xls" className="hidden"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) void handleImportFile(f); }} />
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl space-y-6 px-6 py-8">

        {/* ── month header ── */}
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">{monthLabel}</h2>
            {report && (
              <p className="mt-0.5 text-sm text-slate-500">
                Meeting: <span className="font-medium text-slate-700">{report.date}</span>
                {" · "}
                <span className="font-medium text-slate-700">{report.participant}</span>
              </p>
            )}
          </div>
          {report && (
            <div className="flex items-center gap-2 rounded-xl bg-white px-4 py-2 shadow-sm ring-1 ring-slate-200/70">
              <ProgressRing rate={stats.rate} />
              <div className="text-right">
                <p className="text-2xl font-bold text-slate-800">{stats.rate}%</p>
                <p className="text-xs text-slate-400">Completion rate</p>
              </div>
            </div>
          )}
        </div>

        {!report ? (
          <EmptyState label={monthLabel} />
        ) : (
          <>
            {/* ── KPI cards ── */}
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              <KpiCard label="Total Active"  value={stats.total}    accent="bg-slate-400"         sub={`${report.issues.length} issues total`} />
              <KpiCard label="Done"          value={stats.done}     accent="bg-emerald-400"        sub="Completed issues" />
              <KpiCard label="In-progress"   value={stats.progress} accent="bg-amber-400"          sub="Work in-flight" />
              <KpiCard label="On-hold"       value={stats.hold}     accent="bg-rose-400"           sub="Blocked / paused" />
            </div>

            {/* ── progress bar breakdown ── */}
            <ProgressBreakdown stats={stats} />

            {/* ── two-column layout ── */}
            <div className="grid gap-6 lg:grid-cols-3">

              {/* issues table */}
              <div className="lg:col-span-2">
                <SectionCard title="Issues" subtitle={`${report.issues.length} entries`} icon={<ListIcon />}>
                  <div className="overflow-auto">
                    <table className="w-full min-w-[640px] text-sm">
                      <thead>
                        <tr className="border-b border-slate-100">
                          <th className="pb-2 pr-3 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-400">#</th>
                          <th className="pb-2 pr-3 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-400">Topic</th>
                          <th className="pb-2 pr-3 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-400">Ticket</th>
                          <th className="pb-2 pr-3 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-400">Category</th>
                          <th className="pb-2 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-400">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {report.issues.map((item) => {
                          const issueKey = `${report.monthKey}-${item.no}`;
                          const isActive = selectedIssueKey === issueKey;
                          return (
                            <tr
                              key={issueKey}
                              onClick={() => setSelectedIssueKey(isActive ? null : issueKey)}
                              className={`cursor-pointer transition-colors ${
                                isActive ? "bg-blue-50/80" : "hover:bg-slate-50/80"
                              }`}
                            >
                              <td className="py-2.5 pr-3 text-xs text-slate-400">{item.no}</td>
                              <td className="py-2.5 pr-3 font-medium text-slate-800">{item.title}</td>
                              <td className="py-2.5 pr-3">
                                <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-600">
                                  {item.ticket}
                                </code>
                              </td>
                              <td className="py-2.5 pr-3"><CategoryTag cat={item.cat} /></td>
                              <td className="py-2.5"><StatusBadge status={item.status} /></td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </SectionCard>
              </div>

              {/* detail panel */}
              <div className="lg:col-span-1">
                <SectionCard title="Detail" subtitle="Select an issue" icon={<NoteIcon />}>
                  {!selectedIssue ? (
                    <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
                      <span className="text-4xl">👆</span>
                      <p className="text-sm text-slate-400">
                        คลิกหัวข้อในตาราง<br />เพื่อดูรายละเอียดและแก้ไข note
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4 animate-fade-in">
                      <div className="rounded-xl bg-slate-50 p-4">
                        <div className="mb-2 flex items-start justify-between gap-2">
                          <StatusBadge status={selectedIssue.status} />
                          <CategoryTag cat={selectedIssue.cat} />
                        </div>
                        <h3 className="mt-2 font-semibold text-slate-800 leading-snug">
                          {selectedIssue.title}
                        </h3>
                        {selectedIssue.comment && (
                          <p className="mt-2 text-xs text-slate-500 leading-relaxed">
                            {selectedIssue.comment}
                          </p>
                        )}
                        <p className="mt-3 text-[11px] text-slate-400">
                          Ticket:{" "}
                          <code className="rounded bg-white px-1.5 py-0.5 text-slate-600">
                            {selectedIssue.ticket}
                          </code>
                        </p>
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Notes / Action Items
                        </label>
                        <textarea
                          rows={5}
                          className="w-full resize-none rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-700 placeholder-slate-300 shadow-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                          placeholder="พิมพ์โน้ตหรือ action items…"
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
                            className="rounded-lg bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:opacity-40"
                          >
                            {saving ? "Saving…" : "Save note"}
                          </button>
                          {!selectedIssue.id && (
                            <span className="text-[11px] text-amber-500">Mock data — ยังไม่ผูก DB</span>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </SectionCard>
              </div>
            </div>

            {/* ── category breakdown ── */}
            <CategoryBreakdown issues={report.issues} />
          </>
        )}
      </main>
    </div>
  );
}

// ─── helper components ────────────────────────────────────────────────────────

function SectionCard({
  title, subtitle, icon, children,
}: {
  title: string; subtitle?: string; icon: React.ReactNode; children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/70">
      <div className="mb-4 flex items-center gap-2">
        <span className="text-slate-400">{icon}</span>
        <div>
          <p className="text-sm font-semibold text-slate-700">{title}</p>
          {subtitle && <p className="text-[11px] text-slate-400">{subtitle}</p>}
        </div>
      </div>
      {children}
    </div>
  );
}

function ProgressBreakdown({ stats }: { stats: ReturnType<typeof getStats> }) {
  const segments = [
    { pct: stats.total ? (stats.done / stats.total) * 100 : 0,     color: "bg-emerald-400" },
    { pct: stats.total ? (stats.progress / stats.total) * 100 : 0, color: "bg-amber-400"   },
    { pct: stats.total ? (stats.hold / stats.total) * 100 : 0,     color: "bg-rose-400"    },
  ];
  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/70">
      <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
        Overall Progress Breakdown
      </p>
      <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
        {segments.map((s, i) => (
          <div
            key={i}
            className={`h-full transition-all duration-700 ${s.color}`}
            style={{ width: `${s.pct}%` }}
          />
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-500">
        {[
          { label: "Done",        color: "bg-emerald-400", val: stats.done },
          { label: "In-progress", color: "bg-amber-400",   val: stats.progress },
          { label: "On-hold",     color: "bg-rose-400",    val: stats.hold },
        ].map((l) => (
          <span key={l.label} className="flex items-center gap-1.5">
            <span className={`h-2 w-2 rounded-full ${l.color}`} />
            {l.label}: <strong className="text-slate-700">{l.val}</strong>
          </span>
        ))}
      </div>
    </div>
  );
}

function CategoryBreakdown({ issues }: { issues: Issue[] }) {
  const counts = issues.reduce<Record<string, number>>((acc, i) => {
    acc[i.cat] = (acc[i.cat] ?? 0) + 1;
    return acc;
  }, {});
  const max = Math.max(...Object.values(counts), 1);

  return (
    <SectionCard title="Category Breakdown" subtitle={`${Object.keys(counts).length} categories`} icon={<ChartIcon />}>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([cat, count]) => (
          <div key={cat} className="rounded-xl bg-slate-50 p-3">
            <div className="flex items-center justify-between">
              <CategoryTag cat={cat} />
              <span className="text-sm font-bold text-slate-700">{count}</span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-blue-400 animate-scale-in"
                style={{ width: `${(count / max) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}

function EmptyState({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed border-slate-200 bg-white py-24 text-center">
      <span className="text-5xl">📭</span>
      <div>
        <p className="text-base font-semibold text-slate-700">ไม่มีข้อมูล</p>
        <p className="mt-1 text-sm text-slate-400">ยังไม่มีรายงานสำหรับ {label}</p>
        <p className="mt-1 text-xs text-slate-400">ลอง Import Excel เพื่อเพิ่มข้อมูล</p>
      </div>
    </div>
  );
}

// ─── tiny inline icons (no extra lib needed) ─────────────────────────────────

function UploadIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 11V3M5 6l3-3 3 3" /><path d="M3 13h10" />
    </svg>
  );
}
function ListIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <line x1="4" y1="4" x2="12" y2="4" /><line x1="4" y1="8" x2="12" y2="8" /><line x1="4" y1="12" x2="9" y2="12" />
    </svg>
  );
}
function NoteIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <rect x="2" y="2" width="12" height="12" rx="2" /><line x1="5" y1="6" x2="11" y2="6" /><line x1="5" y1="9" x2="9" y2="9" />
    </svg>
  );
}
function ChartIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <rect x="2" y="9" width="3" height="5" rx="1" /><rect x="6.5" y="5" width="3" height="9" rx="1" /><rect x="11" y="2" width="3" height="12" rx="1" />
    </svg>
  );
}
