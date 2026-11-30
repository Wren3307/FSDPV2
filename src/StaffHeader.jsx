// FP-30: the one header every instructor page uses, so moving between pages never feels like
// leaving the staff area. Three places, always in the same order: Today's classes, Students, My profile.
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ADMIN_PATH, ROLE_LABEL, useAuth } from './auth.jsx';

// Students points at the eligibility page for now; FP-31 replaces it with the combined /students page.
const PAGES = [
  { href: '/attendance', label: 'Today’s classes' },
  { href: '/eligibility', label: 'Students' },
];

export default function StaffHeader({ title }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const current = useLocation().pathname.replace(/\/$/, '');

  // Instructors' third place is their profile. Admins have no profile page; theirs is the hidden admin page.
  const pages = user?.role === 'admin'
    ? (ADMIN_PATH ? [...PAGES, { href: ADMIN_PATH, label: 'Admin' }] : PAGES)
    : [...PAGES, { href: '/account', label: 'My profile' }];

  return (
    <header className="att-bar">
      <Link to="/" className="att-home" aria-label="Aikido Shinju-Kai home">
        <img src="/images/logo.png" alt="" width="40" height="40" />
      </Link>
      <h1>{title}</h1>
      <nav className="att-nav" aria-label="Staff pages">
        {pages.map((page) => (
          <Link key={page.href} to={page.href} aria-current={page.href === current ? 'page' : undefined}>
            {page.label}
          </Link>
        ))}
      </nav>
      <div className="att-user">
        <span>{user?.name} <small>({ROLE_LABEL[user?.role]}{user?.dojo ? `, ${user.dojo}` : ''})</small></span>
        <button type="button" className="att-logout" onClick={async () => { await logout(); navigate('/login'); }}>
          Log out
        </button>
      </div>
    </header>
  );
}

// Frame for staff pages that hold ordinary site content (like the profile forms): the staff header on top,
// then the usual page width. The attendance and students screens keep their own narrower layout.
export function StaffShell({ title, children }) {
  return (
    <div className="attendance">
      <StaffHeader title={title} />
      <main className="page">
        <div className="wrap">{children}</div>
      </main>
    </div>
  );
}
