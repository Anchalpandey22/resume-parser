export default function PageHeader({ eyebrow, title, description, action }) {
  return (
    <div className="flex flex-col gap-4 border-b border-[var(--color-border)] px-6 py-6 sm:flex-row sm:items-end sm:justify-between sm:px-8">
      <div>
        {eyebrow && <p className="font-mono text-xs uppercase tracking-widest text-[var(--color-indigo)]">{eyebrow}</p>}
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-sm text-[var(--color-muted)]">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}
