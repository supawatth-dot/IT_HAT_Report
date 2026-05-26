import { activityFeed } from "../../lib/operations-data";
import { cardClass } from "./styles";

export function ActivityFeed() {
  return (
    <section className={cardClass}>
      <h3 className="mb-4 text-base font-semibold text-slate-900">Activity Feed</h3>
      <div className="space-y-3">
        {activityFeed.map((entry) => (
          <div key={entry.title} className="rounded-xl border border-slate-200 p-3">
            <p className="text-sm font-medium text-slate-800">{entry.title}</p>
            <p className="mt-1 text-xs text-slate-500">{entry.meta}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
