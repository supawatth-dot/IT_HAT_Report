export type TrendPoint = {
  label: string;
  value: number;
  target?: number;
};

export type KpiMetric = {
  id: string;
  title: string;
  value: string;
  delta: string;
  direction: "up" | "down" | "flat";
};

export type Ticket = {
  id: string;
  title: string;
  priority: "P1" | "P2" | "P3" | "P4";
  status: "Open" | "In Progress" | "Resolved" | "Blocked";
  team: string;
  createdAt: string;
};

export type Asset = {
  id: string;
  name: string;
  owner: string;
  type: "Laptop" | "Server" | "Network" | "Mobile";
  health: "Healthy" | "Warning" | "Critical";
  lastSeen: string;
};

export type EmployeeLifecycleRecord = {
  id: string;
  name: string;
  department: string;
  stage: "Onboarding" | "Active" | "Transition" | "Offboarding";
  compliance: "Compliant" | "Action Needed";
  deviceState: "Ready" | "Pending" | "Issue";
};

export type Insight = {
  id: string;
  title: string;
  summary: string;
  confidence: number;
  impact: "High" | "Medium" | "Low";
};

export type TimelineEvent = {
  id: string;
  title: string;
  details: string;
  timestamp: string;
  severity: "info" | "warning" | "critical";
};

export type TicketHeatCell = {
  day: string;
  hour: number;
  count: number;
};

export type DashboardResponse = {
  kpis: KpiMetric[];
  slaTrend: TrendPoint[];
  ticketTrend: TrendPoint[];
  timeline: TimelineEvent[];
  insights: Insight[];
  heatmap: TicketHeatCell[];
};
