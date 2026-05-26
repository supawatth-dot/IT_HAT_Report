import {
  Asset,
  DashboardResponse,
  EmployeeLifecycleRecord,
  Insight,
  KpiMetric,
  Ticket,
  TicketHeatCell,
  TimelineEvent,
  TrendPoint,
} from "../../types/ops";

const now = new Date().toISOString();

export const kpis: KpiMetric[] = [
  { id: "k1", title: "SLA Compliance", value: "98.9%", delta: "+1.2%", direction: "up" },
  { id: "k2", title: "Open Tickets", value: "1,182", delta: "-4.8%", direction: "down" },
  { id: "k3", title: "Healthy Assets", value: "91.4%", delta: "+2.6%", direction: "up" },
  { id: "k4", title: "Employee Readiness", value: "96.1%", delta: "+0.9%", direction: "up" },
];

export const slaTrend: TrendPoint[] = [
  { label: "Jan", value: 97.1, target: 98 },
  { label: "Feb", value: 97.4, target: 98 },
  { label: "Mar", value: 98.0, target: 98 },
  { label: "Apr", value: 98.3, target: 98 },
  { label: "May", value: 98.7, target: 98 },
  { label: "Jun", value: 98.9, target: 98 },
];

export const ticketTrend: TrendPoint[] = [
  { label: "Jan", value: 341 },
  { label: "Feb", value: 318 },
  { label: "Mar", value: 372 },
  { label: "Apr", value: 296 },
  { label: "May", value: 338 },
  { label: "Jun", value: 287 },
  { label: "Jul", value: 352 },
  { label: "Aug", value: 329 },
  { label: "Sep", value: 305 },
  { label: "Oct", value: 348 },
  { label: "Nov", value: 321 },
  { label: "Dec", value: 299 },
];

export const tickets: Ticket[] = [
  {
    id: "INC-10039",
    title: "VPN gateway intermittent auth failures",
    priority: "P1",
    status: "In Progress",
    team: "Network Operations",
    createdAt: now,
  },
  {
    id: "INC-10021",
    title: "Mail relay latency for external recipients",
    priority: "P2",
    status: "Open",
    team: "Messaging",
    createdAt: now,
  },
  {
    id: "REQ-9122",
    title: "Device replacement for executive laptop",
    priority: "P3",
    status: "Resolved",
    team: "Workplace IT",
    createdAt: now,
  },
  {
    id: "INC-9987",
    title: "Monitoring gap in payroll integration",
    priority: "P2",
    status: "Blocked",
    team: "Business Systems",
    createdAt: now,
  },
];

export const assets: Asset[] = [
  { id: "AST-001", name: "MacBook Pro 14", owner: "Finance", type: "Laptop", health: "Healthy", lastSeen: now },
  { id: "AST-002", name: "Dell PowerEdge R760", owner: "Core Infra", type: "Server", health: "Warning", lastSeen: now },
  { id: "AST-003", name: "Cisco C9300", owner: "Network", type: "Network", health: "Critical", lastSeen: now },
  { id: "AST-004", name: "iPhone 16", owner: "Executive", type: "Mobile", health: "Healthy", lastSeen: now },
];

export const employees: EmployeeLifecycleRecord[] = [
  {
    id: "EMP-001",
    name: "Avery Nguyen",
    department: "Operations",
    stage: "Active",
    compliance: "Compliant",
    deviceState: "Ready",
  },
  {
    id: "EMP-002",
    name: "Jordan Patel",
    department: "Security",
    stage: "Onboarding",
    compliance: "Action Needed",
    deviceState: "Pending",
  },
  {
    id: "EMP-003",
    name: "Riley Chen",
    department: "Engineering",
    stage: "Transition",
    compliance: "Compliant",
    deviceState: "Issue",
  },
  {
    id: "EMP-004",
    name: "Samira Hassan",
    department: "People Ops",
    stage: "Offboarding",
    compliance: "Compliant",
    deviceState: "Ready",
  },
];

export const insights: Insight[] = [
  {
    id: "AI-01",
    title: "SLA Risk in Tier-1 Queue",
    summary: "Ticket inflow between 09:00-11:00 exceeds staffing by 18%. Shift one analyst to preserve SLA buffer.",
    confidence: 92,
    impact: "High",
  },
  {
    id: "AI-02",
    title: "Recurring Patch Drift",
    summary: "23 devices in two offices repeatedly miss patch window. Introduce staggered retry policy.",
    confidence: 88,
    impact: "Medium",
  },
  {
    id: "AI-03",
    title: "Onboarding Delay Pattern",
    summary: "Identity provisioning is delayed when HR batches exceed 20 users. Trigger automatic pre-provisioning.",
    confidence: 84,
    impact: "Medium",
  },
];

export const timeline: TimelineEvent[] = [
  {
    id: "T1",
    title: "Priority incident mitigated",
    details: "Gateway failover completed and packet loss stabilized under 0.2%.",
    timestamp: "6 min ago",
    severity: "critical",
  },
  {
    id: "T2",
    title: "Asset compliance sync completed",
    details: "MDM policy applied to 412 endpoints.",
    timestamp: "19 min ago",
    severity: "info",
  },
  {
    id: "T3",
    title: "SLA threshold warning",
    details: "Tier-1 queue breached warning threshold for 11 minutes.",
    timestamp: "34 min ago",
    severity: "warning",
  },
  {
    id: "T4",
    title: "Employee offboarding closed",
    details: "All entitlements revoked and archive workflow completed.",
    timestamp: "1 hr ago",
    severity: "info",
  },
];

export const heatmap: TicketHeatCell[] = "Mon,Tue,Wed,Thu,Fri,Sat,Sun"
  .split(",")
  .flatMap((day) =>
    Array.from({ length: 8 }, (_, i) => ({
      day,
      hour: i + 9,
      count: Math.floor(Math.random() * 18) + (day === "Mon" ? 6 : 0),
    })),
  );

export const dashboardResponse: DashboardResponse = {
  kpis,
  slaTrend,
  ticketTrend,
  timeline,
  insights,
  heatmap,
};
