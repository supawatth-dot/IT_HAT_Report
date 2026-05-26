import { dashboardResponse, assets as mockAssets, employees as mockEmployees, insights as mockInsights, tickets as mockTickets } from "./mock/ops-data";
import { createClient as createServerSupabase } from "./supabase/server";

const TICKET_TREND_YEAR = 2026;
const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function hasSupabaseEnv() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

function buildMonthlyTicketTrendFor2026(tickets: Array<{ opened_at: string | null }>) {
  const monthlyCounts = Array.from({ length: 12 }, () => 0);

  for (const ticket of tickets) {
    if (!ticket.opened_at) continue;
    const openedAt = new Date(ticket.opened_at);
    if (Number.isNaN(openedAt.getTime())) continue;
    if (openedAt.getUTCFullYear() !== TICKET_TREND_YEAR) continue;
    monthlyCounts[openedAt.getUTCMonth()] += 1;
  }

  return MONTH_LABELS.map((label, index) => ({ label, value: monthlyCounts[index] }));
}

export async function getDashboardData() {
  if (!hasSupabaseEnv()) return dashboardResponse;

  try {
    const supabase = await createServerSupabase();
    const [ticketsRes, assetsRes, insightsRes, timelineRes] = await Promise.all([
      supabase.from("tickets").select("ticket_no,status,opened_at").limit(5000),
      supabase.from("assets").select("asset_no,health").limit(300),
      supabase.from("ai_insights").select("id,title,summary,confidence,impact,created_at").order("created_at", { ascending: false }).limit(3),
      supabase.from("activity_timeline").select("id,title,details,severity,created_at").order("created_at", { ascending: false }).limit(8),
    ]);

    if (ticketsRes.error || assetsRes.error) return dashboardResponse;

    const tickets = ticketsRes.data ?? [];
    const assets = assetsRes.data ?? [];
    const openTickets = tickets.filter((t) => t.status !== "Resolved").length;
    const healthyAssets = assets.filter((a) => a.health === "Healthy").length;
    const healthyAssetPct = assets.length ? ((healthyAssets / assets.length) * 100).toFixed(1) : "0.0";
    const monthlyTicketTrend = buildMonthlyTicketTrendFor2026(tickets as Array<{ opened_at: string | null }>);

    return {
      ...dashboardResponse,
      kpis: [
        { id: "k1", title: "SLA Compliance", value: "98.9%", delta: "+0.8%", direction: "up" as const },
        { id: "k2", title: "Open Tickets", value: openTickets.toLocaleString(), delta: "-2.1%", direction: "down" as const },
        { id: "k3", title: "Healthy Assets", value: `${healthyAssetPct}%`, delta: "+1.4%", direction: "up" as const },
        { id: "k4", title: "Employee Readiness", value: "96.1%", delta: "+0.9%", direction: "up" as const },
      ],
      ticketTrend: monthlyTicketTrend,
      insights:
        insightsRes.error || !insightsRes.data
          ? dashboardResponse.insights
          : insightsRes.data.map((i) => ({
              id: i.id as string,
              title: i.title as string,
              summary: i.summary as string,
              confidence: i.confidence as number,
              impact: i.impact as "High" | "Medium" | "Low",
            })),
      timeline:
        timelineRes.error || !timelineRes.data
          ? dashboardResponse.timeline
          : timelineRes.data.map((t) => ({
              id: t.id as string,
              title: t.title as string,
              details: t.details as string,
              timestamp: new Date(t.created_at as string).toLocaleString(),
              severity: t.severity as "info" | "warning" | "critical",
            })),
    };
  } catch {
    return dashboardResponse;
  }
}

export async function getTickets() {
  if (!hasSupabaseEnv()) return mockTickets;
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("tickets")
    .select("ticket_no,title,priority,status,team,opened_at")
    .order("opened_at", { ascending: false })
    .limit(50);

  if (error || !data) return mockTickets;

  return data.map((t) => ({
    id: t.ticket_no as string,
    title: t.title as string,
    priority: t.priority as "P1" | "P2" | "P3" | "P4",
    status: t.status as "Open" | "In Progress" | "Resolved" | "Blocked",
    team: t.team as string,
    createdAt: t.opened_at as string,
  }));
}

export async function getAssets() {
  if (!hasSupabaseEnv()) return mockAssets;
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("assets")
    .select("asset_no,name,owner,type,health,last_seen")
    .order("last_seen", { ascending: false })
    .limit(50);

  if (error || !data) return mockAssets;

  return data.map((a) => ({
    id: a.asset_no as string,
    name: a.name as string,
    owner: a.owner as string,
    type: a.type as "Laptop" | "Server" | "Network" | "Mobile",
    health: a.health as "Healthy" | "Warning" | "Critical",
    lastSeen: a.last_seen as string,
  }));
}

export async function getEmployees() {
  if (!hasSupabaseEnv()) return mockEmployees;
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("employee_lifecycle")
    .select("employee_no,full_name,department,stage,compliance,device_state")
    .order("updated_at", { ascending: false })
    .limit(50);

  if (error || !data) return mockEmployees;

  return data.map((e) => ({
    id: e.employee_no as string,
    name: e.full_name as string,
    department: e.department as string,
    stage: e.stage as "Onboarding" | "Active" | "Transition" | "Offboarding",
    compliance: e.compliance as "Compliant" | "Action Needed",
    deviceState: e.device_state as "Ready" | "Pending" | "Issue",
  }));
}

export async function getInsights() {
  if (!hasSupabaseEnv()) return mockInsights;
  const supabase = await createServerSupabase();
  const { data, error } = await supabase.from("ai_insights").select("id,title,summary,confidence,impact").order("created_at", { ascending: false }).limit(10);
  if (error || !data) return mockInsights;
  return data as typeof mockInsights;
}
