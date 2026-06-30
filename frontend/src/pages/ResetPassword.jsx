import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { LuLoaderCircle } from 'react-icons/lu'
import api from '../services/api'
import { Button, Input, Card } from '../components/ui'
import AuthShell from '../components/AuthShell'

export default function ResetPassword() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [token, setToken] = useState(params.get('token') || '')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.post('/auth/reset-password', { token, password })
      toast.success('Password reset. Sign in with your new password.')
      navigate('/login')
    } catch (err) {
      setError(err.response?.data?.error || 'Could not reset password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell eyebrow="New password" title="Set a fresh password" subtitle="Make it one you haven't used before.">
      <Card className="p-7 sm:p-8">
        <form onSubmit={onSubmit} className="space-y-4">
          <Input label="Reset token" required value={token} onChange={(e) => setToken(e.target.value)} placeholder="Paste your reset token" />
          <Input label="New password" type="password" required placeholder="At least 8 characters" value={password} onChange={(e) => setPassword(e.target.value)} />
          {error && <p className="text-sm text-[var(--color-rose)]">{error}</p>}
          <Button type="submit" disabled={loading} className="w-full">
            {loading && <LuLoaderCircle className="animate-spin" size={16} />}
            Reset password
          </Button>
        </form>
        <p className="mt-6 text-center text-sm text-[var(--color-muted)]">
          <Link to="/login" className="font-medium text-[var(--color-indigo)] hover:underline">Back to sign in</Link>
        </p>
      </Card>
    </AuthShell>
  )
}
