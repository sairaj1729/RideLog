import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Compass,
  LayoutDashboard,
  LogOut,
  MapPin,
  Plus,
  User as UserIcon
} from 'lucide-react';
import { useAuth } from '../../features/auth/AuthContext.jsx';

export function AppShell({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-3 px-3.5 py-2.5 rounded-[10px] text-sm font-medium transition-colors ${
      isActive
        ? 'bg-[var(--color-primary)] text-white'
        : 'text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text)]'
    }`;

  const mobileNavClass = ({ isActive }) =>
    `flex flex-col items-center justify-center gap-1 py-2 px-3 text-[11px] font-medium ${
      isActive ? 'text-[var(--color-primary)]' : 'text-[var(--color-text-muted)]'
    }`;

  const initials = (user?.name || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 lg:fixed lg:inset-y-0 bg-[var(--color-surface)] border-r border-[var(--color-border)] px-4 py-6">
        <Link to="/dashboard" className="flex items-center gap-2.5 px-2 mb-8">
          <div className="w-9 h-9 rounded-xl bg-[var(--color-primary)] text-white flex items-center justify-center">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-[var(--color-primary)]">
              RideLog
            </span>
            <p className="text-[11px] text-[var(--color-text-muted)] leading-none">
              Trip &amp; Expense Splitter
            </p>
          </div>
        </Link>

        <nav aria-label="Main navigation" className="space-y-1.5 flex-1">
          <NavLink to="/dashboard" className={navLinkClass}>
            <LayoutDashboard className="w-4 h-4" />
            Dashboard
          </NavLink>
          <NavLink to="/trips" end className={navLinkClass}>
            <MapPin className="w-4 h-4" />
            My Trips
          </NavLink>
          <div className="pt-3">
            <Link
              to="/trips/new"
              className="flex items-center justify-center gap-2 w-full px-3.5 py-2.5 rounded-[10px] text-sm font-medium bg-[var(--color-accent)] text-white hover:bg-[#24825D] transition-colors"
            >
              <Plus className="w-4 h-4" />
              Plan a Trip
            </Link>
          </div>
        </nav>

        <div className="pt-4 border-t border-[var(--color-border)] space-y-1">
          <NavLink
            to="/profile"
            className={({ isActive }) =>
              `flex items-center gap-3 px-2.5 py-2 rounded-[10px] transition-colors ${
                isActive ? 'bg-[var(--color-surface-muted)]' : 'hover:bg-[var(--color-surface-muted)]'
              }`
            }
          >
            <div className="w-8 h-8 rounded-full bg-[var(--color-primary)] text-white text-xs font-semibold flex items-center justify-center shrink-0">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-[var(--color-text)] truncate">
                {user?.name}
              </p>
              <p className="text-xs text-[var(--color-text-muted)] truncate">
                {user?.email}
              </p>
            </div>
          </NavLink>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-[10px] text-sm font-medium text-[var(--color-text-muted)] hover:text-[var(--color-danger)] hover:bg-[var(--color-danger-soft)]/50 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Log out
          </button>
        </div>
      </aside>

      {/* Mobile Topbar */}
      <header className="lg:hidden sticky top-0 z-30 bg-[var(--color-surface)] border-b border-[var(--color-border)] px-4 h-14 flex items-center justify-between">
        <Link to="/dashboard" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[var(--color-primary)] text-white flex items-center justify-center">
            <Compass className="w-4 h-4" />
          </div>
          <span className="text-base font-bold text-[var(--color-primary)]">RideLog</span>
        </Link>
        <div className="flex items-center gap-2">
          <Link
            to="/profile"
            aria-label="Profile"
            className="p-2 rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)]"
          >
            <UserIcon className="w-5 h-5" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Log out"
            className="p-2 rounded-lg text-[var(--color-text-muted)] hover:text-[var(--color-danger)] hover:bg-[var(--color-danger-soft)]/40 cursor-pointer"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 lg:pl-60 pb-20 lg:pb-10">
        <div className="max-w-[1240px] mx-auto px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[var(--color-surface)] border-t border-[var(--color-border)] grid grid-cols-3"
      >
        <NavLink to="/dashboard" className={mobileNavClass}>
          <LayoutDashboard className="w-5 h-5" />
          Dashboard
        </NavLink>
        <NavLink to="/trips" end className={mobileNavClass}>
          <MapPin className="w-5 h-5" />
          Trips
        </NavLink>
        <NavLink to="/trips/new" className={mobileNavClass}>
          <Plus className="w-5 h-5" />
          Create
        </NavLink>
      </nav>
    </div>
  );
}
