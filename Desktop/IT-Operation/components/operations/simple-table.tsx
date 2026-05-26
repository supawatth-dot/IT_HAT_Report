import { cardClass } from "./styles";

type TableProps = {
  title: string;
  subtitle?: string;
  columns: string[];
  rows: string[][];
};

export function SimpleTable({ title, subtitle, columns, rows }: TableProps) {
  return (
    <section className={cardClass}>
      <div className="mb-4">
        <h3 className="text-base font-semibold text-slate-900">{title}</h3>
        {subtitle ? <p className="text-sm text-slate-500">{subtitle}</p> : null}
      </div>

      <div className="overflow-auto rounded-xl border border-slate-200">
        <table className="min-w-full divide-y divide-slate-200 text-left">
          <thead className="bg-slate-50">
            <tr>
              {columns.map((column) => (
                <th key={column} className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {rows.map((row, rowIdx) => (
              <tr key={`${row[0]}-${rowIdx}`}>
                {row.map((cell, idx) => (
                  <td key={`${row[0]}-${idx}`} className="whitespace-nowrap px-4 py-3 text-sm text-slate-700">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
