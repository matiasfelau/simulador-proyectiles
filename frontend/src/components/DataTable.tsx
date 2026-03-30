interface Column<T> {
  key: keyof T | string;
  title: string;
  render: (row: T) => string;
}

interface DataTableProps<T> {
  columns: Array<Column<T>>;
  rows: T[];
  wrapperClassName?: string;
}

export function DataTable<T>({ columns, rows, wrapperClassName }: DataTableProps<T>): JSX.Element {
  return (
    <div className={`table-wrapper${wrapperClassName ? ` ${wrapperClassName}` : ""}`}>
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={String(column.key)}>{column.title}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index}>
              {columns.map((column) => (
                <td key={String(column.key)}>{column.render(row)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
