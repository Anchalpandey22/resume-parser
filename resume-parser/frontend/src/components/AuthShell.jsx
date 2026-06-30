export default function AuthShell({ eyebrow, title, subtitle, children }) {
  return (
    <div className="grid min-h-screen grid-cols-1 bg-[var(--color-base)] lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-[var(--color-surface)] p-12 lg:flex">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'linear-gradient(var(--color-text) 1px, transparent 1px), linear-gradient(90deg, var(--color-text) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
        <div className="relative flex items-center gap-2">
          <svg viewBox="0 0 32 32" className="h-7 w-7">
            <circle cx="16" cy="16" r="13" fill="none" stroke="var(--color-surface-3)" strokeWidth="4" />
            <circle cx="16" cy="16" r="13" fill="none" stroke="var(--color-indigo)" strokeWidth="4" strokeDasharray="60 100" strokeLinecap="round" transform="rotate(-90 16 16)" />
          </svg>
          <span className="font-display text-lg font-semibold tracking-tight">Talenta</span>
        </div>

        <div className="relative max-w-md">
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--color-indigo)]">{eyebrow}</p>
          <h1 className="mt-3 font-display text-3xl font-bold leading-tight tracking-tight">{title}</h1>
          <p className="mt-3 text-sm leading-relaxed text-[var(--color-muted)]">{subtitle}</p>
        </div>

        <div className="relative flex items-center gap-6 font-mono text-[11px] text-[var(--color-muted)]">
          <span>01 / Upload</span>
          <span className="h-px w-6 bg-[var(--color-border)]" />
          <span>02 / Parse</span>
          <span className="h-px w-6 bg-[var(--color-border)]" />
          <span>03 / Rank</span>
        </div>
      </div>

      <div className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">{children}</div>
      </div>
    </div>
  )
}
