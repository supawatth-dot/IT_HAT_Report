import { ActivityTimeline } from "@/components/ops-center/activity-timeline";
import { AiInsightCards } from "@/components/ops-center/ai-insight-cards";
import { KpiGrid } from "@/components/ops-center/kpi-grid";
import { RealtimeWidgets } from "@/components/ops-center/realtime-widgets";
import { SectionHeader } from "@/components/ops-center/section-header";
import { SlaChart } from "@/components/ops-center/charts/sla-chart";
import { TicketHeatmap } from "@/components/ops-center/charts/ticket-heatmap";
import { TicketTrendChart } from "@/components/ops-center/charts/ticket-trend-chart";
import { getDashboardData } from "@/lib/ops-service";

export default async function OpsCenterDashboardPage() {
  const data = await getDashboardData();

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Executive Dashboard"
        subtitle="Enterprise operational visibility with real-time service indicators."
        actionLabel="Export Brief"
      />

      <RealtimeWidgets />
      <KpiGrid metrics={data.kpis} />

      <section className="grid gap-4 xl:grid-cols-2">
        <SlaChart data={data.slaTrend} />
        <TicketTrendChart data={data.ticketTrend} />
      </section>

      <TicketHeatmap data={data.heatmap} />

      <section className="grid gap-4 xl:grid-cols-2">
        <ActivityTimeline events={data.timeline} />
        <div className="space-y-4">
          <SectionHeader title="AI Insights" subtitle="Predictive recommendations for IT operations." />
          <AiInsightCards insights={data.insights} />
        </div>
      </section>
    </div>
  );
}
