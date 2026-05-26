import { cardClass } from "../../../components/operations/styles";
import { SectionHeader } from "../../../components/operations/section-header";

export default function SettingsPage() {
  return (
    <div className="space-y-6 md:space-y-7">
      <SectionHeader
        title="Settings"
        subtitle="Configure operational thresholds, notifications, and executive views."
      />

      <section className="grid gap-4 xl:grid-cols-2">
        <article className={cardClass}>
          <h3 className="text-base font-semibold text-slate-900">Alert Thresholds</h3>
          <div className="mt-4 space-y-3">
            <SettingRow label="SLA warning trigger" value="97.5%" />
            <SettingRow label="Critical device threshold" value="5%" />
            <SettingRow label="Ticket backlog trigger" value="1,400" />
          </div>
        </article>

        <article className={cardClass}>
          <h3 className="text-base font-semibold text-slate-900">Notification Routing</h3>
          <div className="mt-4 space-y-3">
            <SettingRow label="Exec digest" value="Daily at 8:00 AM" />
            <SettingRow label="Priority incident channel" value="#it-incident-warroom" />
            <SettingRow label="Escalation policy" value="Tiered (P1-P3)" />
          </div>
        </article>

        <article className={cardClass}>
          <h3 className="text-base font-semibold text-slate-900">Dashboard Preferences</h3>
          <div className="mt-4 space-y-3">
            <SettingRow label="Default landing page" value="Dashboard" />
            <SettingRow label="Chart refresh interval" value="Every 5 minutes" />
            <SettingRow label="Data retention window" value="12 months" />
          </div>
        </article>

        <article className={cardClass}>
          <h3 className="text-base font-semibold text-slate-900">Security and Access</h3>
          <div className="mt-4 space-y-3">
            <SettingRow label="MFA enforcement" value="Enabled" />
            <SettingRow label="Session timeout" value="30 minutes" />
            <SettingRow label="Audit logging" value="Verbose" />
          </div>
        </article>
      </section>
    </div>
  );
}

type SettingRowProps = {
  label: string;
  value: string;
};

function SettingRow({ label, value }: SettingRowProps) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
      <span className="text-sm text-slate-600">{label}</span>
      <span className="text-sm font-semibold text-slate-900">{value}</span>
    </div>
  );
}
