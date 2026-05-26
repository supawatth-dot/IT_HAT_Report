import { BrainCircuit } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Insight } from "@/types/ops";

type Props = {
  insights: Insight[];
};

export function AiInsightCards({ insights }: Props) {
  return (
    <section className="grid gap-4 md:grid-cols-3">
      {insights.map((insight) => (
        <Card key={insight.id}>
          <CardHeader>
            <div className="mb-2 flex items-center justify-between gap-2">
              <Badge variant={insight.impact === "High" ? "critical" : insight.impact === "Medium" ? "warning" : "secondary"}>
                {insight.impact} impact
              </Badge>
              <BrainCircuit className="h-4 w-4 text-emerald-300" />
            </div>
            <CardTitle className="text-base">{insight.title}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">{insight.summary}</p>
            <p className="mt-4 text-xs text-emerald-300">Confidence {insight.confidence}%</p>
          </CardContent>
        </Card>
      ))}
    </section>
  );
}
