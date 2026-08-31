function SortIcon({ dir }) {
  return (
    <span style={{ marginLeft: "4px", opacity: 0.7, fontSize: "0.7rem" }}>
      {dir === "asc" ? "▲" : "▼"}
    </span>
  );
}

function TableCard({
  title,
  columns,
  rows,
  renderRow,
  emptyMessage = "No records found.",
  sortKey,
  sortDir,
  onSort,
}) {
  return (
    <section className="panel">
      <div className="panel-header">
        <h3>{title}</h3>
        <span className="table-subtext" style={{ fontSize: "0.78rem" }}>
          {rows.length} record{rows.length !== 1 ? "s" : ""}
        </span>
      </div>

      {rows.length ? (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                {columns.map((col, i) => {
                  const isObj = typeof col === "object" && col !== null;
                  const label = isObj ? col.label : col;
                  const colKey = isObj ? col.key : null;
                  const isActive = sortKey && sortKey === colKey;
                  return (
                    <th
                      key={colKey || label || i}
                      onClick={colKey && onSort ? () => onSort(colKey) : undefined}
                      style={colKey && onSort ? { cursor: "pointer", userSelect: "none" } : {}}
                    >
                      {label}
                      {isActive && <SortIcon dir={sortDir} />}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>{rows.map(renderRow)}</tbody>
          </table>
        </div>
      ) : (
        <p style={{ margin: 0, color: "var(--text-muted)" }}>{emptyMessage}</p>
      )}
    </section>
  );
}

export default TableCard;
