import { useState } from 'react';
import { useAuth } from '../AuthContext';
import api from '../api';

export default function Navbar() {
  const { user, logout } = useAuth();
  const [showPwd, setShowPwd] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [msg, setMsg] = useState('');

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    try {
      const res = await api.patch('/auth/password', { currentPassword, newPassword });
      setMsg(res.data.message);
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      const m = err.response?.data?.message;
      setMsg(Array.isArray(m) ? m.join(', ') : m || 'Error');
    }
  };

  return (
    <div style={{ padding: 12, borderBottom: '1px solid #ccc' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <strong>Store Rating Platform ({user?.role})</strong>
        <div>
          {user?.role !== 'ADMIN' && (
            <button onClick={() => setShowPwd(!showPwd)} style={{ marginRight: 8 }}>Change Password</button>
          )}
          <button onClick={logout}>Logout</button>
        </div>
      </div>
      {showPwd && (
        <form onSubmit={handlePasswordChange} style={{ marginTop: 10, display: 'flex', gap: 8 }}>
          <input type="password" placeholder="Current Password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required />
          <input type="password" placeholder="New Password (8-16, 1 Upper, 1 Special)" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
          <button type="submit">Update</button>
          {msg && <span>{msg}</span>}
        </form>
      )}
    </div>
  );
}