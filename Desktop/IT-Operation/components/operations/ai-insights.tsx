import { aiInsights } from "../../lib/operations-data";
import { cardClass } from "./styles";

export function AiInsights() {
  return (
    <section className={cardClass}>
      <div className="mb-4 flex items-center justify-between gap-2">
        <h3 className="text-base font-semibold text-slate-900">AI Insights</h3>
        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">Predictive</span>
      </div>
      <div className="space-y-3">
        {aiInsights.map((insight) => (
          <article key={insight} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
            <p className="text-sm leading-6 text-slate-700">{insight}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
