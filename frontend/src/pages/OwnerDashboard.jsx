import { useEffect, useState } from 'react';
import api from '../api';
import Navbar from '../components/Navbar';
import SortableTable from '../components/SortableTable';

export default function OwnerDashboard() {
  const [data, setData] = useState({ storeName: '', averageRating: 0, raters: [] });
  const [sort, setSort] = useState({ sortBy: 'name', order: 'ASC' });

  useEffect(() => {
    api.get('/owner/dashboard', { params: sort }).then((res) => setData(res.data));
  }, [sort]);

  const columns = [
    { key: 'name', label: 'User Name', sortable: true },
    { key: 'email', label: 'User Email', sortable: true },
    { key: 'rating', label: 'Submitted Rating', sortable: true },
  ];

  return (
    <div>
      <Navbar />
      <div style={{ padding: 20 }}>
        <h2>{data.storeName} - Dashboard</h2>
        <h3>Average Store Rating: {data.averageRating} / 5</h3>
        <SortableTable columns={columns} data={data.raters} sortBy={sort.sortBy} order={sort.order} onSort={(sortBy, order) => setSort({ sortBy, order })} />
      </div>
    </div>
  );
}