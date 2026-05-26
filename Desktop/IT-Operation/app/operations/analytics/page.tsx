import { AiInsights } from "../../../components/operations/ai-insights";
import { SlaChart } from "../../../components/operations/charts/sla-chart";
import { TicketTrendChart } from "../../../components/operations/charts/ticket-trend-chart";
import { SectionHeader } from "../../../components/operations/section-header";

export default function AnalyticsPage() {
  return (
    <div className="space-y-6 md:space-y-7">
      <SectionHeader
        title="Analytics"
        subtitle="Performance intelligence and predictive analysis."
        actionLabel="Generate Summary"
      />

      <section className="grid gap-4 xl:grid-cols-2">
        <SlaChart />
        <TicketTrendChart />
      </section>

      <AiInsights />
    </div>
  );
}
