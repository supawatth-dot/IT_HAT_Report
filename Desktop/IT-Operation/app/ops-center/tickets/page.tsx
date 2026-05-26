import { ActivityTimeline } from "@/components/ops-center/activity-timeline";
import { SectionHeader } from "@/components/ops-center/section-header";
import { TicketHeatmap } from "@/components/ops-center/charts/ticket-heatmap";
import { TicketTrendChart } from "@/components/ops-center/charts/ticket-trend-chart";
import { TicketTable } from "@/components/ops-center/ticket-table";
import { getDashboardData, getTickets } from "@/lib/ops-service";

export default async function TicketManagementPage() {
  const [rows, dashboard] = await Promise.all([getTickets(), getDashboardData()]);

  return (
    <div className="space-y-6">
      <SectionHeader title="Ticket Management" subtitle="Unified queue, trends, and priority hotspots." actionLabel="Create Ticket" />
      <section className="grid gap-4 xl:grid-cols-2">
        <TicketTrendChart data={dashboard.ticketTrend} />
        <ActivityTimeline events={dashboard.timeline} />
      </section>
      <TicketHeatmap data={dashboard.heatmap} />
      <TicketTable rows={rows} />
    </div>
  );
}
