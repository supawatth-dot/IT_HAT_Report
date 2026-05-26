"use client";

import { Wifi, AlertTriangle, Clock3 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useRealtimeMetrics } from "@/hooks/use-realtime-metrics";

export function RealtimeWidgets() {
  const metrics = useRealtimeMetrics();

  const cards = [
    { label: "Active Incidents", value: metrics.activeIncidents.toLocaleString(), icon: AlertTriangle },
    { label: "Online Assets", value: metrics.onlineAssets.toLocaleString(), icon: Wifi },
    { label: "Queue Wait (min)", value: metrics.queueWaitMinutes.toLocaleString(), icon: Clock3 },
  ];

  return (
    <section className="grid gap-4 md:grid-cols-3">
      {cards.map((item) => {
        const Icon = item.icon;
        return (
          <Card key={item.label}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{item.label}</CardTitle>
              <Icon className="h-4 w-4 text-emerald-400" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold">{item.value}</p>
              <p className="mt-1 text-xs text-muted-foreground">Updated live</p>
            </CardContent>
          </Card>
        );
      })}
    </section>
  );
}
