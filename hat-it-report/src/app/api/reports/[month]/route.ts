import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ month: string }> },
) {
  const { month } = await params;
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: report, error } = await supabase
    .from("reports")
    .select(
      `id, month_key, meeting_date, participant,
       issues (id, issue_no, title, ticket, category, status, comment)`
    )
    .eq("month_key", month)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!report) {
    return NextResponse.json({ report: null }, { status: 200 });
  }

  const issues = (report.issues ?? []).map((i: {
    id: string;
    issue_no: number;
    title: string;
    ticket: string | null;
    category: string;
    status: "d" | "p" | "h" | "n";
    comment: string | null;
  }) => ({
    id: i.id,
    no: i.issue_no,
    title: i.title,
    ticket: i.ticket ?? "—",
    cat: i.category,
    status: i.status,
    comment: i.comment ?? "",
  }));

  return NextResponse.json({
    report: {
      monthKey: report.month_key,
      monthLabel: report.month_key,
      date: report.meeting_date ?? "",
      participant: report.participant ?? "",
      issues,
    },
  });
}
