import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  BookOpen,
  GraduationCap,
  Lock,
  Mail,
  Presentation,
  User,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const SignupPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'student',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role,
      });
      navigate('/portal', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to create account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card card" style={{ maxWidth: 480 }}>
        <div className="card-body">
          <div className="auth-header">
            <span className="brand-icon" style={{ width: 44, height: 44 }}>
              <GraduationCap size={24} />
            </span>
            <h1>Create your account</h1>
            <p>Choose your role and join the learning platform</p>
          </div>

          {error && (
            <div className="alert alert-error">
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">I am joining as</label>
              <div className="role-selector">
                <button
                  type="button"
                  className={`role-option ${form.role === 'student' ? 'selected' : ''}`}
                  onClick={() => setForm((prev) => ({ ...prev, role: 'student' }))}
                >
                  <div className="role-option-title">
                    <BookOpen size={16} color="var(--primary)" />
                    <span>Student</span>
                  </div>
                  <p className="role-option-desc">Browse courses, learn & take quizzes</p>
                </button>

                <button
                  type="button"
                  className={`role-option ${form.role === 'instructor' ? 'selected' : ''}`}
                  onClick={() => setForm((prev) => ({ ...prev, role: 'instructor' }))}
                >
                  <div className="role-option-title">
                    <Presentation size={16} color="var(--primary)" />
                    <span>Instructor</span>
                  </div>
                  <p className="role-option-desc">Create courses, modules & assessments</p>
                </button>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="signup-name">
                Full name
              </label>
              <div className="input-with-icon">
                <User size={16} className="input-icon" />
                <input
                  id="signup-name"
                  name="name"
                  type="text"
                  className="form-input"
                  placeholder="Alex Rivera"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="signup-email">
                Email address
              </label>
              <div className="input-with-icon">
                <Mail size={16} className="input-icon" />
                <input
                  id="signup-email"
                  name="email"
                  type="email"
                  className="form-input"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="two-col-grid" style={{ gap: 12 }}>
              <div className="form-group">
                <label className="form-label" htmlFor="signup-password">
                  Password
                </label>
                <div className="input-with-icon">
                  <Lock size={16} className="input-icon" />
                  <input
                    id="signup-password"
                    name="password"
                    type="password"
                    className="form-input"
                    placeholder="Min. 6 chars"
                    value={form.password}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="signup-confirm">
                  Confirm password
                </label>
                <div className="input-with-icon">
                  <Lock size={16} className="input-icon" />
                  <input
                    id="signup-confirm"
                    name="confirmPassword"
                    type="password"
                    className="form-input"
                    placeholder="Repeat password"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: 4 }}
              disabled={submitting}
            >
              {submitting ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          <p
            style={{
              textAlign: 'center',
              marginTop: 20,
              marginBottom: 0,
              fontSize: '0.9rem',
              color: 'var(--text-secondary)',
            }}
          >
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
