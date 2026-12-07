
function Table({
  columns = [],
  data = [],
  getRowKey,
  onRowClick,
  emptyMessage = "No records found.",
  className = "",
}) {
  return (
    <div
      className={`
        w-full overflow-x-auto rounded-xl
        border border-slate-200 bg-white
        ${className}
      `}
    >
      <table className="w-full min-w-160 border-collapse text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                className={`px-4 py-3 font-semibold ${column.headerClassName || ""}`}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length || 1}
                className="px-4 py-10 text-center text-sm text-slate-500"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row, rowIndex) => (
              <tr
                key={getRowKey ? getRowKey(row) : row.id ?? rowIndex}
                onClick={
                  onRowClick
                    ? () => onRowClick(row)
                    : undefined
                }
                className={
                  onRowClick
                    ? "cursor-pointer transition hover:bg-slate-50"
                    : "transition hover:bg-slate-50/70"
                }
              >
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={`px-4 py-3.5 text-slate-700 ${column.cellClassName || ""}`}
                  >
                    {column.render
                      ? column.render(row[column.key], row, rowIndex)
                      : row[column.key] ?? "—"}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default Table;
