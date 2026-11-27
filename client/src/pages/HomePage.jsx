import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  KeyRound,
  Lock,
  Presentation,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const HERO_SLIDES = [
  {
    kicker: 'Online education',
    lightTitle: 'Start learning',
    boldTitle: 'at home',
    description:
      'Join as a student or instructor in seconds with role-based workspaces and secure cloud authentication.',
  },
  {
    kicker: 'Instructor ready',
    lightTitle: 'Build courses',
    boldTitle: 'with ease',
    description:
      'Role permissions protect your teaching studio and keep every learner cohort organized.',
  },
  {
    kicker: 'Admin governance',
    lightTitle: 'Manage users',
    boldTitle: 'in real time',
    description:
      'Track registrations, role distributions, and account status from one clear admin dashboard.',
  },
  {
    kicker: 'Security first',
    lightTitle: 'Trusted access',
    boldTitle: 'everywhere',
    description:
      'Stateless JWT tokens, HTTP-only cookies, and instant suspension checks keep accounts safe.',
  },
];

const ROLE_PREVIEWS = {
  student: {
    title: 'Student Workspace',
    badge: 'Self-Signup',
    desc: 'Instant onboarding with secure session management, profile controls, and learning track access.',
    highlights: [
      'Register directly as a Student with bcrypt-protected credentials',
      'Update personal bio and rotate password anytime',
      'Pre-wired RBAC permissions for course catalog and quizzes',
    ],
    permissions: ['profile:manage', 'catalog:browse', 'course:enroll', 'quiz:attempt'],
  },
  instructor: {
    title: 'Instructor Studio Role',
    badge: 'Creator Role',
    desc: 'Dedicated permissions for educators preparing lessons, modules, and course assessments.',
    highlights: [
      'Choose Instructor role during signup with zero friction',
      'Route-level protection using authorize("instructor") middleware',
      'Cleanly separated slot for Member 2 course studio features',
    ],
    permissions: ['profile:manage', 'course:create', 'course:edit_own', 'quiz:create'],
  },
  admin: {
    title: 'Admin Overview & Controls',
    badge: 'Admin Only',
    desc: 'Complete visibility into user growth, role assignments, and account moderation.',
    highlights: [
      'Live KPI cards, 7-day registration bars & role breakdown',
      'Create, search, filter, promote, suspend, or remove users',
      'Self-lockout protection prevents accidental admin removal',
    ],
    permissions: ['admin:dashboard', 'users:read', 'users:update', 'roles:assign'],
  },
};

