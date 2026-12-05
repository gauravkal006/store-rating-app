export default function SortableTable({ columns, data, sortBy, order, onSort }) {
  const toggleSort = (key) => {
    const nextOrder = sortBy === key && order === 'ASC' ? 'DESC' : 'ASC';
    onSort(key, nextOrder);
  };

  return (
    <table border="1" cellPadding="8" style={{ width: '100%', borderCollapse: 'collapse', marginTop: 12 }}>
      <thead>
        <tr>
          {columns.map((c) => (
            <th key={c.key} onClick={() => c.sortable && toggleSort(c.key)} style={{ cursor: c.sortable ? 'pointer' : 'default' }}>
              {c.label} {c.sortable && sortBy === c.key ? (order === 'ASC' ? '▲' : '▼') : ''}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.map((row) => (
          <tr key={row.id}>
            {columns.map((c) => (
              <td key={c.key}>{c.render ? c.render(row) : row[c.key]}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}