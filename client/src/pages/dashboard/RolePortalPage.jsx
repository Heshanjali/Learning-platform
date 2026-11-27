import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  Presentation,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { RoleBadge, StatusBadge } from '../../components/common/StatusBadge';

const RolePortalPage = () => {
  const { user, permissions, isAdmin } = useAuth();

  return (
    <div className="container page-shell">
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome, {user?.name}</h1>
          <p className="page-subtitle">
            Authenticated session active — role-based permissions enforced
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <RoleBadge role={user?.role} />
          <StatusBadge status={user?.status} />
          <Link to="/profile" className="btn btn-secondary btn-sm">
            <User size={15} />
            <span>Account Settings</span>
          </Link>
          {isAdmin && (
            <Link to="/admin" className="btn btn-primary btn-sm">
              <ShieldCheck size={15} />
              <span>Admin Dashboard</span>
            </Link>
          )}
        </div>
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <div className="card-header">
          <div>
            <h2 className="card-title">Your Role Permissions ({user?.role})</h2>
            <p className="card-subtitle">
              Active capabilities granted to your current session token
            </p>
          </div>
        </div>
        <div className="card-body">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {permissions.map((perm) => (
              <span key={perm} className="badge badge-admin">
                {perm}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="module-grid">
        <div className="module-card active-module">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 12,
            }}
          >
            <ShieldCheck size={22} color="var(--primary)" />
            <span className="badge badge-active">Member 1 • Live</span>
          </div>
          <h3 style={{ margin: '0 0 6px', fontSize: '1rem' }}>
            Auth, Users & Admin Dashboard
          </h3>
          <p style={{ margin: '0 0 14px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            JWT auth, RBAC middleware, profile security, user management & overview stats.
          </p>
          {isAdmin ? (
            <Link to="/admin" className="btn btn-primary btn-sm">
              <span>Open Admin Dashboard</span>
              <ArrowRight size={14} />
            </Link>
          ) : (
            <Link to="/profile" className="btn btn-secondary btn-sm">
              <span>Manage Profile</span>
              <ArrowRight size={14} />
            </Link>
          )}
        </div>

        <div className="module-card">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 12,
            }}
          >
            <Presentation size={22} color="var(--text-muted)" />
            <span className="badge badge-student">Member 2 • Slot Ready</span>
          </div>
          <h3 style={{ margin: '0 0 6px', fontSize: '1rem' }}>Instructor Course Studio</h3>
          <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Course CRUD, module/lesson ordering, and media uploads mount at{' '}
            <code>/api/instructor/courses</code>.
          </p>
        </div>

        <div className="module-card">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 12,
            }}
          >
            <BookOpen size={22} color="var(--text-muted)" />
            <span className="badge badge-student">Member 3 • Slot Ready</span>
          </div>
          <h3 style={{ margin: '0 0 6px', fontSize: '1rem' }}>
            Student Catalog & Course Player
          </h3>
          <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Course discovery, enrollment, video player, and progress tracking mount at{' '}
            <code>/api/courses</code>.
          </p>
        </div>

        <div className="module-card">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 12,
            }}
          >
            <ClipboardCheck size={22} color="var(--text-muted)" />
            <span className="badge badge-student">Member 4 • Slot Ready</span>
          </div>
          <h3 style={{ margin: '0 0 6px', fontSize: '1rem' }}>
            Assessments, DB & QA
          </h3>
          <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Quiz creation, auto-grading engine, and integration QA mount at{' '}
            <code>/api/quizzes</code>.
          </p>
        </div>
      </div>
    </div>
  );
};

export default RolePortalPage;
