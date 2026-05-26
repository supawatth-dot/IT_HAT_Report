import { NotificationsPanel } from "../../../components/operations/notifications-panel";
import { SectionHeader } from "../../../components/operations/section-header";
import { SimpleTable } from "../../../components/operations/simple-table";
import { employeeRows } from "../../../lib/operations-data";

export default function EmployeesPage() {
  return (
    <div className="space-y-6 md:space-y-7">
      <SectionHeader
        title="Employees"
        subtitle="Endpoint compliance and access posture by workforce."
        actionLabel="Sync Directory"
      />

      <SimpleTable
        title="Employee IT Health"
        subtitle="Identity and device compliance status"
        columns={["Employee", "Team", "Device", "Access"]}
        rows={employeeRows.map((item) => [item.name, item.team, item.device, item.access])}
      />

      <NotificationsPanel />
    </div>
  );
}
