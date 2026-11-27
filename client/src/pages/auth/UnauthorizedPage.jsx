import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';

const UnauthorizedPage = () => {
  return (
    <div className="auth-wrapper">
      <div className="card auth-card" style={{ textAlign: 'center' }}>
        <div className="card-body">
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 16,
              background: 'var(--danger-soft)',
              color: 'var(--danger)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 14,
            }}
          >
            <ShieldAlert size={28} />
          </div>
          <h1 style={{ margin: '0 0 8px', fontSize: '1.4rem' }}>Access Restricted</h1>
          <p style={{ margin: '0 0 20px', color: 'var(--text-muted)', fontSize: '0.94rem' }}>
            Your current role does not have permission to view this page.
          </p>
          <Link to="/portal" className="btn btn-primary">
            Return to workspace
          </Link>
        </div>
      </div>
    </div>
  );
};

export default UnauthorizedPage;
