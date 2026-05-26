export type KpiItem = {
  label: string;
  value: string;
  change: string;
  trend: "up" | "down" | "flat";
};

export const dashboardKpis: KpiItem[] = [
  { label: "Open Tickets", value: "1,248", change: "+8.1%", trend: "up" },
  { label: "SLA Compliance", value: "98.7%", change: "+1.4%", trend: "up" },
  { label: "Healthy Devices", value: "12,942", change: "+2.3%", trend: "up" },
  { label: "Avg Resolution", value: "3h 42m", change: "-9.5%", trend: "down" },
];

export const slaSeries = [
  { month: "Jan", target: 98, actual: 97.1 },
  { month: "Feb", target: 98, actual: 97.9 },
  { month: "Mar", target: 98, actual: 98.2 },
  { month: "Apr", target: 98, actual: 98.4 },
  { month: "May", target: 98, actual: 98.1 },
  { month: "Jun", target: 98, actual: 98.7 },
];

export const ticketTrendSeries = [
  { month: "Jan", opened: 340, closed: 322 },
  { month: "Feb", opened: 362, closed: 344 },
  { month: "Mar", opened: 318, closed: 332 },
  { month: "Apr", opened: 384, closed: 358 },
  { month: "May", opened: 332, closed: 349 },
  { month: "Jun", opened: 356, closed: 371 },
  { month: "Jul", opened: 369, closed: 351 },
  { month: "Aug", opened: 347, closed: 336 },
  { month: "Sep", opened: 335, closed: 341 },
  { month: "Oct", opened: 372, closed: 364 },
  { month: "Nov", opened: 328, closed: 337 },
  { month: "Dec", opened: 316, closed: 325 },
];

export const deviceHealthSeries = [
  { name: "Healthy", value: 82 },
  { name: "Warning", value: 12 },
  { name: "Critical", value: 6 },
];

export const aiInsights = [
  "Password reset incidents spike every Monday by 23%. Auto-routing can reduce queue time by ~16%.",
  "Patch drift is concentrated in two offices. Scheduling a staggered maintenance window may recover 1.2% SLA.",
  "Three teams show repeat incidents tied to one legacy agent version. Standardizing to v7.4 lowers reopen risk.",
];

export const activityFeed = [
  { title: "Priority incident P1 resolved", meta: "Network team · 12 min ago" },
  { title: "143 endpoints patched", meta: "Automation policy · 27 min ago" },
  { title: "SLA warning threshold triggered", meta: "Service Desk · 42 min ago" },
  { title: "New employee onboarding batch completed", meta: "Identity Ops · 1h ago" },
  { title: "Asset lifecycle audit exported", meta: "ITAM · 2h ago" },
];

export const notificationItems = [
  { title: "2 critical devices offline", level: "High", when: "Now" },
  { title: "SLA at risk for Tier-1 queue", level: "Medium", when: "18m" },
  { title: "License utilization above 90%", level: "Low", when: "36m" },
  { title: "Backup job completed", level: "Info", when: "1h" },
];

export const ticketRows = [
  { id: "INC-88312", subject: "VPN auth failures", priority: "High", owner: "NOC", status: "Investigating" },
  { id: "INC-88304", subject: "Email delivery delay", priority: "Medium", owner: "Messaging", status: "In Progress" },
  { id: "INC-88288", subject: "Printer queue timeout", priority: "Low", owner: "Workplace", status: "Scheduled" },
  { id: "INC-88241", subject: "API gateway latency", priority: "High", owner: "Platform", status: "Mitigated" },
  { id: "REQ-19011", subject: "Laptop replacement", priority: "Low", owner: "ITAM", status: "Approved" },
];

export const assetRows = [
  { name: "MacBook Pro 14", owner: "Finance", health: "Healthy", lifecycle: "18 months" },
  { name: "ThinkPad X1", owner: "Operations", health: "Warning", lifecycle: "42 months" },
  { name: "Dell R740", owner: "Data Center", health: "Healthy", lifecycle: "31 months" },
  { name: "Cisco C9300", owner: "Network", health: "Critical", lifecycle: "65 months" },
  { name: "iPhone 16", owner: "Executive", health: "Healthy", lifecycle: "9 months" },
];

export const employeeRows = [
  { name: "Ava Patel", team: "Security", device: "Compliant", access: "Healthy" },
  { name: "Noah Kim", team: "Finance", device: "Compliant", access: "Review" },
  { name: "Mia Johnson", team: "Operations", device: "Warning", access: "Healthy" },
  { name: "Liam Chen", team: "Engineering", device: "Compliant", access: "Healthy" },
  { name: "Emma Davis", team: "Support", device: "Compliant", access: "Healthy" },
];
