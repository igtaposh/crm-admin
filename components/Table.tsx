export default function Table({
  columns,
  children,
}: {
  columns: string[];
  children: React.ReactNode;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-[13px] whitespace-nowrap">
        <thead className="bg-soft text-xs text-muted">
          <tr>
            {columns.map((c) => (
              <th
                key={c}
                className="border-y border-line px-5 py-3 font-medium"
              >
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line [&_td]:px-5 [&_td]:py-4 [&_tr]:transition-colors [&_tr:hover]:bg-soft">
          {children}
        </tbody>
      </table>
    </div>
  );
}
