
interface Column<T> {
  key: keyof T;
  label: string;
}

interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  className?: string;
}

export const Table = <T extends Record<string, any>>({
  columns,
  data,
  className = '',
}: TableProps<T>) => {
  return (
    <div
      className={`overflow-x-auto ${className}`}
      style={{
        background: 'var(--paper)',
        border: '2.5px solid var(--ink)',
        borderRadius: 'var(--radius-card)',
        boxShadow: 'var(--shadow-hard)',
      }}
    >
      <table className="w-full" style={{ borderCollapse: 'collapse' }}>
        <thead>
          <tr
            style={{
              borderBottom: '2.5px dotted var(--ink)',
            }}
          >
            {columns.map((column) => (
              <th
                key={String(column.key)}
                className="px-4 py-3 text-right font-bold"
                style={{
                  color: 'var(--ink)',
                  fontFamily: 'var(--font-title)',
                }}
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, rowIndex) => (
            <tr
              key={rowIndex}
              style={{
                borderBottom: '1px dotted var(--ink)',
              }}
            >
              {columns.map((column) => (
                <td
                  key={String(column.key)}
                  className="px-4 py-3 text-right"
                  style={{
                    color: 'var(--ink)',
                    fontFamily: 'var(--font-body)',
                  }}
                >
                  {String(row[column.key])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {data.length === 0 && (
        <div
          className="text-center py-8"
          style={{
            color: 'var(--mut)',
            fontFamily: 'var(--font-body)',
          }}
        >
          لا توجد بيانات
        </div>
      )}
    </div>
  );
};
