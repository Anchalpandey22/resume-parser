import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { LuLoaderCircle } from 'react-icons/lu'
import { useAuth } from '../context/AuthContext'
import { Button, Input, Card } from '../components/ui'
import AuthShell from '../components/AuthShell'

const ROLES = [
  { value: 'recruiter', label: 'Recruiter' },
  { value: 'hr_manager', label: 'HR Manager' },
  { value: 'admin', label: 'Admin' },
]

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'recruiter' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await register(form)
      toast.success('Account created. Sign in to continue.')
      navigate('/login')
    } catch (err) {
      setError(err.response?.data?.error || 'Could not create account.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      eyebrow="Get started"
      title="Stop reading resumes one tab at a time."
      subtitle="Parse, score, and rank every candidate the moment they apply."
    >
      <Card className="p-7 sm:p-8">
        <form onSubmit={onSubmit} className="space-y-4">
          <Input label="Full name" required placeholder="Jordan Lee" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Email" type="email" required placeholder="you@company.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input
            label="Password"
            type="password"
            required
            placeholder="At least 8 characters"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">Role</span>
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-2)] px-3.5 py-2.5 text-sm focus-ring focus:border-[var(--color-indigo)]"
            >
              {ROLES.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          </label>
          {error && <p className="text-sm text-[var(--color-rose)]">{error}</p>}
          <Button type="submit" disabled={loading} className="w-full">
            {loading && <LuLoaderCircle className="animate-spin" size={16} />}
            Create account
          </Button>
        </form>
        <p className="mt-6 text-center text-sm text-[var(--color-muted)]">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-[var(--color-indigo)] hover:underline">Sign in</Link>
        </p>
      </Card>
    </AuthShell>
  )
}
