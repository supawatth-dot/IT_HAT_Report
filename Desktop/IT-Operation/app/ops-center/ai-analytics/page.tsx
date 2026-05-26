import { AiInsightCards } from "@/components/ops-center/ai-insight-cards";
import { SlaChart } from "@/components/ops-center/charts/sla-chart";
import { TicketTrendChart } from "@/components/ops-center/charts/ticket-trend-chart";
import { getDashboardData, getInsights } from "@/lib/ops-service";

export default async function AiAnalyticsPage() {
  const [insights, dashboard] = await Promise.all([getInsights(), getDashboardData()]);

  return (
    <div className="space-y-6">
      <AiInsightCards insights={insights} />
      <section className="grid gap-4 xl:grid-cols-2">
        <SlaChart data={dashboard.slaTrend} />
        <TicketTrendChart data={dashboard.ticketTrend} />
      </section>
    </div>
  );
}
