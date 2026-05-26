import { Activity, Bot, Boxes, LayoutDashboard, Settings, Ticket, Users } from "lucide-react";

export const navItems = [
  { href: "/ops-center", label: "Executive Dashboard", icon: LayoutDashboard },
  { href: "/ops-center/tickets", label: "Ticket Management", icon: Ticket },
  { href: "/ops-center/assets", label: "Asset Management", icon: Boxes },
  { href: "/ops-center/employees", label: "Employee Lifecycle", icon: Users },
  { href: "/ops-center/ai-analytics", label: "AI Analytics", icon: Bot },
  { href: "/ops-center/settings", label: "Settings", icon: Settings },
];

export const quickStatus = [
  { label: "Service Availability", value: "99.98%", icon: Activity },
  { label: "Critical Alerts", value: "2", icon: Activity },
];
