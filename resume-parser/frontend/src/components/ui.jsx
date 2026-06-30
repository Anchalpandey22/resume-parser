export function Card({ children, className = '', ...props }) {
  return (
    <div
      className={`rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}

export function Button({ children, variant = 'primary', size = 'md', className = '', ...props }) {
  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2.5 text-sm',
    lg: 'px-5 py-3 text-sm',
  }
  const variants = {
    primary: 'bg-[var(--color-indigo)] text-white hover:bg-[var(--color-indigo)]/90 disabled:opacity-50',
    secondary: 'bg-[var(--color-surface-2)] text-[var(--color-text)] hover:bg-[var(--color-surface-3)] border border-[var(--color-border)]',
    ghost: 'text-[var(--color-muted)] hover:bg-[var(--color-surface-2)] hover:text-[var(--color-text)]',
    danger: 'bg-[var(--color-rose)]/15 text-[var(--color-rose)] hover:bg-[var(--color-rose)]/25',
  }
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-colors focus-ring disabled:cursor-not-allowed ${sizes[size]} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

export function Input({ label, error, className = '', ...props }) {
  return (
    <label className="block">
      {label && <span className="mb-1.5 block text-sm font-medium text-[var(--color-text)]">{label}</span>}
      <input
        className={`w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-2)] px-3.5 py-2.5 text-sm text-[var(--color-text)] placeholder:text-[var(--color-muted)] focus-ring focus:border-[var(--color-indigo)] ${className}`}
        {...props}
      />
      {error && <span className="mt-1 block text-xs text-[var(--color-rose)]">{error}</span>}
    </label>
  )
}

export function Badge({ children, tone = 'default', className = '' }) {
  const tones = {
    default: 'bg-[var(--color-surface-3)] text-[var(--color-muted)]',
    indigo: 'bg-[var(--color-indigo)]/15 text-[var(--color-indigo)]',
    emerald: 'bg-[var(--color-emerald)]/15 text-[var(--color-emerald)]',
    amber: 'bg-[var(--color-amber)]/15 text-[var(--color-amber)]',
    rose: 'bg-[var(--color-rose)]/15 text-[var(--color-rose)]',
    violet: 'bg-[var(--color-violet)]/15 text-[var(--color-violet)]',
  }
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 font-mono text-[11px] font-medium ${tones[tone]} ${className}`}>
      {children}
    </span>
  )
}

export function Skeleton({ className = '' }) {
  return <div className={`animate-pulse rounded-lg bg-[var(--color-surface-2)] ${className}`} />
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--color-border)] px-6 py-16 text-center">
      {Icon && (
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-surface-2)] text-[var(--color-muted)]">
          <Icon size={22} />
        </div>
      )}
      <p className="font-display text-base font-semibold">{title}</p>
      {description && <p className="mt-1.5 max-w-sm text-sm text-[var(--color-muted)]">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function CircularScore({ value, size = 88, stroke = 8, color = 'var(--color-indigo)', label }) {
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (Math.min(Math.max(value, 0), 100) / 100) * circumference
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--color-surface-3)" strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={color} strokeWidth={stroke}
          strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.6s ease' }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="font-display text-xl font-bold">{Math.round(value)}</span>
        {label && <span className="font-mono text-[9px] uppercase tracking-wide text-[var(--color-muted)]">{label}</span>}
      </div>
    </div>
  )
}
