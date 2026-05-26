"use client";

import { ResponsiveContainer, LineChart, CartesianGrid, XAxis, YAxis, Tooltip, Line } from "recharts";
import { slaSeries } from "../../../lib/operations-data";
import { cardClass } from "../styles";

export function SlaChart() {
  return (
    <section className={cardClass}>
      <div className="mb-4">
        <h3 className="text-base font-semibold text-slate-900">SLA Compliance</h3>
        <p className="text-sm text-slate-500">Target vs actual performance</p>
      </div>
      <div className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={slaSeries} margin={{ left: 8, right: 8, top: 8, bottom: 8 }}>
            <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
            <YAxis domain={[96, 100]} tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", boxShadow: "0 12px 32px rgba(15,23,42,0.1)" }}
              labelStyle={{ color: "#0f172a" }}
            />
            <Line type="monotone" dataKey="target" stroke="#94a3b8" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="actual" stroke="#059669" strokeWidth={3} dot={{ r: 3, fill: "#059669" }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
