"use client";

import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";
import { deviceHealthSeries } from "../../../lib/operations-data";
import { cardClass } from "../styles";

const COLORS = ["#059669", "#f59e0b", "#ef4444"];

export function DeviceHealthChart() {
  return (
    <section className={cardClass}>
      <div className="mb-4">
        <h3 className="text-base font-semibold text-slate-900">Device Health</h3>
        <p className="text-sm text-slate-500">Current fleet condition</p>
      </div>
      <div className="grid gap-4 lg:grid-cols-[1fr_180px]">
        <div className="h-[260px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={deviceHealthSeries}
                innerRadius={70}
                outerRadius={98}
                dataKey="value"
                stroke="none"
                paddingAngle={2}
              >
                {deviceHealthSeries.map((entry, idx) => (
                  <Cell key={entry.name} fill={COLORS[idx]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", boxShadow: "0 12px 32px rgba(15,23,42,0.1)" }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="space-y-3">
          {deviceHealthSeries.map((item, idx) => (
            <div key={item.name} className="flex items-center justify-between rounded-xl border border-slate-200 p-3">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: COLORS[idx] }} />
                <p className="text-sm font-medium text-slate-700">{item.name}</p>
              </div>
              <p className="text-sm font-semibold text-slate-900">{item.value}%</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
