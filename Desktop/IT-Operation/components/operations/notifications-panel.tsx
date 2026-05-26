import { notificationItems } from "../../lib/operations-data";
import { cardClass } from "./styles";

function levelClass(level: string) {
  if (level === "High") return "bg-red-50 text-red-700";
  if (level === "Medium") return "bg-amber-50 text-amber-700";
  if (level === "Low") return "bg-emerald-50 text-emerald-700";
  return "bg-slate-100 text-slate-600";
}

export function NotificationsPanel() {
  return (
    <section className={cardClass}>
      <h3 className="mb-4 text-base font-semibold text-slate-900">Notifications</h3>
      <div className="space-y-3">
        {notificationItems.map((item) => (
          <div key={item.title} className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 p-3">
            <div>
              <p className="text-sm font-medium text-slate-800">{item.title}</p>
              <p className="mt-1 text-xs text-slate-500">{item.when}</p>
            </div>
            <span className={`rounded-full px-2 py-1 text-xs font-semibold ${levelClass(item.level)}`}>{item.level}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
