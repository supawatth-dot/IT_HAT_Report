import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SectionHeader } from "@/components/ops-center/section-header";

const preferences = [
  { label: "SLA warning threshold", value: "97.5%" },
  { label: "Critical incident routing", value: "#it-war-room" },
  { label: "Executive digest", value: "Daily 08:00" },
  { label: "Dashboard refresh", value: "15 sec" },
  { label: "Retention policy", value: "12 months" },
  { label: "MFA policy", value: "Enforced" },
];

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <SectionHeader title="Settings" subtitle="Operational controls and workspace preferences." />
      <Card>
        <CardHeader>
          <CardTitle>Platform Configuration</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-2">
            {preferences.map((p) => (
              <div key={p.label} className="rounded-xl border border-border/70 bg-muted/30 p-3">
                <p className="text-sm text-muted-foreground">{p.label}</p>
                <p className="mt-1 font-medium">{p.value}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
