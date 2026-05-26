import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

type SharePointRecord = Record<string, unknown>;
type TicketInsert = {
  ticket_no: string;
  title: string;
  priority: "P1" | "P2" | "P3" | "P4";
  status: "Open" | "In Progress" | "Resolved" | "Blocked";
  team: string;
  opened_at: string;
  closed_at: string | null;
};

const VALID_PRIORITIES = new Set(["P1", "P2", "P3", "P4"]);

function normalizePriority(value: unknown): TicketInsert["priority"] | null {
  if (typeof value !== "string") return null;
  const raw = value.trim();
  if (!raw) return null;
  const normalized = raw.toUpperCase();
  if (VALID_PRIORITIES.has(normalized)) return normalized as TicketInsert["priority"];
  if (normalized === "HIGH") return "P1";
  if (normalized === "MEDIUM") return "P2";
  if (normalized === "LOW") return "P3";
  return null;
}

function normalizeStatus(value: unknown): TicketInsert["status"] | null {
  if (typeof value !== "string") return null;
  const normalized = value.trim().toLowerCase();
  if (!normalized) return null;
  if (normalized === "open" || normalized === "new") return "Open";
  if (normalized === "in progress" || normalized === "in-progress" || normalized === "working") return "In Progress";
  if (normalized === "resolved" || normalized === "closed" || normalized === "done") return "Resolved";
  if (normalized === "blocked" || normalized === "on hold") return "Blocked";
  return null;
}

function pickString(record: SharePointRecord, keys: string[]) {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) return value.trim();
    if (typeof value === "number") return String(value);
  }
  return undefined;
}

function normalizeIsoDate(value: unknown): string | null {
  if (typeof value !== "string" || !value.trim()) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
}

function parsePayload(body: unknown): SharePointRecord[] {
  if (Array.isArray(body)) return body as SharePointRecord[];
  if (body && typeof body === "object") {
    const o = body as Record<string, unknown>;
    if (Array.isArray(o.items)) return o.items as SharePointRecord[];
    if (Array.isArray(o.value)) return o.value as SharePointRecord[];
    return [o as SharePointRecord];
  }
  return [];
}

function toTicketInsert(record: SharePointRecord, index: number): { data?: TicketInsert; error?: string } {
  const ticketNo =
    pickString(record, ["ticket_no", "ticketNo", "TicketNo", "TICKET_NO", "ticket", "Ticket", "id", "ID", "Id"]) ??
    `SP-${index + 1}-${Date.now()}`;

  const title = pickString(record, ["title", "Title", "subject", "Subject"]);
  if (!title) return { error: "title is required" };

  const priority = normalizePriority(record.priority ?? record.Priority);
  if (!priority) return { error: "priority must be one of P1/P2/P3/P4 (or High/Medium/Low)" };

  const status = normalizeStatus(record.status ?? record.Status);
  if (!status) return { error: "status must be Open/In Progress/Resolved/Blocked" };

  const team = pickString(record, ["team", "Team", "owner", "Owner", "assignedTeam", "AssignedTeam"]) ?? "SharePoint";
  const openedAt = normalizeIsoDate(record.opened_at ?? record.openedAt ?? record.OpenedAt ?? record.created_at ?? record.Created);
  const closedAt = normalizeIsoDate(record.closed_at ?? record.closedAt ?? record.ClosedAt);

  return {
    data: {
      ticket_no: ticketNo,
      title,
      priority,
      status,
      team,
      opened_at: openedAt ?? new Date().toISOString(),
      closed_at: closedAt,
    },
  };
}

function isAuthorized(request: NextRequest) {
  const token = process.env.SHAREPOINT_INGEST_TOKEN;
  if (!token) return true;
  return request.headers.get("x-sharepoint-token") === token;
}

export async function POST(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid JSON body" }, { status: 400 });
  }

  const rows = parsePayload(body);
  if (!rows.length) {
    return NextResponse.json({ error: "no records found in payload" }, { status: 400 });
  }

  const validRows: TicketInsert[] = [];
  const errors: Array<{ index: number; error: string }> = [];

  rows.forEach((row, index) => {
    const result = toTicketInsert(row, index);
    if (result.error) {
      errors.push({ index, error: result.error });
      return;
    }
    validRows.push(result.data as TicketInsert);
  });

  if (!validRows.length) {
    return NextResponse.json({ error: "all rows invalid", details: errors }, { status: 400 });
  }

  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("tickets")
      .upsert(validRows, { onConflict: "ticket_no" })
      .select("ticket_no,status,opened_at");

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      ok: true,
      endpoint: "/api/tickets/sharepoint",
      received: rows.length,
      accepted: validRows.length,
      rejected: errors.length,
      errors,
      records: data ?? [],
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "unexpected error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
