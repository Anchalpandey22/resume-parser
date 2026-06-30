import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import toast from 'react-hot-toast'
import { LuLoaderCircle } from 'react-icons/lu'
import { useAuth } from '../context/AuthContext'
import { Button, Input, Card } from '../components/ui'
import AuthShell from '../components/AuthShell'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(form.email, form.password)
      const dest = location.state?.from?.pathname || '/dashboard'
      toast.success('Welcome back.')
      navigate(dest, { replace: true })
    } catch (err) {
      setError(err.response?.data?.error || 'Could not sign in. Check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      eyebrow="Sign in"
      title="Pick up where you left off."
      subtitle="Your candidate pipeline, parsed and ranked, is waiting."
    >
      <Card className="p-7 sm:p-8">
        <form onSubmit={onSubmit} className="space-y-4">
          <Input
            label="Email"
            type="email"
            required
            placeholder="you@company.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <div>
            <Input
              label="Password"
              type="password"
              required
              placeholder="••••••••"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
            <Link to="/forgot-password" className="mt-1.5 inline-block text-xs text-[var(--color-indigo)] hover:underline">
              Forgot password?
            </Link>
          </div>
          {error && <p className="text-sm text-[var(--color-rose)]">{error}</p>}
          <Button type="submit" disabled={loading} className="w-full">
            {loading && <LuLoaderCircle className="animate-spin" size={16} />}
            Sign in
          </Button>
        </form>
        <p className="mt-6 text-center text-sm text-[var(--color-muted)]">
          New to Talenta?{' '}
          <Link to="/register" className="font-medium text-[var(--color-indigo)] hover:underline">
            Create an account
          </Link>
        </p>
        <div className="mt-5 rounded-xl bg-[var(--color-surface-2)] p-3 text-center font-mono text-[11px] text-[var(--color-muted)]">
          Demo: admin@resumeparser.com / Admin@123
        </div>
      </Card>
    </AuthShell>
  )
}
