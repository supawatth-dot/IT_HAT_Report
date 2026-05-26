"use client";

import { ResponsiveContainer, ComposedChart, CartesianGrid, XAxis, YAxis, Tooltip, Bar, Legend, Line } from "recharts";
import { ticketTrendSeries } from "../../../lib/operations-data";
import { cardClass } from "../styles";

export function TicketTrendChart() {
  const withBacklog = ticketTrendSeries.map((point, index) => {
    const netUntilMonth = ticketTrendSeries
      .slice(0, index + 1)
      .reduce((sum, item) => sum + (item.opened - item.closed), 0);

    return {
      ...point,
      backlog: netUntilMonth,
    };
  });

  return (
    <section className={cardClass}>
      <div className="mb-4">
        <h3 className="text-base font-semibold text-slate-900">Ticket Trends</h3>
        <p className="text-sm text-slate-500">Opened and closed by month with cumulative backlog (2026)</p>
      </div>
      <div className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={withBacklog} margin={{ left: 8, right: 8, top: 8, bottom: 8 }}>
            <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
            <YAxis yAxisId="volume" tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
            <YAxis
              yAxisId="backlog"
              orientation="right"
              tick={{ fontSize: 12, fill: "#0f766e" }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", boxShadow: "0 12px 32px rgba(15,23,42,0.1)" }}
            />
            <Legend />
            <Bar yAxisId="volume" dataKey="opened" stackId="ticket-flow" name="Opened" fill="#64748b" radius={[4, 4, 0, 0]} />
            <Bar yAxisId="volume" dataKey="closed" stackId="ticket-flow" name="Closed" fill="#10b981" radius={[4, 4, 0, 0]} />
            <Line
              yAxisId="backlog"
              type="monotone"
              dataKey="backlog"
              name="Backlog"
              stroke="#0f766e"
              strokeWidth={2}
              dot={{ r: 3, fill: "#0f766e" }}
              activeDot={{ r: 5 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
