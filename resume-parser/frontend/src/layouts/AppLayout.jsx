import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LuLayoutDashboard, LuUpload, LuUsers, LuChartColumn, LuTarget,
  LuSettings, LuShieldCheck, LuLogOut, LuMenu, LuX, LuSun, LuMoon, LuFileSearch,
} from 'react-icons/lu'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'

const NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LuLayoutDashboard },
  { to: '/upload', label: 'Upload', icon: LuUpload },
  { to: '/candidates', label: 'Candidates', icon: LuUsers },
  { to: '/analytics', label: 'Analytics', icon: LuChartColumn },
  { to: '/job-matching', label: 'Job Matching', icon: LuTarget },
]

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { user, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const initials = (user?.name || '?')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <div className="flex h-screen overflow-hidden bg-[var(--color-base)] text-[var(--color-text)]">
      {/* Sidebar - desktop */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-[var(--color-border)] bg-[var(--color-surface)] md:flex">
        <SidebarContent
          user={user}
          initials={initials}
          onLogout={handleLogout}
          theme={theme}
          toggleTheme={toggleTheme}
        />
      </aside>

      {/* Sidebar - mobile drawer */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/50 md:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-[var(--color-border)] bg-[var(--color-surface)] md:hidden"
            >
              <SidebarContent
                user={user}
                initials={initials}
                onLogout={handleLogout}
                theme={theme}
                toggleTheme={toggleTheme}
                onNavigate={() => setSidebarOpen(false)}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar - mobile only menu trigger */}
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-surface)]/80 px-4 backdrop-blur md:hidden">
          <button
            onClick={() => setSidebarOpen(true)}
            className="rounded-lg p-2 text-[var(--color-muted)] hover:bg-[var(--color-surface-2)] focus-ring"
            aria-label="Open menu"
          >
            <LuMenu size={20} />
          </button>
          <span className="font-display text-sm font-semibold tracking-tight">Talenta</span>
          <div className="h-8 w-8 rounded-full bg-[var(--color-indigo)]/20 text-center text-xs font-semibold leading-8 text-[var(--color-indigo)]">
            {initials}
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

function SidebarContent({ user, initials, onLogout, theme, toggleTheme, onNavigate }) {
  return (
    <>
      <div className="flex h-16 items-center gap-2 border-b border-[var(--color-border)] px-5">
        <div className="relative h-7 w-7 shrink-0">
          <svg viewBox="0 0 32 32" className="h-7 w-7">
            <circle cx="16" cy="16" r="13" fill="none" stroke="var(--color-surface-3)" strokeWidth="4" />
            <circle
              cx="16" cy="16" r="13" fill="none" stroke="var(--color-indigo)" strokeWidth="4"
              strokeDasharray="60 100" strokeLinecap="round" transform="rotate(-90 16 16)"
            />
          </svg>
        </div>
        <span className="font-display text-base font-semibold tracking-tight">Talenta</span>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        <p className="px-3 pb-2 font-mono text-[10px] uppercase tracking-widest text-[var(--color-muted)]">
          Workspace
        </p>
        {NAV.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors focus-ring ${
                isActive
                  ? 'bg-[var(--color-indigo)]/15 text-[var(--color-indigo)]'
                  : 'text-[var(--color-muted)] hover:bg-[var(--color-surface-2)] hover:text-[var(--color-text)]'
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
        {user?.role === 'admin' && (
          <>
            <p className="px-3 pb-2 pt-4 font-mono text-[10px] uppercase tracking-widest text-[var(--color-muted)]">
              Admin
            </p>
            <NavLink
              to="/admin"
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors focus-ring ${
                  isActive
                    ? 'bg-[var(--color-indigo)]/15 text-[var(--color-indigo)]'
                    : 'text-[var(--color-muted)] hover:bg-[var(--color-surface-2)] hover:text-[var(--color-text)]'
                }`
              }
            >
              <LuShieldCheck size={18} />
              Admin Panel
            </NavLink>
          </>
        )}
      </nav>

      <div className="border-t border-[var(--color-border)] p-3">
        <NavLink
          to="/settings"
          onClick={onNavigate}
          className="mb-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[var(--color-muted)] hover:bg-[var(--color-surface-2)] hover:text-[var(--color-text)] focus-ring"
        >
          <LuSettings size={18} /> Settings
        </NavLink>
        <button
          onClick={toggleTheme}
          className="mb-2 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[var(--color-muted)] hover:bg-[var(--color-surface-2)] hover:text-[var(--color-text)] focus-ring"
        >
          {theme === 'dark' ? <LuSun size={18} /> : <LuMoon size={18} />}
          {theme === 'dark' ? 'Light mode' : 'Dark mode'}
        </button>
        <div className="flex items-center gap-3 rounded-xl bg-[var(--color-surface-2)] p-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--color-indigo)]/20 text-xs font-semibold text-[var(--color-indigo)]">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{user?.name}</p>
            <p className="truncate font-mono text-[11px] capitalize text-[var(--color-muted)]">{user?.role?.replace('_', ' ')}</p>
          </div>
          <button onClick={onLogout} className="shrink-0 rounded-lg p-1.5 text-[var(--color-muted)] hover:bg-[var(--color-surface-3)] hover:text-[var(--color-rose)] focus-ring" aria-label="Log out">
            <LuLogOut size={16} />
          </button>
        </div>
      </div>
    </>
  )
}
