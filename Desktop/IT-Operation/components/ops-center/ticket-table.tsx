import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Ticket } from "@/types/ops";

type Props = {
  rows: Ticket[];
};

function priorityVariant(priority: Ticket["priority"]) {
  if (priority === "P1") return "critical";
  if (priority === "P2") return "warning";
  return "secondary";
}

export function TicketTable({ rows }: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Ticket Queue</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Ticket</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Team</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.id}>
                <TableCell className="font-medium">{row.id}</TableCell>
                <TableCell>{row.title}</TableCell>
                <TableCell>
                  <Badge variant={priorityVariant(row.priority)}>{row.priority}</Badge>
                </TableCell>
                <TableCell>{row.status}</TableCell>
                <TableCell>{row.team}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
