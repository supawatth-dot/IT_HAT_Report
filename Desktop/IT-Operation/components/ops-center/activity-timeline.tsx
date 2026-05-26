import { AlertTriangle, Info, TriangleAlert } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TimelineEvent } from "@/types/ops";

type Props = {
  events: TimelineEvent[];
};

function SeverityIcon({ severity }: { severity: TimelineEvent["severity"] }) {
  if (severity === "critical") return <AlertTriangle className="h-4 w-4 text-red-300" />;
  if (severity === "warning") return <TriangleAlert className="h-4 w-4 text-amber-300" />;
  return <Info className="h-4 w-4 text-sky-300" />;
}

export function ActivityTimeline({ events }: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Activity Timeline</CardTitle>
      </CardHeader>
      <CardContent>
        <ol className="space-y-4">
          {events.map((event) => (
            <li key={event.id} className="rounded-xl border border-border/70 bg-muted/30 p-3">
              <div className="mb-1 flex items-center gap-2">
                <SeverityIcon severity={event.severity} />
                <p className="text-sm font-medium">{event.title}</p>
              </div>
              <p className="text-sm text-muted-foreground">{event.details}</p>
              <p className="mt-2 text-xs text-muted-foreground">{event.timestamp}</p>
            </li>
          ))}
        </ol>
      </CardContent>
    </Card>
  );
}
