import { EmployeeLifecycleTable } from "@/components/ops-center/employee-lifecycle-table";
import { SectionHeader } from "@/components/ops-center/section-header";
import { getEmployees } from "@/lib/ops-service";

export default async function EmployeeLifecyclePage() {
  const rows = await getEmployees();

  return (
    <div className="space-y-6">
      <SectionHeader title="Employee Lifecycle" subtitle="Onboarding-to-offboarding operational readiness." actionLabel="Run Provisioning Audit" />
      <EmployeeLifecycleTable rows={rows} />
    </div>
  );
}
