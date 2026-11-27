import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  RefreshCw,
  ShieldCheck,
  UserCheck,
  UserPlus,
  Users,
  UserX,
} from 'lucide-react';
import { adminApi } from '../../api/adminApi';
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

const AdminDashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      const res = await adminApi.getStats();
      setStats(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load admin overview stats.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  if (loading) {
    return (
      <div className="center-spinner">
        <Loader2 size={28} className="spin" />
        <span>Loading admin overview...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container page-shell">
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
        <button type="button" className="btn btn-secondary" onClick={fetchStats}>
          Retry
        </button>
      </div>
    );
  }

  const {
    summary,
    signupTrend = [],
    recentUsers = [],
    rolePermissions = {},
    moduleCollections = {},
  } = stats;

  const totalUsers = summary.totalUsers || 0;
  const maxTrendCount = Math.max(...signupTrend.map((d) => d.count), 1);

  const roleStats = [
    {
      label: 'Students',
      key: 'student',
      count: summary.roleBreakdown?.student || 0,
      color: '#4f46e5',
    },
    {
      label: 'Instructors',
      key: 'instructor',
      count: summary.roleBreakdown?.instructor || 0,
      color: '#0284c7',
    },
    {
      label: 'Administrators',
      key: 'admin',
      count: summary.roleBreakdown?.admin || 0,
      color: '#059669',
    },
  ];

  return (
    <div className="container page-shell">
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Overview</h1>
          <p className="page-subtitle">
            Platform-wide user analytics, role permissions, and account health
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" className="btn btn-secondary" onClick={fetchStats}>
            <RefreshCw size={16} />
            <span>Refresh</span>
          </button>
          <Link to="/admin/users" className="btn btn-primary">
            <Users size={16} />
            <span>Manage Users</span>
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Total Users</span>
            <span
              className="stat-icon"
              style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}
            >
              <Users size={19} />
            </span>
          </div>
          <div className="stat-value">{totalUsers}</div>
          <div className="stat-meta">
            +{summary.newUsersLast30Days} joined in last 30 days
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Active Accounts</span>
            <span
              className="stat-icon"
              style={{ background: 'var(--success-soft)', color: 'var(--success)' }}
            >
              <UserCheck size={19} />
            </span>
          </div>
          <div className="stat-value">{summary.activeUsers}</div>
          <div className="stat-meta">
            {totalUsers > 0
              ? `${Math.round((summary.activeUsers / totalUsers) * 100)}% of total users`
              : 'No users yet'}
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span className="stat-label">New Signups (7d)</span>
            <span
              className="stat-icon"
              style={{ background: 'var(--info-soft)', color: 'var(--info)' }}
            >
              <UserPlus size={19} />
            </span>
          </div>
          <div className="stat-value">{summary.newUsersLast7Days}</div>
          <div className="stat-meta">
            {summary.roleBreakdown?.instructor || 0} instructors total
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Suspended Users</span>
            <span
              className="stat-icon"
              style={{ background: 'var(--danger-soft)', color: 'var(--danger)' }}
            >
              <UserX size={19} />
            </span>
          </div>
          <div className="stat-value">{summary.suspendedUsers}</div>
          <div className="stat-meta">Blocked from API & portal access</div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="dashboard-grid">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">7-Day Registration Trend</h2>
              <p className="card-subtitle">Daily user signups across all roles</p>
            </div>
            <Activity size={18} color="var(--primary)" />
          </div>
          <div className="card-body">
            <div className="trend-chart">
              {signupTrend.map((day) => {
                const heightPct = Math.max(Math.round((day.count / maxTrendCount) * 100), 8);
                return (
                  <div key={day.date} className="trend-col">
                    <span className="trend-count">{day.count}</span>
                    <div className="trend-bar-wrap" title={`${day.label}: ${day.count}`}>
                      <div className="trend-bar" style={{ height: `${heightPct}%` }} />
                    </div>
                    <span className="trend-label">{day.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Role Distribution</h2>
              <p className="card-subtitle">Breakdown by RBAC role assignment</p>
            </div>
            <ShieldCheck size={18} color="var(--primary)" />
          </div>
          <div className="card-body">
            {roleStats.map((item) => {
              const pct = totalUsers > 0 ? Math.round((item.count / totalUsers) * 100) : 0;
              return (
                <div key={item.key} className="dist-row">
                  <div className="dist-header">
                    <span>{item.label}</span>
                    <span>
                      {item.count} ({pct}%)
                    </span>
                  </div>
                  <div className="dist-track">
                    <div
                      className="dist-fill"
                      style={{ width: `${pct}%`, background: item.color }}
                    />
                  </div>
                </div>
              );
            })}

            <div
              style={{
                marginTop: 22,
                paddingTop: 16,
                borderTop: '1px solid var(--border-color)',
              }}
            >
              <div
                style={{
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  marginBottom: 10,
                  color: 'var(--text-secondary)',
                }}
              >
                Connected Platform Collections (Team Integration)
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                <span className="badge badge-active">
                  <CheckCircle2 size={13} /> users: {totalUsers}
                </span>
                <span className="badge badge-student">
                  courses:{' '}
                  {moduleCollections.courses === null
                    ? 'Pending Member 2'
                    : moduleCollections.courses}
                </span>
                <span className="badge badge-student">
                  enrollments:{' '}
                  {moduleCollections.enrollments === null
                    ? 'Pending Member 3'
                    : moduleCollections.enrollments}
                </span>
                <span className="badge badge-student">
                  quizzes:{' '}
                  {moduleCollections.quizzes === null
                    ? 'Pending Member 4'
                    : moduleCollections.quizzes}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Users + Role Permission Matrix */}
      <div className="dashboard-grid">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Recent Registrations</h2>
              <p className="card-subtitle">Latest users added to the platform</p>
            </div>
            <Link to="/admin/users" className="btn btn-ghost btn-sm">
              View all
            </Link>
          </div>
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Joined</th>
                </tr>
              </thead>
              <tbody>
                {recentUsers.length === 0 ? (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                      No users registered yet.
                    </td>
                  </tr>
                ) : (
                  recentUsers.map((item) => (
                    <tr key={item._id}>
                      <td>
                        <div className="user-cell">
                          <span className="avatar-circle">{getInitials(item.name)}</span>
                          <div>
                            <div className="user-name">{item.name}</div>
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
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">RBAC Permission Matrix</h2>
              <p className="card-subtitle">Enforced by server role middleware</p>
            </div>
          </div>
          <div className="card-body">
            {Object.entries(rolePermissions).map(([roleName, perms]) => (
              <div
                key={roleName}
                style={{
                  marginBottom: 16,
                  paddingBottom: 14,
                  borderBottom: '1px solid var(--border-color)',
                }}
              >
                <div style={{ marginBottom: 8 }}>
                  <RoleBadge role={roleName} />
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {perms.map((perm) => (
                    <span
                      key={perm}
                      style={{
                        fontSize: '0.74rem',
                        padding: '3px 8px',
                        borderRadius: 6,
                        background: 'var(--bg-subtle)',
                        color: 'var(--text-secondary)',
                        fontFamily: 'monospace',
                      }}
                    >
                      {perm}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
