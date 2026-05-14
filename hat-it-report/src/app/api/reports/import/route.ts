import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

type PayloadIssue = {
  no: number;
  title: string;
  ticket: string;
  cat: string;
  status: "d" | "p" | "h" | "n";
  comment: string;
};

export async function POST(req: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const monthKey = String(body?.monthKey ?? "");
  const meetingDate = body?.meetingDate ? String(body.meetingDate) : null;
  const participant = body?.participant ? String(body.participant) : null;
  const sourceFile = body?.sourceFile ? String(body.sourceFile) : null;
  const issues = (body?.issues ?? []) as PayloadIssue[];

  if (!monthKey || issues.length === 0) {
    return NextResponse.json({ error: "monthKey and issues required" }, { status: 400 });
  }

  const { data: report, error: upsertReportError } = await supabase
    .from("reports")
    .upsert(
      {
        month_key: monthKey,
        meeting_date: meetingDate,
        participant,
        source_file: sourceFile,
        created_by: user.id,
      },
      { onConflict: "month_key" },
    )
    .select("id")
    .single();

  if (upsertReportError || !report) {
    return NextResponse.json({ error: upsertReportError?.message ?? "report upsert failed" }, { status: 500 });
  }

  const reportId = report.id as string;

  const { error: deleteIssuesError } = await supabase.from("issues").delete().eq("report_id", reportId);
  if (deleteIssuesError) {
    return NextResponse.json({ error: deleteIssuesError.message }, { status: 500 });
  }

  const { error: insertIssuesError } = await supabase.from("issues").insert(
    issues.map((i) => ({
      report_id: reportId,
      issue_no: i.no,
      title: i.title,
      ticket: i.ticket,
      category: i.cat,
      status: i.status,
      comment: i.comment,
    })),
  );

  if (insertIssuesError) {
    return NextResponse.json({ error: insertIssuesError.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, count: issues.length });
}
