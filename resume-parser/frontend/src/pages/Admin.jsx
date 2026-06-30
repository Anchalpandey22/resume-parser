import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { LuUsers, LuTags, LuFileClock, LuHistory, LuTrash2, LuKeyRound, LuPlus } from 'react-icons/lu'
import api from '../services/api'
import PageHeader from '../components/PageHeader'
import { Card, Button, Badge, Skeleton, Input } from '../components/ui'

const TABS = [
  { key: 'users', label: 'Users', icon: LuUsers },
  { key: 'skills', label: 'Skills dictionary', icon: LuTags },
  { key: 'uploads', label: 'Upload logs', icon: LuFileClock },
  { key: 'audit', label: 'Audit logs', icon: LuHistory },
]

export default function Admin() {
  const [tab, setTab] = useState('users')

  return (
    <div>
      <PageHeader eyebrow="Control center" title="Admin panel" description="Manage users, the skills dictionary, and platform activity." />

      <div className="px-6 pt-4 sm:px-8">
        <div className="flex gap-1 overflow-x-auto border-b border-[var(--color-border)]">
          {TABS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
                tab === key ? 'border-[var(--color-indigo)] text-[var(--color-indigo)]' : 'border-transparent text-[var(--color-muted)] hover:text-[var(--color-text)]'
              }`}
            >
              <Icon size={15} /> {label}
            </button>
          ))}
        </div>
      </div>

      <div className="px-6 py-6 sm:px-8">
        {tab === 'users' && <UsersTab />}
        {tab === 'skills' && <SkillsTab />}
        {tab === 'uploads' && <UploadsTab />}
        {tab === 'audit' && <AuditTab />}
      </div>
    </div>
  )
}

function UsersTab() {
  const qc = useQueryClient()
  const { data, isLoading } = useQuery({ queryKey: ['admin-users'], queryFn: async () => (await api.get('/admin/users')).data.users })

  const deleteUser = useMutation({
    mutationFn: (id) => api.delete(`/admin/users/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-users'] }); toast.success('User removed.') },
  })
  const resetPw = useMutation({
    mutationFn: (id) => api.post(`/admin/users/${id}/reset-password`),
    onSuccess: (res) => toast.success(`Temporary password: ${res.data.temporary_password}`),
  })

  if (isLoading) return <Skeleton className="h-64 w-full" />

  return (
    <Card className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-[var(--color-border)] text-xs text-[var(--color-muted)]">
            <th className="px-4 py-3 font-medium">Name</th>
            <th className="px-4 py-3 font-medium">Email</th>
            <th className="px-4 py-3 font-medium">Role</th>
            <th className="px-4 py-3 font-medium">Joined</th>
            <th className="px-4 py-3 font-medium"></th>
          </tr>
        </thead>
        <tbody>
          {data.map((u) => (
            <tr key={u.id} className="border-b border-[var(--color-border)] last:border-0">
              <td className="px-4 py-3 font-medium">{u.name}</td>
              <td className="px-4 py-3 font-mono text-xs text-[var(--color-muted)]">{u.email}</td>
              <td className="px-4 py-3"><Badge tone="indigo" className="capitalize">{u.role.replace('_', ' ')}</Badge></td>
              <td className="px-4 py-3 text-[var(--color-muted)]">{new Date(u.created_at).toLocaleDateString()}</td>
              <td className="px-4 py-3">
                <div className="flex justify-end gap-1.5">
                  <button onClick={() => resetPw.mutate(u.id)} className="rounded-lg p-1.5 text-[var(--color-muted)] hover:bg-[var(--color-surface-2)] hover:text-[var(--color-text)]" aria-label="Reset password"><LuKeyRound size={15} /></button>
                  <button onClick={() => window.confirm(`Remove ${u.name}?`) && deleteUser.mutate(u.id)} className="rounded-lg p-1.5 text-[var(--color-muted)] hover:bg-[var(--color-rose)]/15 hover:text-[var(--color-rose)]" aria-label="Delete user"><LuTrash2 size={15} /></button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  )
}

function SkillsTab() {
  const qc = useQueryClient()
  const [newSkill, setNewSkill] = useState('')
  const { data, isLoading } = useQuery({ queryKey: ['admin-skills'], queryFn: async () => (await api.get('/admin/skills')).data.skills })
  const addSkill = useMutation({
    mutationFn: (name) => api.post('/admin/skills', { name }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-skills'] }); setNewSkill(''); toast.success('Skill added.') },
    onError: (e) => toast.error(e.response?.data?.error || 'Could not add skill.'),
  })

  return (
    <div className="space-y-4">
      <Card className="flex gap-2 p-4">
        <Input placeholder="Add a custom skill, e.g. Snowflake" value={newSkill} onChange={(e) => setNewSkill(e.target.value)} className="flex-1" />
        <Button onClick={() => newSkill.trim() && addSkill.mutate(newSkill.trim())}><LuPlus size={15} /> Add</Button>
      </Card>
      {isLoading ? <Skeleton className="h-48 w-full" /> : (
        <Card className="p-4">
          <div className="flex flex-wrap gap-1.5">
            {data.map((s) => <Badge key={s.id}>{s.name}</Badge>)}
          </div>
        </Card>
      )}
    </div>
  )
}

function UploadsTab() {
  const { data, isLoading } = useQuery({ queryKey: ['admin-uploads'], queryFn: async () => (await api.get('/admin/upload-logs')).data.logs })
  if (isLoading) return <Skeleton className="h-64 w-full" />
  const tones = { success: 'emerald', failed: 'rose', duplicate: 'amber' }
  return (
    <Card className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-[var(--color-border)] text-xs text-[var(--color-muted)]">
            <th className="px-4 py-3 font-medium">File</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Detail</th>
            <th className="px-4 py-3 font-medium">When</th>
          </tr>
        </thead>
        <tbody>
          {data.map((l) => (
            <tr key={l.id} className="border-b border-[var(--color-border)] last:border-0">
              <td className="px-4 py-3 font-medium">{l.filename}</td>
              <td className="px-4 py-3"><Badge tone={tones[l.status] || 'default'} className="capitalize">{l.status}</Badge></td>
              <td className="px-4 py-3 text-[var(--color-muted)]">{l.error_message || '—'}</td>
              <td className="px-4 py-3 font-mono text-xs text-[var(--color-muted)]">{new Date(l.uploaded_at).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  )
}

function AuditTab() {
  const { data, isLoading } = useQuery({ queryKey: ['admin-audit'], queryFn: async () => (await api.get('/admin/audit-logs')).data.logs })
  if (isLoading) return <Skeleton className="h-64 w-full" />
  return (
    <Card className="divide-y divide-[var(--color-border)]">
      {data.map((l) => (
        <div key={l.id} className="px-4 py-3">
          <p className="text-sm font-medium capitalize">{l.action.replace(/_/g, ' ')}</p>
          <p className="text-xs text-[var(--color-muted)]">{l.details}</p>
          <p className="font-mono text-[11px] text-[var(--color-muted)]">{new Date(l.created_at).toLocaleString()}</p>
        </div>
      ))}
    </Card>
  )
}