const StudyDeskIllustration = () => (
  <svg
    viewBox="0 0 560 430"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="hero-illustration-svg"
    aria-label="Illustration of a laptop with a lightbulb resting on stacked books beside a mug and plant"
  >
    {/* Ground shadow */}
    <ellipse cx="290" cy="378" rx="220" ry="16" fill="#CBD5E1" fillOpacity="0.45" />

    {/* Floating line-art clouds */}
    <path
      d="M52 135C52 121 63 110 77 110C80 94 94 82 111 82C130 82 146 97 146 116C157 117 166 126 166 137C166 148 157 157 145 157H68C59 157 52 147 52 135Z"
      stroke="#475569"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="#FFFFFF"
      fillOpacity="0.7"
    />
    <path
      d="M412 190C412 180 420 172 430 172C433 160 443 151 456 151C471 151 483 163 483 178C492 179 499 186 499 195C499 204 491 212 482 212H425C418 212 412 202 412 190Z"
      stroke="#475569"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="#FFFFFF"
      fillOpacity="0.65"
    />
    <path
      d="M448 118H532C539 118 544 113 544 106C544 99 538 94 531 94C529 82 518 74 506 74C493 74 482 84 481 97C472 98 466 104 466 112"
      fill="#FFFFFF"
    />
    <line x1="416" y1="114" x2="438" y2="114" stroke="#475569" strokeWidth="2.2" strokeLinecap="round" />

    {/* Upright green book on left */}
    <g transform="rotate(-11 124 285)">
      <rect
        x="96"
        y="196"
        width="44"
        height="174"
        rx="4"
        fill="#74C947"
        stroke="#475569"
        strokeWidth="2.5"
      />
      <rect x="97" y="216" width="42" height="16" fill="#FFFFFF" />
      <rect x="97" y="330" width="42" height="14" fill="#FFFFFF" />
    </g>

    {/* Bottom blue horizontal book */}
    <rect
      x="184"
      y="302"
      width="248"
      height="68"
      rx="10"
      fill="#7FA9E8"
      stroke="#475569"
      strokeWidth="2.5"
    />
    <path
      d="M210 310H428C422 325 422 346 428 362H210C196 362 190 351 190 336C190 321 196 310 210 310Z"
      fill="#F8FAFC"
      stroke="#475569"
      strokeWidth="2"
    />
    <line x1="212" y1="326" x2="410" y2="326" stroke="#CBD5E1" strokeWidth="2" />
    <line x1="212" y1="344" x2="410" y2="344" stroke="#CBD5E1" strokeWidth="2" />
    {/* Green bookmark */}
    <path
      d="M362 326H384V368L373 360L362 368V326Z"
      fill="#74C947"
      stroke="#475569"
      strokeWidth="2"
      strokeLinejoin="round"
    />

    {/* Top yellow horizontal book */}
    <rect
      x="160"
      y="232"
      width="254"
      height="70"
      rx="12"
      fill="#FCD34D"
      stroke="#475569"
      strokeWidth="2.5"
    />
    <path
      d="M192 242H408C401 257 401 277 408 292H192C177 292 170 281 170 267C170 253 177 242 192 242Z"
      fill="#FFFFFF"
      stroke="#475569"
      strokeWidth="2"
    />
    <line x1="196" y1="258" x2="394" y2="258" stroke="#E2E8F0" strokeWidth="2" />
    <line x1="196" y1="275" x2="394" y2="275" stroke="#E2E8F0" strokeWidth="2" />
    {/* Pink bookmark */}
    <path
      d="M336 256H358V300L347 291L336 300V256Z"
      fill="#F472B6"
      stroke="#475569"
      strokeWidth="2"
      strokeLinejoin="round"
    />

    {/* Laptop */}
    <rect
      x="188"
      y="94"
      width="206"
      height="130"
      rx="10"
      fill="#E2E8F0"
      stroke="#475569"
      strokeWidth="2.5"
    />
    <rect
      x="198"
      y="106"
      width="186"
      height="108"
      rx="5"
      fill="#FFFFFF"
      stroke="#475569"
      strokeWidth="2"
    />
    {/* Window dots */}
    <circle cx="364" cy="115" r="2.6" fill="#F87171" />
    <circle cx="372" cy="115" r="2.6" fill="#FBBF24" />
    <circle cx="380" cy="115" r="2.6" fill="#34D399" />

    {/* Laptop base */}
    <path
      d="M168 224H414L406 232H176L168 224Z"
      fill="#CBD5E1"
      stroke="#475569"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    <rect x="274" y="224" width="34" height="4" rx="2" fill="#94A3B8" />

    {/* Lightbulb inside screen */}
    <path
      d="M291 128C276 128 265 139 265 154C265 164 271 172 278 178C280 180 281 184 281 188H301C301 184 302 180 304 178C311 172 317 164 317 154C317 139 306 128 291 128Z"
      fill="#FDE047"
      stroke="#475569"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    <rect
      x="282"
      y="188"
      width="18"
      height="10"
      rx="3"
      fill="#CBD5E1"
      stroke="#475569"
      strokeWidth="2.2"
    />
    <line x1="286" y1="202" x2="296" y2="202" stroke="#475569" strokeWidth="2.4" strokeLinecap="round" />
    {/* Light rays */}
    <line x1="252" y1="138" x2="240" y2="132" stroke="#475569" strokeWidth="2.2" strokeLinecap="round" />
    <line x1="250" y1="156" x2="235" y2="156" stroke="#475569" strokeWidth="2.2" strokeLinecap="round" />
    <line x1="253" y1="173" x2="241" y2="180" stroke="#475569" strokeWidth="2.2" strokeLinecap="round" />
    <line x1="330" y1="138" x2="342" y2="132" stroke="#475569" strokeWidth="2.2" strokeLinecap="round" />
    <line x1="332" y1="156" x2="347" y2="156" stroke="#475569" strokeWidth="2.2" strokeLinecap="round" />
    <line x1="329" y1="173" x2="341" y2="180" stroke="#475569" strokeWidth="2.2" strokeLinecap="round" />

    {/* Pink mug */}
    <path
      d="M214 328C225 328 232 335 232 345C232 355 225 362 214 362"
      stroke="#F472B6"
      strokeWidth="6"
      strokeLinecap="round"
    />
    <path
      d="M214 328C225 328 232 335 232 345C232 355 225 362 214 362"
      stroke="#475569"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    <rect
      x="166"
      y="318"
      width="48"
      height="56"
      rx="6"
      fill="#F472B6"
      stroke="#475569"
      strokeWidth="2.5"
    />
    <rect x="172" y="324" width="10" height="44" rx="4" fill="#F9A8D4" fillOpacity="0.55" />

    {/* Potted plant on right */}
    <path d="M478 318V260" stroke="#475569" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M478 308C465 292 454 275 446 254" stroke="#475569" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M478 306C492 292 504 276 512 256" stroke="#475569" strokeWidth="2.2" strokeLinecap="round" />
    <path
      d="M478 264C466 250 468 232 478 222C488 232 490 250 478 264Z"
      fill="#74C947"
      stroke="#475569"
      strokeWidth="2.2"
    />
    <path
      d="M448 274C432 266 426 248 432 234C446 238 456 256 448 274Z"
      fill="#84CC16"
      stroke="#475569"
      strokeWidth="2.2"
    />
    <path
      d="M506 276C522 268 528 250 522 236C508 240 498 258 506 276Z"
      fill="#74C947"
      stroke="#475569"
      strokeWidth="2.2"
    />
    <path
      d="M454 318H502L494 374H462L454 318Z"
      fill="#FBBF24"
      stroke="#475569"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <rect
      x="448"
      y="310"
      width="60"
      height="12"
      rx="4"
      fill="#FCD34D"
      stroke="#475569"
      strokeWidth="2.4"
    />
  </svg>
);

