import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TicketHeatCell } from "@/types/ops";

type Props = {
  data: TicketHeatCell[];
};

function intensity(count: number) {
  if (count >= 18) return "bg-emerald-400/90";
  if (count >= 12) return "bg-emerald-400/70";
  if (count >= 8) return "bg-emerald-400/45";
  if (count >= 4) return "bg-emerald-400/25";
  return "bg-emerald-400/10";
}

export function TicketHeatmap({ data }: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Ticket Heatmap (Day x Hour)</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-auto">
          <div className="grid min-w-[720px] grid-cols-[90px_repeat(8,minmax(60px,1fr))] gap-2 text-xs">
            <div />
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="text-center text-muted-foreground">
                {`${i + 9}:00`}
              </div>
            ))}

            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
              <Row key={day} day={day} values={data.filter((cell) => cell.day === day)} />
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function Row({ day, values }: { day: string; values: TicketHeatCell[] }) {
  return (
    <>
      <div className="self-center font-medium text-muted-foreground">{day}</div>
      {values.map((cell) => (
        <div key={`${day}-${cell.hour}`} className={`h-11 rounded-lg border border-white/10 ${intensity(cell.count)} flex items-center justify-center`}>
          {cell.count}
        </div>
      ))}
    </>
  );
}
