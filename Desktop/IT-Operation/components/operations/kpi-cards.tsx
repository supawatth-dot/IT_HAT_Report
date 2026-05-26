import { dashboardKpis } from "../../lib/operations-data";
import { cardClass } from "./styles";

function trendClass(trend: "up" | "down" | "flat") {
  if (trend === "up") return "text-emerald-700 bg-emerald-50";
  if (trend === "down") return "text-sky-700 bg-sky-50";
  return "text-slate-600 bg-slate-100";
}

export function KpiCards() {
  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {dashboardKpis.map((item) => (
        <article key={item.label} className={cardClass}>
          <p className="text-sm text-slate-500">{item.label}</p>
          <p className="mt-4 text-3xl font-semibold tracking-tight text-slate-900">{item.value}</p>
          <span className={`mt-4 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${trendClass(item.trend)}`}>
            {item.change}
          </span>
        </article>
      ))}
    </section>
  );
}
