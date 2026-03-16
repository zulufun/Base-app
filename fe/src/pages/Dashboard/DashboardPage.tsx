import { useState, useEffect } from 'react';
import { useAppSelector } from '../../hooks';
import { userService } from '../../services';
import type { User, UserCreate, UserUpdate } from '../../types';

const EMPTY_FORM = {
  username: '',
  full_name: '',
  email: '',
  description: '',
  role: 'user' as 'admin' | 'user',
  is_active: true,
  password: '',
};

export function DashboardPage() {
  const currentUser = useAppSelector((s) => s.auth.user);
  const isAdmin = currentUser?.role === 'admin';

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setFetchError('');
      setUsers(await userService.getUsers());
    } catch (e: unknown) {
      const err = e as { response?: { data?: { detail?: string } } };
      setFetchError(err.response?.data?.detail ?? 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const openAdd = () => {
    setEditingUser(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (u: User) => {
    setEditingUser(u);
    setForm({
      username: u.username,
      full_name: u.full_name ?? '',
      email: u.email ?? '',
      description: u.description ?? '',
      role: u.role,
      is_active: u.is_active,
      password: '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async () => {
    setFormError('');
    if (!editingUser && (!form.username.trim() || !form.password)) {
      setFormError('Username and password are required');
      return;
    }
    setSaving(true);
    try {
      if (editingUser) {
        const update: UserUpdate = {
          full_name: form.full_name || null,
          email: form.email || null,
          description: form.description || null,
          role: form.role,
          is_active: form.is_active,
          ...(form.password ? { password: form.password } : {}),
        };
        await userService.updateUser(editingUser.id, update);
      } else {
        const create: UserCreate = {
          username: form.username.trim(),
          full_name: form.full_name || null,
          email: form.email || null,
          description: form.description || null,
          role: form.role,
          is_active: form.is_active,
          password: form.password,
        };
        await userService.createUser(create);
      }
      setModalOpen(false);
      await fetchUsers();
    } catch (e: unknown) {
      const err = e as { response?: { data?: { detail?: string } } };
      setFormError(err.response?.data?.detail ?? 'Operation failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try {
      await userService.deleteUser(id);
      await fetchUsers();
    } catch (e: unknown) {
      const err = e as { response?: { data?: { detail?: string } } };
      window.alert(err.response?.data?.detail ?? 'Delete failed');
    }
  };

  return (
    <div style={s.page}>
      <div style={s.header}>
        <h2 style={s.title}>User Management</h2>
        {isAdmin && (
          <button style={s.btnPrimary} onClick={openAdd}>+ Add User</button>
        )}
      </div>

      {loading && <p style={s.info}>Loading…</p>}
      {fetchError && <p style={s.error}>{fetchError}</p>}

      {!loading && (
        <div style={s.tableWrap}>
          <table style={s.table}>
            <thead>
              <tr>
                {['ID', 'Username', 'Full Name', 'Email', 'Description', 'Created By', 'Role', 'Status', 'Created At'].map((h) => (
                  <th key={h} style={s.th}>{h}</th>
                ))}
                {isAdmin && <th style={s.th}>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} style={s.tr}>
                  <td style={s.td}>{u.id}</td>
                  <td style={s.td}><strong>{u.username}</strong></td>
                  <td style={s.td}>{u.full_name ?? '—'}</td>
                  <td style={s.td}>{u.email ?? '—'}</td>
                  <td style={{ ...s.td, ...s.descriptionCell }}>{u.description ?? '—'}</td>
                  <td style={s.td}>{u.created_by_name ?? '—'}</td>
                  <td style={s.td}>
                    <span style={u.role === 'admin' ? s.badgeAdmin : s.badgeUser}>{u.role}</span>
                  </td>
                  <td style={s.td}>
                    <span style={u.is_active ? s.badgeActive : s.badgeInactive}>
                      {u.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td style={s.td}>{new Date(u.created_at).toLocaleDateString()}</td>
                  {isAdmin && (
                    <td style={s.td}>
                      <button style={s.btnSm} onClick={() => openEdit(u)}>Edit</button>
                      {' '}
                      <button
                        style={{ ...s.btnSm, ...s.btnDanger }}
                        onClick={() => handleDelete(u.id)}
                        disabled={u.id === currentUser?.id}
                        title={u.id === currentUser?.id ? 'Cannot delete your own account' : ''}
                      >
                        Delete
                      </button>
                    </td>
                  )}
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan={isAdmin ? 10 : 9} style={{ ...s.td, textAlign: 'center', color: '#888' }}>
                    No users found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div style={s.overlay}>
          <div style={s.modal}>
            <h3 style={s.modalTitle}>{editingUser ? 'Edit User' : 'Add User'}</h3>
            <div style={s.formGrid}>
              {!editingUser && (
                <label style={s.formField}>
                  <span style={s.label}>Username *</span>
                  <input
                    style={s.input}
                    value={form.username}
                    onChange={(e) => setForm({ ...form, username: e.target.value })}
                    autoFocus
                  />
                </label>
              )}
              <label style={s.formField}>
                <span style={s.label}>Full Name</span>
                <input
                  style={s.input}
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                />
              </label>
              <label style={s.formField}>
                <span style={s.label}>Email</span>
                <input
                  style={s.input}
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </label>
              <label style={s.formField}>
                <span style={s.label}>Description</span>
                <textarea
                  style={{ ...s.input, ...s.textarea }}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={3}
                />
              </label>
              <label style={s.formField}>
                <span style={s.label}>Role</span>
                <select
                  style={s.input}
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value as 'admin' | 'user' })}
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </label>
              <label style={s.formField}>
                <span style={s.label}>
                  Password {editingUser ? '(leave blank to keep current)' : '*'}
                </span>
                <input
                  style={s.input}
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
              </label>
              <label style={{ ...s.formField, flexDirection: 'row', alignItems: 'center', gap: '10px' }}>
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                  style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                />
                <span style={s.label}>Active</span>
              </label>
            </div>
            {formError && <p style={{ ...s.error, marginTop: '12px' }}>{formError}</p>}
            <div style={s.modalActions}>
              <button style={s.btnSecondary} onClick={() => setModalOpen(false)} disabled={saving}>
                Cancel
              </button>
              <button style={s.btnPrimary} onClick={handleSave} disabled={saving}>
                {saving ? 'Saving…' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const s: Record<string, React.CSSProperties> = {
  page: { padding: '28px' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' },
  title: { margin: 0, fontSize: '22px', fontWeight: 700, color: '#1a1a2e' },
  info: { color: '#666' },
  error: { color: '#dc2626', fontSize: '13px', padding: '8px 12px', background: '#fef2f2', borderRadius: '6px', margin: 0 },
  tableWrap: { overflowX: 'auto', borderRadius: '10px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  table: { width: '100%', borderCollapse: 'collapse', background: '#fff' },
  th: { background: '#f8f9fa', padding: '13px 16px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: '#555', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '2px solid #e8e8e8' },
  tr: { borderBottom: '1px solid #f0f0f0', transition: 'background 0.15s' },
  td: { padding: '13px 16px', fontSize: '14px', verticalAlign: 'middle', color: '#333' },
  descriptionCell: { minWidth: '220px', whiteSpace: 'pre-wrap', wordBreak: 'break-word' },
  badgeAdmin: { background: '#4f46e5', color: '#fff', padding: '3px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: 600 },
  badgeUser: { background: '#e0e7ff', color: '#4338ca', padding: '3px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: 600 },
  badgeActive: { background: '#dcfce7', color: '#15803d', padding: '3px 10px', borderRadius: '12px', fontSize: '11px' },
  badgeInactive: { background: '#fee2e2', color: '#b91c1c', padding: '3px 10px', borderRadius: '12px', fontSize: '11px' },
  btnPrimary: { padding: '9px 18px', background: '#4f46e5', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, fontSize: '14px' },
  btnSecondary: { padding: '9px 18px', background: '#f5f5f5', color: '#333', border: '1px solid #d9d9d9', borderRadius: '6px', cursor: 'pointer', fontSize: '14px' },
  btnSm: { padding: '5px 12px', background: '#4f46e5', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer', fontSize: '12px', fontWeight: 500 },
  btnDanger: { background: '#dc2626' },
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  modal: { background: '#fff', borderRadius: '12px', padding: '32px', width: '500px', maxWidth: '95vw', boxShadow: '0 12px 40px rgba(0,0,0,0.2)' },
  modalTitle: { margin: '0 0 24px', fontSize: '20px', fontWeight: 700, color: '#1a1a2e' },
  formGrid: { display: 'flex', flexDirection: 'column', gap: '16px' },
  formField: { display: 'flex', flexDirection: 'column', gap: '5px' },
  label: { fontSize: '13px', fontWeight: 500, color: '#444' },
  input: { padding: '9px 12px', border: '1px solid #d9d9d9', borderRadius: '6px', fontSize: '14px', background: '#fff', outline: 'none' },
  textarea: { resize: 'vertical', minHeight: '88px', fontFamily: 'inherit' },
  modalActions: { display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '28px' },
};
