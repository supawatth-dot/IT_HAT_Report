export type IssueStatus = "d" | "p" | "h" | "n";

export type IssueCategory =
  | "Infrastructure"
  | "Network"
  | "Project"
  | "Asset"
  | "Development"
  | "Finance"
  | "Comms"
  | "General";

export interface Issue {
  id?: string;
  no: number;
  title: string;
  ticket: string;
  cat: IssueCategory;
  status: IssueStatus;
  comment: string;
}

export interface MonthlyReport {
  monthKey: string;
  monthLabel: string;
  date: string;
  participant: string;
  issues: Issue[];
}
