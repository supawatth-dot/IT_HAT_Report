import { DeviceHealthChart } from "../../../components/operations/charts/device-health-chart";
import { SectionHeader } from "../../../components/operations/section-header";
import { SimpleTable } from "../../../components/operations/simple-table";
import { assetRows } from "../../../lib/operations-data";

export default function AssetsPage() {
  return (
    <div className="space-y-6 md:space-y-7">
      <SectionHeader
        title="Assets"
        subtitle="Fleet inventory and lifecycle governance."
        actionLabel="Export Inventory"
      />

      <DeviceHealthChart />

      <SimpleTable
        title="Asset Register"
        subtitle="Managed devices and infrastructure"
        columns={["Asset", "Business Owner", "Health", "Lifecycle"]}
        rows={assetRows.map((item) => [item.name, item.owner, item.health, item.lifecycle])}
      />
    </div>
  );
}
