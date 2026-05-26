import { ActivityFeed } from "../../../components/operations/activity-feed";
import { TicketTrendChart } from "../../../components/operations/charts/ticket-trend-chart";
import { SectionHeader } from "../../../components/operations/section-header";
import { SimpleTable } from "../../../components/operations/simple-table";
import { TicketsReportButton } from "../../../components/operations/tickets-report-button";
import { ticketRows } from "../../../lib/operations-data";

export default function TicketsPage() {
  return (
    <div className="space-y-6 md:space-y-7">
      <SectionHeader
        title="Tickets"
        subtitle="Service desk queue status and incident tracking."
        action={<TicketsReportButton />}
      />

      <TicketTrendChart />

      <SimpleTable
        title="Active Queue"
        subtitle="Live incident and request visibility"
        columns={["Ticket", "Subject", "Priority", "Owner", "Status"]}
        rows={ticketRows.map((item) => [item.id, item.subject, item.priority, item.owner, item.status])}
      />

      <ActivityFeed />
    </div>
  );
}
