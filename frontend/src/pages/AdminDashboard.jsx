import { useEffect, useState } from 'react';
import api from '../api';
import Navbar from '../components/Navbar';
import SortableTable from '../components/SortableTable';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ totalUsers: 0, totalStores: 0, totalRatings: 0 });
  const [users, setUsers] = useState([]);
  const [stores, setStores] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [uFilter, setUFilter] = useState({ name: '', email: '', address: '', role: '' });
  const [uSort, setUSort] = useState({ sortBy: 'name', order: 'ASC' });
  const [sFilter, setSFilter] = useState({ name: '', email: '', address: '' });
  const [sSort, setSSort] = useState({ sortBy: 'name', order: 'ASC' });
  const [newUser, setNewUser] = useState({ name: '', email: '', address: '', password: '', role: 'USER' });
  const [newStore, setNewStore] = useState({ name: '', email: '', address: '', ownerId: '' });

  const loadAll = async () => {
    const [st, us, str] = await Promise.all([
      api.get('/admin/dashboard'),
      api.get('/admin/users', { params: { ...uFilter, ...uSort } }),
      api.get('/admin/stores', { params: { ...sFilter, ...sSort } }),
    ]);
    setStats(st.data);
    setUsers(us.data);
    setStores(str.data);
  };

  useEffect(() => { loadAll(); }, [uFilter, uSort, sFilter, sSort]);

  const addUser = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/users', newUser);
      setNewUser({ name: '', email: '', address: '', password: '', role: 'USER' });
      loadAll();
    } catch (err) {
      const m = err.response?.data?.message;
      alert(Array.isArray(m) ? m.join('\n') : m || 'Error');
    }
  };

  const addStore = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/stores', { ...newStore, ownerId: newStore.ownerId ? Number(newStore.ownerId) : null });
      setNewStore({ name: '', email: '', address: '', ownerId: '' });
      loadAll();
    } catch (err) {
      const m = err.response?.data?.message;
      alert(Array.isArray(m) ? m.join('\n') : m || 'Error');
    }
  };

  const viewUser = async (id) => {
    const { data } = await api.get(`/admin/users/${id}`);
    setSelectedUser(data);
  };

  return (
    <div>
      <Navbar />
      <div style={{ padding: 20 }}>
        <h2>System Administrator Dashboard</h2>
        <div style={{ display: 'flex', gap: 20, marginBottom: 20 }}>
          <div><strong>Total Users:</strong> {stats.totalUsers}</div>
          <div><strong>Total Stores:</strong> {stats.totalStores}</div>
          <div><strong>Total Ratings:</strong> {stats.totalRatings}</div>
        </div>

        <h3>Add User / Admin / Store Owner</h3>
        <form onSubmit={addUser} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
          <input placeholder="Name (20-60 chars)" value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} required />
          <input type="email" placeholder="Email" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} required />
          <input placeholder="Address" value={newUser.address} onChange={(e) => setNewUser({ ...newUser, address: e.target.value })} required />
          <input type="password" placeholder="Password" value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} required />
          <select value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}>
            <option value="USER">Normal User</option>
            <option value="ADMIN">Admin</option>
            <option value="STORE_OWNER">Store Owner</option>
          </select>
          <button type="submit">Add User</button>
        </form>

        <h3>Add Store</h3>
        <form onSubmit={addStore} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
          <input placeholder="Store Name (20-60 chars)" value={newStore.name} onChange={(e) => setNewStore({ ...newStore, name: e.target.value })} required />
          <input type="email" placeholder="Store Email" value={newStore.email} onChange={(e) => setNewStore({ ...newStore, email: e.target.value })} required />
          <input placeholder="Address" value={newStore.address} onChange={(e) => setNewStore({ ...newStore, address: e.target.value })} required />
          <input type="number" placeholder="Owner User ID (optional)" value={newStore.ownerId} onChange={(e) => setNewStore({ ...newStore, ownerId: e.target.value })} />
          <button type="submit">Add Store</button>
        </form>

        <h3>Users List</h3>
        <input placeholder="Filter Name" onChange={(e) => setUFilter({ ...uFilter, name: e.target.value })} />
        <input placeholder="Filter Email" onChange={(e) => setUFilter({ ...uFilter, email: e.target.value })} />
        <input placeholder="Filter Address" onChange={(e) => setUFilter({ ...uFilter, address: e.target.value })} />
        <select onChange={(e) => setUFilter({ ...uFilter, role: e.target.value })}>
          <option value="">All Roles</option>
          <option value="USER">USER</option>
          <option value="ADMIN">ADMIN</option>
          <option value="STORE_OWNER">STORE_OWNER</option>
        </select>
        <SortableTable
          columns={[
            { key: 'name', label: 'Name', sortable: true },
            { key: 'email', label: 'Email', sortable: true },
            { key: 'address', label: 'Address', sortable: true },
            { key: 'role', label: 'Role', sortable: true },
            { key: 'details', label: 'Details', render: (r) => <button onClick={() => viewUser(r.id)}>View</button> },
          ]}
          data={users}
          sortBy={uSort.sortBy}
          order={uSort.order}
          onSort={(sortBy, order) => setUSort({ sortBy, order })}
        />

        {selectedUser && (
          <div style={{ marginTop: 12, padding: 12, border: '1px solid #333' }}>
            <strong>User Details:</strong> {selectedUser.name} | {selectedUser.email} | {selectedUser.address} | Role: {selectedUser.role}
            {selectedUser.role === 'STORE_OWNER' && <span> | <strong>Store Rating: {selectedUser.rating}</strong></span>}
          </div>
        )}

        <h3 style={{ marginTop: 24 }}>Stores List</h3>
        <input placeholder="Filter Name" onChange={(e) => setSFilter({ ...sFilter, name: e.target.value })} />
        <input placeholder="Filter Email" onChange={(e) => setSFilter({ ...sFilter, email: e.target.value })} />
        <input placeholder="Filter Address" onChange={(e) => setSFilter({ ...sFilter, address: e.target.value })} />
        <SortableTable
          columns={[
            { key: 'name', label: 'Store Name', sortable: true },
            { key: 'email', label: 'Email', sortable: true },
            { key: 'address', label: 'Address', sortable: true },
            { key: 'rating', label: 'Rating', sortable: true },
          ]}
          data={stores}
          sortBy={sSort.sortBy}
          order={sSort.order}
          onSort={(sortBy, order) => setSSort({ sortBy, order })}
        />
      </div>
    </div>
  );
}