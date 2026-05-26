import { AssetStatusTable } from "@/components/ops-center/asset-status-table";
import { SectionHeader } from "@/components/ops-center/section-header";
import { RealtimeWidgets } from "@/components/ops-center/realtime-widgets";
import { getAssets } from "@/lib/ops-service";

export default async function AssetManagementPage() {
  const rows = await getAssets();

  return (
    <div className="space-y-6">
      <SectionHeader title="Asset Management" subtitle="Lifecycle, health, and ownership of enterprise assets." actionLabel="Sync CMDB" />
      <RealtimeWidgets />
      <AssetStatusTable rows={rows} />
    </div>
  );
}
