import { useState } from 'react'
import toast from 'react-hot-toast'
import { LuSun, LuMoon, LuLoaderCircle } from 'react-icons/lu'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import api from '../services/api'
import PageHeader from '../components/PageHeader'
import { Card, Button, Input } from '../components/ui'

export default function Settings() {
  const { user } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const [form, setForm] = useState({ current: '', next: '' })
  const [loading, setLoading] = useState(false)

  const changePassword = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      // Reuse forgot/reset flow as a self-service path since there is no
      // dedicated "change password while logged in" endpoint.
      const { data } = await api.post('/auth/forgot-password', { email: user.email })
      await api.post('/auth/reset-password', { token: data.dev_reset_token, password: form.next })
      toast.success('Password updated.')
      setForm({ current: '', next: '' })
    } catch {
      toast.error('Could not update password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <PageHeader eyebrow="Account" title="Settings" description="Your profile and workspace preferences." />

      <div className="mx-auto max-w-2xl space-y-5 px-6 py-6 sm:px-8">
        <Card className="p-5">
          <h3 className="font-display text-sm font-semibold">Profile</h3>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label="Name" value={user?.name || ''} disabled />
            <Input label="Email" value={user?.email || ''} disabled />
            <Input label="Role" value={(user?.role || '').replace('_', ' ')} disabled className="capitalize" />
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="font-display text-sm font-semibold">Appearance</h3>
          <div className="mt-4 flex items-center justify-between rounded-xl bg-[var(--color-surface-2)] p-4">
            <div>
              <p className="text-sm font-medium">Theme</p>
              <p className="text-xs text-[var(--color-muted)]">Switch between light and dark mode.</p>
            </div>
            <Button variant="secondary" size="sm" onClick={toggleTheme}>
              {theme === 'dark' ? <LuSun size={14} /> : <LuMoon size={14} />}
              {theme === 'dark' ? 'Light mode' : 'Dark mode'}
            </Button>
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="font-display text-sm font-semibold">Change password</h3>
          <form onSubmit={changePassword} className="mt-4 space-y-4">
            <Input label="New password" type="password" required value={form.next} onChange={(e) => setForm({ ...form, next: e.target.value })} />
            <Button type="submit" disabled={loading || form.next.length < 8}>
              {loading && <LuLoaderCircle className="animate-spin" size={16} />}
              Update password
            </Button>
          </form>
        </Card>
      </div>
    </div>
  )
}