const HomePage = () => {
  const { isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [slideIndex, setSlideIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeRole, setActiveRole] = useState('admin');

  const slide = HERO_SLIDES[slideIndex];
  const preview = ROLE_PREVIEWS[activeRole];

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim().toLowerCase();

    if (q.includes('admin') || q.includes('stat') || q.includes('user')) {
      navigate(isAdmin ? '/admin' : '/login');
      return;
    }
    if (q.includes('profile') || q.includes('password')) {
      navigate(isAuthenticated ? '/profile' : '/login');
      return;
    }
    if (q.includes('login') || q.includes('sign in')) {
      navigate('/login');
      return;
    }

    navigate(isAuthenticated ? '/portal' : '/signup');
  };

  return (
    <div className="home-page">
      {/* Light Illustrated Hero matching reference */}
      <section className="hero-showcase">
        <div className="hero-sky-wave" aria-hidden="true" />

        <div className="container hero-grid">
          <div>
            <span className="hero-kicker">{slide.kicker}</span>

            <h1 className="hero-display-title">
              {slide.lightTitle}
              <strong>{slide.boldTitle}</strong>
            </h1>

            <p className="hero-subcopy">{slide.description}</p>

            <form className="hero-search-pill" onSubmit={handleHeroSearch}>
              <input
                type="text"
                className="hero-search-input"
                placeholder="What are you looking for?"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="What are you looking for?"
              />
              <button
                type="submit"
                className="hero-search-btn"
                aria-label="Go"
                title="Explore"
              >
                <ChevronRight size={20} strokeWidth={2.7} />
              </button>
            </form>

            <div className="hero-quick-chips">
              <Link to={isAuthenticated ? '/portal' : '/signup'} className="hero-chip">
                {isAuthenticated ? 'Open Workspace' : 'Join as Student'}
              </Link>
              <Link to={isAuthenticated ? '/profile' : '/signup'} className="hero-chip">
                {isAuthenticated ? 'Account Settings' : 'Teach as Instructor'}
              </Link>
              <Link to={isAdmin ? '/admin' : '/login'} className="hero-chip">
                {isAdmin ? 'Admin Dashboard' : 'Admin Login'}
              </Link>
            </div>

            <div className="hero-dots" role="tablist" aria-label="Hero highlights">
              {HERO_SLIDES.map((item, idx) => (
                <button
                  key={item.kicker}
                  type="button"
                  aria-label={`Slide ${idx + 1}: ${item.lightTitle} ${item.boldTitle}`}
                  className={`hero-dot ${slideIndex === idx ? 'active' : ''}`}
                  onClick={() => setSlideIndex(idx)}
                />
              ))}
            </div>
          </div>

          <div className="hero-illustration-wrap">
            <StudyDeskIllustration />
          </div>
        </div>
      </section>

      {/* Core Capabilities Section */}
      <section id="features" className="container home-section">
        <div className="section-head">
          <span className="section-kicker">Member 1 • Core Foundation</span>
          <h2 className="section-title">Built for secure learning & management</h2>
          <p className="section-desc">
            Every flow from signup to executive user oversight is wired to MongoDB Atlas and
            protected by role-based access control.
          </p>
        </div>

        <div className="feature-cards-grid">
          <div className="feature-card">
            <div
              className="feature-icon-box"
              style={{ background: '#e0f2fe', color: '#0284c7' }}
            >
              <KeyRound size={22} />
            </div>
            <h3 style={{ margin: '0 0 8px', fontSize: '1.08rem' }}>
              Login & Role Signup
            </h3>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.91rem' }}>
              Self-registration for students and instructors with bcrypt password hashing,
              JWT tokens, and HTTP-only cookies.
            </p>
          </div>

          <div className="feature-card">
            <div
              className="feature-icon-box"
              style={{ background: '#dcfce7', color: '#16a34a' }}
            >
              <ShieldCheck size={22} />
            </div>
            <h3 style={{ margin: '0 0 8px', fontSize: '1.08rem' }}>
              RBAC Role Permissions
            </h3>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.91rem' }}>
              Reusable <code>protect</code> and <code>authorize(...roles)</code> guards
              enforcing permissions across student, instructor, and admin routes.
            </p>
          </div>

          <div className="feature-card">
            <div
              className="feature-icon-box"
              style={{ background: '#fef3c7', color: '#d97706' }}
            >
              <BarChart3 size={22} />
            </div>
            <h3 style={{ margin: '0 0 8px', fontSize: '1.08rem' }}>
              Admin Stats & User CRUD
            </h3>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.91rem' }}>
              Real-time 7-day signup trends, role breakdown charts, account suspension, and
              paginated user search.
            </p>
          </div>
        </div>
      </section>

      {/* Interactive Role Explorer */}
      <section id="roles" className="home-section home-section-tint">
        <div className="container">
          <div className="section-head">
            <span className="section-kicker">Role-Based Experience</span>
            <h2 className="section-title">One platform, tailored permissions</h2>
            <p className="section-desc">
              Select a role below to inspect what each account unlocks across the API and
              dashboard.
            </p>
          </div>

          <div className="role-showcase-card">
            <div className="role-pill-tabs">
              {(['student', 'instructor', 'admin']).map((roleKey) => (
                <button
                  key={roleKey}
                  type="button"
                  className={`role-pill-tab ${activeRole === roleKey ? 'active' : ''}`}
                  onClick={() => setActiveRole(roleKey)}
                >
                  <div>
                    <div style={{ fontWeight: 700, textTransform: 'capitalize' }}>
                      {roleKey}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {ROLE_PREVIEWS[roleKey].badge}
                    </div>
                  </div>
                  <ChevronRight size={18} />
                </button>
              ))}
            </div>

            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  marginBottom: 8,
                }}
              >
                <h3 style={{ margin: 0, fontSize: '1.25rem' }}>{preview.title}</h3>
                <span className={`badge badge-${activeRole}`}>{activeRole}</span>
              </div>
              <p style={{ margin: '0 0 16px', color: 'var(--text-secondary)' }}>
                {preview.desc}
              </p>

              <div style={{ display: 'grid', gap: 10, marginBottom: 18 }}>
                {preview.highlights.map((item) => (
                  <div
                    key={item}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 8,
                      fontSize: '0.9rem',
                    }}
                  >
                    <CheckCircle2
                      size={17}
                      color="#16a34a"
                      style={{ flexShrink: 0, marginTop: 2 }}
                    />
                    <span>{item}</span>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {preview.permissions.map((perm) => (
                  <span
                    key={perm}
                    style={{
                      fontFamily: 'monospace',
                      fontSize: '0.76rem',
                      padding: '4px 10px',
                      borderRadius: 6,
                      background: '#f1f5f9',
                      color: '#334155',
                    }}
                  >
                    {perm}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Modular Team Slots */}
      <section id="modules" className="container home-section">
        <div className="section-head">
          <span className="section-kicker">Team Architecture</span>
          <h2 className="section-title">Organized for 4-member delivery</h2>
          <p className="section-desc">
            Member 1 provides auth, users, and admin analytics while keeping clean extension
            slots for Members 2, 3, and 4.
          </p>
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
              <Lock size={22} color="#16a34a" />
              <span className="badge badge-active">Member 1 • Live</span>
            </div>
            <h3 style={{ margin: '0 0 6px', fontSize: '1.02rem' }}>
              Auth, Users & Admin
            </h3>
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              Login/signup flows, role permissions, user management, and admin overview
              stats.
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
              <Presentation size={22} color="var(--text-muted)" />
              <span className="badge badge-student">Member 2 • Slot</span>
            </div>
            <h3 style={{ margin: '0 0 6px', fontSize: '1.02rem' }}>
              Instructor Course Studio
            </h3>
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-muted)' }}>
              Course CRUD, module/lesson ordering, and media/file upload handling.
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
              <span className="badge badge-student">Member 3 • Slot</span>
            </div>
            <h3 style={{ margin: '0 0 6px', fontSize: '1.02rem' }}>
              Student Catalog & Player
            </h3>
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-muted)' }}>
              Course discovery/search, enrollment logic, video/lesson player, and progress
              tracking.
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
              <span className="badge badge-student">Member 4 • Slot</span>
            </div>
            <h3 style={{ margin: '0 0 6px', fontSize: '1.02rem' }}>
              Assessments, DB & QA
            </h3>
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-muted)' }}>
              Quiz creation/grading engine, core schema integration, testing, and
              deployment.
            </p>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="container" style={{ paddingBottom: 44 }}>
        <div className="cta-banner">
          <div>
            <h2 style={{ margin: '0 0 6px', fontSize: '1.5rem', fontWeight: 800 }}>
              {isAuthenticated
                ? 'Your workspace is ready'
                : 'Ready to start learning at home?'}
            </h2>
            <p style={{ margin: 0, color: '#334155', fontSize: '0.96rem' }}>
              {isAuthenticated
                ? 'Manage your account settings or inspect live platform stats.'
                : 'Sign up as a student or instructor, or log in to explore the admin dashboard.'}
            </p>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {isAuthenticated ? (
              <Link to={isAdmin ? '/admin' : '/portal'} className="btn btn-pill-green">
                <span>{isAdmin ? 'Open Admin Dashboard' : 'Open Workspace'}</span>
                <ArrowRight size={16} />
              </Link>
            ) : (
              <>
                <Link to="/signup" className="btn btn-pill-green">
                  <span>Sign up free</span>
                  <ArrowRight size={16} />
                </Link>
                <Link to="/login" className="btn btn-secondary">
                  <span>Sign in</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      <footer className="container site-footer">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <Users size={15} /> LearnSphere • MERN Learning Platform (Member 1)
        </span>
        <span>MongoDB Atlas • Express • React • Node.js</span>
      </footer>
    </div>
  );
};

export default HomePage;
