import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { KpiMetric } from "@/types/ops";

type Props = {
  metrics: KpiMetric[];
};

function DeltaBadge({ delta, direction }: { delta: string; direction: "up" | "down" | "flat" }) {
  if (direction === "up") {
    return (
      <Badge variant="success" className="gap-1">
        <ArrowUpRight className="h-3 w-3" />
        {delta}
      </Badge>
    );
  }
  if (direction === "down") {
    return (
      <Badge variant="warning" className="gap-1">
        <ArrowDownRight className="h-3 w-3" />
        {delta}
      </Badge>
    );
  }
  return (
    <Badge variant="secondary" className="gap-1">
      <Minus className="h-3 w-3" />
      {delta}
    </Badge>
  );
}

export function KpiGrid({ metrics }: Props) {
  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map((metric) => (
        <Card key={metric.id} className="animate-fade-up">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{metric.title}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold tracking-tight">{metric.value}</p>
            <div className="mt-3">
              <DeltaBadge delta={metric.delta} direction={metric.direction} />
            </div>
          </CardContent>
        </Card>
      ))}
    </section>
  );
}
