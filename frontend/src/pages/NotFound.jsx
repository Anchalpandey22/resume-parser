import { Link } from 'react-router-dom'
import { Button } from '../components/ui'

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--color-base)] px-6 text-center text-[var(--color-text)]">
      <p className="font-mono text-xs uppercase tracking-widest text-[var(--color-indigo)]">Error 404</p>
      <h1 className="mt-3 font-display text-4xl font-bold tracking-tight">This page didn't make the cut.</h1>
      <p className="mt-3 max-w-sm text-sm text-[var(--color-muted)]">The page you're looking for doesn't exist or has moved.</p>
      <Link to="/" className="mt-6">
        <Button>Back to home</Button>
      </Link>
    </div>
  )
}
