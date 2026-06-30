import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { LuArrowRight, LuFileText, LuTarget, LuChartColumn, LuShieldCheck } from 'react-icons/lu'

const FEATURES = [
  { icon: LuFileText, title: 'Parse anything', desc: 'PDF, DOC, or DOCX — names, skills, education, and experience extracted in seconds, even from scanned files.' },
  { icon: LuTarget, title: 'Score against the role', desc: 'Paste a job description and get a match percentage with the exact skills a candidate has and lacks.' },
  { icon: LuChartColumn, title: 'See the whole pipeline', desc: 'Skill clusters, experience bands, top colleges, and upload trends, charted as candidates come in.' },
  { icon: LuShieldCheck, title: 'Built for a team', desc: 'Role-based access for recruiters, HR managers, and admins, with an audit trail on every change.' },
]

export default function Landing() {
  return (
    <div className="min-h-screen bg-[var(--color-base)] text-[var(--color-text)]">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2">
          <svg viewBox="0 0 32 32" className="h-7 w-7">
            <circle cx="16" cy="16" r="13" fill="none" stroke="var(--color-surface-3)" strokeWidth="4" />
            <circle cx="16" cy="16" r="13" fill="none" stroke="var(--color-indigo)" strokeWidth="4" strokeDasharray="60 100" strokeLinecap="round" transform="rotate(-90 16 16)" />
          </svg>
          <span className="font-display text-lg font-semibold tracking-tight">Talenta</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="text-sm font-medium text-[var(--color-muted)] hover:text-[var(--color-text)]">Sign in</Link>
          <Link to="/register" className="rounded-xl bg-[var(--color-indigo)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--color-indigo)]/90">
            Get started
          </Link>
        </div>
      </header>

      <section className="relative mx-auto max-w-6xl overflow-hidden px-6 pb-24 pt-16 sm:pt-24">
        <div
          className="pointer-events-none absolute inset-0 -z-10 opacity-[0.06]"
          style={{
            backgroundImage:
              'linear-gradient(var(--color-text) 1px, transparent 1px), linear-gradient(90deg, var(--color-text) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
        <motion.p
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
          className="font-mono text-xs uppercase tracking-widest text-[var(--color-indigo)]"
        >
          Resume intelligence for hiring teams
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.05 }}
          className="mt-4 max-w-2xl font-display text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl"
        >
          Every resume, parsed, scored, and ranked before you finish your coffee.
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
          className="mt-5 max-w-xl text-base leading-relaxed text-[var(--color-muted)]"
        >
          Talenta reads PDFs and Word documents the way a recruiter would, then turns them into a searchable,
          comparable database — skills, experience, education, and an ATS score for every candidate.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.15 }}
          className="mt-8 flex flex-wrap items-center gap-4"
        >
          <Link to="/register" className="inline-flex items-center gap-2 rounded-xl bg-[var(--color-indigo)] px-5 py-3 text-sm font-medium text-white hover:bg-[var(--color-indigo)]/90">
            Start free <LuArrowRight size={16} />
          </Link>
          <Link to="/login" className="inline-flex items-center gap-2 rounded-xl border border-[var(--color-border)] px-5 py-3 text-sm font-medium hover:bg-[var(--color-surface-2)]">
            Sign in
          </Link>
        </motion.div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-28">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, desc }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.5, delay: i * 0.06 }}
              className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5"
            >
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-indigo)]/15 text-[var(--color-indigo)]">
                <Icon size={18} />
              </div>
              <h3 className="font-display text-base font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-muted)]">{desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <footer className="border-t border-[var(--color-border)] py-8 text-center font-mono text-xs text-[var(--color-muted)]">
        Talenta — runs entirely on your own infrastructure.
      </footer>
    </div>
  )
}
