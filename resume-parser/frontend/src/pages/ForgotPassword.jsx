import { useState } from 'react'
import { Link } from 'react-router-dom'
import { LuLoaderCircle } from 'react-icons/lu'
import api from '../services/api'
import { Button, Input, Card } from '../components/ui'
import AuthShell from '../components/AuthShell'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [devToken, setDevToken] = useState('')

  const onSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data } = await api.post('/auth/forgot-password', { email })
      setSent(true)
      if (data.dev_reset_token) setDevToken(data.dev_reset_token)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell eyebrow="Reset access" title="Forgot your password?" subtitle="We'll send a reset link to your inbox.">
      <Card className="p-7 sm:p-8">
        {sent ? (
          <div className="text-center">
            <p className="text-sm">If that email exists, a reset link has been sent.</p>
            {devToken && (
              <div className="mt-4 space-y-2 rounded-xl bg-[var(--color-surface-2)] p-3 text-left">
                <p className="font-mono text-[11px] text-[var(--color-muted)]">Dev mode — no mail server configured:</p>
                <Link to={`/reset-password?token=${devToken}`} className="block break-all font-mono text-[11px] text-[var(--color-indigo)] hover:underline">
                  /reset-password?token={devToken}
                </Link>
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-4">
            <Input label="Email" type="email" required placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            <Button type="submit" disabled={loading} className="w-full">
              {loading && <LuLoaderCircle className="animate-spin" size={16} />}
              Send reset link
            </Button>
          </form>
        )}
        <p className="mt-6 text-center text-sm text-[var(--color-muted)]">
          <Link to="/login" className="font-medium text-[var(--color-indigo)] hover:underline">Back to sign in</Link>
        </p>
      </Card>
    </AuthShell>
  )
}
