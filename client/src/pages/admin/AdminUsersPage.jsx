import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Ban,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Loader2,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { adminApi } from '../../api/adminApi';
import { useAuth } from '../../context/AuthContext';
import Modal from '../../components/common/Modal';
import { RoleBadge, StatusBadge } from '../../components/common/StatusBadge';

const formatDate = (iso) => {
  if (!iso) return 'Never';
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const getInitials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('') || 'U';

const AdminUsersPage = () => {
  const { user: currentUser } = useAuth();

  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 8, total: 0, totalPages: 1 });
  const [filters, setFilters] = useState({
    search: '',
    role: 'all',
    status: 'all',
    sort: 'newest',
  });
  const [searchInput, setSearchInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  // Create modal state
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'student',
    status: 'active',
  });
  const [savingCreate, setSavingCreate] = useState(false);

  // Edit modal state
  const [editingUser, setEditingUser] = useState(null);
  const [editForm, setEditForm] = useState({
    name: '',
    role: 'student',
    status: 'active',
    bio: '',
  });
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete modal state
  const [deletingUser, setDeletingUser] = useState(null);
  const [savingDelete, setSavingDelete] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getUsers({
        ...filters,
        page: pagination.page,
        limit: pagination.limit,
      });
      setUsers(res.data.users);
      setPagination((prev) => ({
        ...prev,
        ...res.data.pagination,
      }));
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to load users.',
      });
    } finally {
      setLoading(false);
    }
  }, [filters, pagination.page, pagination.limit]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters((prev) => ({ ...prev, search: searchInput }));
      setPagination((prev) => ({ ...prev, page: 1 }));
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setSavingCreate(true);
    setFeedback({ type: '', text: '' });
    try {
      await adminApi.createUser(createForm);
      setCreateOpen(false);
      setCreateForm({
        name: '',
        email: '',
        password: '',
        role: 'student',
        status: 'active',
      });
      setFeedback({ type: 'success', text: 'New user created successfully.' });
      await loadUsers();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Unable to create user.',
      });
    } finally {
      setSavingCreate(false);
    }
  };

  const openEditModal = (target) => {
    setEditingUser(target);
    setEditForm({
      name: target.name,
      role: target.role,
      status: target.status,
      bio: target.bio || '',
    });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editingUser) return;
    setSavingEdit(true);
    setFeedback({ type: '', text: '' });
    try {
      await adminApi.updateUser(editingUser._id, editForm);
      setEditingUser(null);
      setFeedback({ type: 'success', text: 'User updated successfully.' });
      await loadUsers();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Unable to update user.',
      });
    } finally {
      setSavingEdit(false);
    }
  };

  const handleToggleStatus = async (target) => {
    const nextStatus = target.status === 'active' ? 'suspended' : 'active';
    setFeedback({ type: '', text: '' });
    try {
      await adminApi.updateUser(target._id, { status: nextStatus });
      setFeedback({
        type: 'success',
        text: `${target.name} is now ${nextStatus}.`,
      });
      await loadUsers();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Unable to update user status.',
      });
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingUser) return;
    setSavingDelete(true);
    setFeedback({ type: '', text: '' });
    try {
      await adminApi.deleteUser(deletingUser._id);
      setDeletingUser(null);
      setFeedback({ type: 'success', text: 'User deleted permanently.' });
      await loadUsers();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Unable to delete user.',
      });
    } finally {
      setSavingDelete(false);
    }
  };

  return (
    <div className="container page-shell">
      <div className="page-header">
        <div>
          <h1 className="page-title">User Management</h1>
          <p className="page-subtitle">
            Create accounts, assign RBAC roles, and moderate active or suspended users
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setCreateOpen(true)}
        >
          <Plus size={17} />
          <span>Add User</span>
        </button>
      </div>

      {feedback.text && (
        <div className={`alert alert-${feedback.type}`}>
          {feedback.type === 'success' ? (
            <CheckCircle2 size={18} />
          ) : (
            <AlertCircle size={18} />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="card">
        <div className="table-toolbar">
          <div className="input-with-icon" style={{ minWidth: 260, flex: '1 1 260px' }}>
            <Search size={16} className="input-icon" />
            <input
              type="text"
              className="form-input"
              placeholder="Search by name or email..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>

          <div className="toolbar-filters">
            <select
              className="form-select"
              style={{ width: 'auto' }}
              value={filters.role}
              onChange={(e) => handleFilterChange('role', e.target.value)}
              aria-label="Filter by role"
            >
              <option value="all">All roles</option>
              <option value="student">Student</option>
              <option value="instructor">Instructor</option>
              <option value="admin">Admin</option>
            </select>

            <select
              className="form-select"
              style={{ width: 'auto' }}
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              aria-label="Filter by status"
            >
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
            </select>

            <select
              className="form-select"
              style={{ width: 'auto' }}
              value={filters.sort}
              onChange={(e) => handleFilterChange('sort', e.target.value)}
              aria-label="Sort users"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="name_asc">Name (A-Z)</option>
              <option value="last_login">Recent login</option>
            </select>
          </div>
        </div>

        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Last Login</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: 36 }}>
                    <Loader2 size={22} className="spin" />
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    style={{
                      textAlign: 'center',
                      padding: 36,
                      color: 'var(--text-muted)',
                    }}
                  >
                    No users matched your search or filter criteria.
                  </td>
                </tr>
              ) : (
                users.map((item) => {
                  const isSelf = item._id === currentUser?._id;
                  return (
                    <tr key={item._id}>
                      <td>
                        <div className="user-cell">
                          <span className="avatar-circle">{getInitials(item.name)}</span>
                          <div>
                            <div className="user-name">
                              {item.name}{' '}
                              {isSelf && (
                                <span
                                  style={{
                                    fontSize: '0.74rem',
                                    color: 'var(--primary)',
                                    fontWeight: 600,
                                  }}
                                >
                                  (You)
                                </span>
                              )}
                            </div>
                            <div className="user-email">{item.email}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <RoleBadge role={item.role} />
                      </td>
                      <td>
                        <StatusBadge status={item.status} />
                      </td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '0.84rem' }}>
                        {formatDate(item.createdAt)}
                      </td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '0.84rem' }}>
                        {formatDate(item.lastLoginAt)}
                      </td>
                      <td>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'flex-end',
                            gap: 6,
                          }}
                        >
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => openEditModal(item)}
                            title="Edit user"
                          >
                            <Edit3 size={14} />
                            <span>Edit</span>
                          </button>

                          {!isSelf && (
                            <>
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() => handleToggleStatus(item)}
                                title={
                                  item.status === 'active'
                                    ? 'Suspend account'
                                    : 'Activate account'
                                }
                              >
                                <Ban size={14} />
                                <span>
                                  {item.status === 'active' ? 'Suspend' : 'Activate'}
                                </span>
                              </button>

                              <button
                                type="button"
                                className="btn btn-ghost btn-icon"
                                style={{ color: 'var(--danger)' }}
                                onClick={() => setDeletingUser(item)}
                                title="Delete user"
                              >
                                <Trash2 size={16} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="table-footer">
          <span>
            Showing {users.length} of {pagination.total} users
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={pagination.page <= 1}
              onClick={() =>
                setPagination((prev) => ({ ...prev, page: Math.max(prev.page - 1, 1) }))
              }
            >
              <ChevronLeft size={15} />
              <span>Prev</span>
            </button>
            <span>
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() =>
                setPagination((prev) => ({
                  ...prev,
                  page: Math.min(prev.page + 1, prev.totalPages),
                }))
              }
            >
              <span>Next</span>
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* Create User Modal */}
      <Modal
        isOpen={createOpen}
        title="Create New User"
        onClose={() => setCreateOpen(false)}
      >
        <form onSubmit={handleCreateSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="create-name">
              Full name
            </label>
            <input
              id="create-name"
              className="form-input"
              value={createForm.name}
              onChange={(e) =>
                setCreateForm((prev) => ({ ...prev, name: e.target.value }))
              }
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="create-email">
              Email address
            </label>
            <input
              id="create-email"
              type="email"
              className="form-input"
              value={createForm.email}
              onChange={(e) =>
                setCreateForm((prev) => ({ ...prev, email: e.target.value }))
              }
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="create-password">
              Temporary password
            </label>
            <input
              id="create-password"
              type="password"
              className="form-input"
              minLength={6}
              value={createForm.password}
              onChange={(e) =>
                setCreateForm((prev) => ({ ...prev, password: e.target.value }))
              }
              required
            />
          </div>

          <div className="two-col-grid" style={{ gap: 12 }}>
            <div className="form-group">
              <label className="form-label" htmlFor="create-role">
                Role
              </label>
              <select
                id="create-role"
                className="form-select"
                value={createForm.role}
                onChange={(e) =>
                  setCreateForm((prev) => ({ ...prev, role: e.target.value }))
                }
              >
                <option value="student">Student</option>
                <option value="instructor">Instructor</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="create-status">
                Status
              </label>
              <select
                id="create-status"
                className="form-select"
                value={createForm.status}
                onChange={(e) =>
                  setCreateForm((prev) => ({ ...prev, status: e.target.value }))
                }
              >
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setCreateOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={savingCreate}>
              {savingCreate ? 'Creating...' : 'Create User'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit User Modal */}
      <Modal
        isOpen={Boolean(editingUser)}
        title={`Edit User — ${editingUser?.name || ''}`}
        onClose={() => setEditingUser(null)}
      >
        <form onSubmit={handleEditSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="edit-name">
              Full name
            </label>
            <input
              id="edit-name"
              className="form-input"
              value={editForm.name}
              onChange={(e) =>
                setEditForm((prev) => ({ ...prev, name: e.target.value }))
              }
              required
            />
          </div>

          <div className="two-col-grid" style={{ gap: 12 }}>
            <div className="form-group">
              <label className="form-label" htmlFor="edit-role">
                Role permission
              </label>
              <select
                id="edit-role"
                className="form-select"
                value={editForm.role}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, role: e.target.value }))
                }
                disabled={editingUser?._id === currentUser?._id}
              >
                <option value="student">Student</option>
                <option value="instructor">Instructor</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="edit-status">
                Account status
              </label>
              <select
                id="edit-status"
                className="form-select"
                value={editForm.status}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, status: e.target.value }))
                }
                disabled={editingUser?._id === currentUser?._id}
              >
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="edit-bio">
              Bio
            </label>
            <textarea
              id="edit-bio"
              rows={3}
              className="form-textarea"
              value={editForm.bio}
              onChange={(e) =>
                setEditForm((prev) => ({ ...prev, bio: e.target.value }))
              }
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setEditingUser(null)}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={savingEdit}>
              {savingEdit ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deletingUser)}
        title="Delete User Account"
        onClose={() => setDeletingUser(null)}
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setDeletingUser(null)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={handleDeleteConfirm}
              disabled={savingDelete}
            >
              {savingDelete ? 'Deleting...' : 'Delete Permanently'}
            </button>
          </>
        }
      >
        <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
          Are you sure you want to permanently remove{' '}
          <strong>{deletingUser?.name}</strong> ({deletingUser?.email})? This action
          cannot be undone.
        </p>
      </Modal>
    </div>
  );
};

export default AdminUsersPage;
