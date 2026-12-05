import { useEffect, useState } from 'react';
import api from '../api';
import Navbar from '../components/Navbar';
import SortableTable from '../components/SortableTable';

export default function UserDashboard() {
  const [stores, setStores] = useState([]);
  const [search, setSearch] = useState({ name: '', address: '' });
  const [sort, setSort] = useState({ sortBy: 'name', order: 'ASC' });

  const fetchStores = async () => {
    const { data } = await api.get('/stores', { params: { ...search, ...sort } });
    setStores(data);
  };

  useEffect(() => { fetchStores(); }, [search, sort]);

  const handleRate = async (storeId, rating) => {
    await api.put(`/stores/${storeId}/rating`, { rating: Number(rating) });
    fetchStores();
  };

  const columns = [
    { key: 'name', label: 'Store Name', sortable: true },
    { key: 'address', label: 'Address', sortable: true },
    { key: 'overallRating', label: 'Overall Rating', sortable: true },
    { key: 'userRating', label: 'Your Rating', render: (r) => r.userRating || 'Not rated' },
    {
      key: 'action',
      label: 'Submit / Modify Rating',
      render: (row) => (
        <select value={row.userRating || ''} onChange={(e) => handleRate(row.id, e.target.value)}>
          <option value="" disabled>Rate 1-5</option>
          {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} Star{n > 1 ? 's' : ''}</option>)}
        </select>
      ),
    },
  ];

  return (
    <div>
      <Navbar />
      <div style={{ padding: 20 }}>
        <h2>Registered Stores</h2>
        <input placeholder="Search by Name" value={search.name} onChange={(e) => setSearch({ ...search, name: e.target.value })} />
        <input placeholder="Search by Address" value={search.address} onChange={(e) => setSearch({ ...search, address: e.target.value })} style={{ marginLeft: 8 }} />
        <SortableTable columns={columns} data={stores} sortBy={sort.sortBy} order={sort.order} onSort={(sortBy, order) => setSort({ sortBy, order })} />
      </div>
    </div>
  );
}