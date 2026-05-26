import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EmployeeLifecycleRecord } from "@/types/ops";

type Props = {
  rows: EmployeeLifecycleRecord[];
};

export function EmployeeLifecycleTable({ rows }: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Employee Lifecycle Status</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Employee</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Stage</TableHead>
              <TableHead>Compliance</TableHead>
              <TableHead>Device</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.id}>
                <TableCell className="font-medium">{row.name}</TableCell>
                <TableCell>{row.department}</TableCell>
                <TableCell>{row.stage}</TableCell>
                <TableCell>
                  <Badge variant={row.compliance === "Compliant" ? "success" : "warning"}>{row.compliance}</Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={row.deviceState === "Ready" ? "success" : row.deviceState === "Pending" ? "warning" : "critical"}>
                    {row.deviceState}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
