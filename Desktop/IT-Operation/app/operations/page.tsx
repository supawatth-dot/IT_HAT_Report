import { ActivityFeed } from "../../components/operations/activity-feed";
import { AiInsights } from "../../components/operations/ai-insights";
import { DeviceHealthChart } from "../../components/operations/charts/device-health-chart";
import { SlaChart } from "../../components/operations/charts/sla-chart";
import { TicketTrendChart } from "../../components/operations/charts/ticket-trend-chart";
import { KpiCards } from "../../components/operations/kpi-cards";
import { NotificationsPanel } from "../../components/operations/notifications-panel";
import { SectionHeader } from "../../components/operations/section-header";

export default function OperationsDashboardPage() {
  return (
    <div className="space-y-6 md:space-y-7">
      <SectionHeader
        title="Operational Intelligence Dashboard"
        subtitle="Executive summary of service health, SLA performance, and IT operations."
        actionLabel="Export Brief"
      />

      <KpiCards />

      <section className="grid gap-4 xl:grid-cols-2">
        <SlaChart />
        <TicketTrendChart />
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.25fr_1fr]">
        <DeviceHealthChart />
        <AiInsights />
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <ActivityFeed />
        <NotificationsPanel />
      </section>
    </div>
  );
}
