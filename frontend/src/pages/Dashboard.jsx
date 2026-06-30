import { Link } from 'react-router-dom'
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  BarChart, Bar, PieChart, Pie, Cell,
} from 'recharts'
import { LuUsers, LuCalendarPlus, LuTags, LuArrowRight, LuUpload } from 'react-icons/lu'
import { useDashboard } from '../hooks/useDashboard'
import PageHeader from '../components/PageHeader'
import { Card, Badge, Skeleton, Button, EmptyState } from '../components/ui'

const PIE_COLORS = ['#6366f1', '#8b5cf6', '#f59e0b', '#22c55e', '#f43f5e', '#06b6d4']

const STAT_TONE = {
  candidates: { icon: LuUsers, color: 'var(--color-indigo)' },
  today: { icon: LuCalendarPlus, color: 'var(--color-emerald)' },
  skills: { icon: LuTags, color: 'var(--color-amber)' },
}

export default function Dashboard() {
  const { data, isLoading } = useDashboard()

  return (
    <div>
      <PageHeader
        eyebrow="Overview"
        title="Dashboard"
        description="Your candidate pipeline at a glance."
        action={
          <Link to="/upload">
            <Button><LuUpload size={16} /> Upload resumes</Button>
          </Link>
        }
      />

      <div className="space-y-6 px-6 py-6 sm:px-8">
        {/* Stat cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard label="Total candidates" value={data?.total_candidates} loading={isLoading} kind="candidates" />
          <StatCard label="Uploaded today" value={data?.uploaded_today} loading={isLoading} kind="today" />
          <StatCard label="Unique skills tracked" value={data?.total_skills} loading={isLoading} kind="skills" />
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Upload trend */}
          <Card className="p-5 lg:col-span-2">
            <h3 className="font-display text-sm font-semibold">Upload trend — last 14 days</h3>
            {isLoading ? (
              <Skeleton className="mt-4 h-56 w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={230}>
                <AreaChart data={data.resume_upload_trend} margin={{ top: 16, right: 8, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--color-indigo)" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="var(--color-indigo)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'var(--color-muted)' }} tickFormatter={(d) => d.slice(5)} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: 'var(--color-muted)' }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip contentStyle={{ background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', borderRadius: 12, fontSize: 12 }} />
                  <Area type="monotone" dataKey="count" stroke="var(--color-indigo)" fill="url(#trendFill)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </Card>

          {/* Experience distribution */}
          <Card className="p-5">
            <h3 className="font-display text-sm font-semibold">Experience distribution</h3>
            {isLoading ? (
              <Skeleton className="mt-4 h-56 w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={230}>
                <BarChart data={data.experience_distribution} margin={{ top: 16, right: 8, left: -24, bottom: 0 }}>
                  <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="range" tick={{ fontSize: 10, fill: 'var(--color-muted)' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: 'var(--color-muted)' }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip contentStyle={{ background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', borderRadius: 12, fontSize: 12 }} />
                  <Bar dataKey="count" fill="var(--color-violet)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </Card>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Most common skills */}
          <Card className="p-5 lg:col-span-2">
            <h3 className="font-display text-sm font-semibold">Most common skills</h3>
            {isLoading ? (
              <Skeleton className="mt-4 h-48 w-full" />
            ) : data.most_common_skills.length === 0 ? (
              <p className="mt-6 text-sm text-[var(--color-muted)]">No skills extracted yet — upload a resume to populate this chart.</p>
            ) : (
              <ResponsiveContainer width="100%" height={Math.max(220, data.most_common_skills.length * 28)}>
                <BarChart data={data.most_common_skills} layout="vertical" margin={{ top: 8, right: 16, left: 8, bottom: 0 }}>
                  <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 10, fill: 'var(--color-muted)' }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <YAxis dataKey="skill" type="category" width={110} tick={{ fontSize: 11, fill: 'var(--color-text)' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', borderRadius: 12, fontSize: 12 }} />
                  <Bar dataKey="count" fill="var(--color-indigo)" radius={[0, 6, 6, 0]} barSize={14} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </Card>

          {/* Education distribution */}
          <Card className="p-5">
            <h3 className="font-display text-sm font-semibold">Education distribution</h3>
            {isLoading ? (
              <Skeleton className="mt-4 h-48 w-full" />
            ) : data.education_distribution.length === 0 ? (
              <p className="mt-6 text-sm text-[var(--color-muted)]">No data yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={data.education_distribution} dataKey="count" nameKey="degree" innerRadius={48} outerRadius={75} paddingAngle={3}>
                    {data.education_distribution.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', borderRadius: 12, fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </Card>
        </div>

        {/* Recent uploads */}
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-sm font-semibold">Recent uploads</h3>
            <Link to="/candidates" className="flex items-center gap-1 text-xs font-medium text-[var(--color-indigo)] hover:underline">
              View all <LuArrowRight size={12} />
            </Link>
          </div>
          {isLoading ? (
            <div className="space-y-2">
              {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : data.recent_uploads.length === 0 ? (
            <EmptyState
              icon={LuUpload}
              title="No resumes yet"
              description="Upload your first resume to see it appear here, fully parsed and scored."
              action={<Link to="/upload"><Button size="sm">Upload a resume</Button></Link>}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--color-border)] text-xs text-[var(--color-muted)]">
                    <th className="pb-2 font-medium">Name</th>
                    <th className="pb-2 font-medium">Category</th>
                    <th className="pb-2 font-medium">Experience</th>
                    <th className="pb-2 font-medium">Score</th>
                    <th className="pb-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recent_uploads.map((c) => (
                    <tr key={c.id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-[var(--color-surface-2)]/50">
                      <td className="py-3">
                        <Link to={`/candidates/${c.id}`} className="font-medium hover:text-[var(--color-indigo)]">{c.full_name || 'Unnamed candidate'}</Link>
                        <p className="font-mono text-[11px] text-[var(--color-muted)]">{c.email || '—'}</p>
                      </td>
                      <td className="py-3"><Badge tone="indigo">{c.category || 'Unclassified'}</Badge></td>
                      <td className="py-3 text-[var(--color-muted)]">{c.total_experience_years ?? 0} yrs</td>
                      <td className="py-3 font-mono">{Math.round(c.resume_score ?? 0)}</td>
                      <td className="py-3"><StatusBadge status={c.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}

function StatCard({ label, value, loading, kind }) {
  const { icon: Icon, color } = STAT_TONE[kind]
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-[var(--color-muted)]">{label}</p>
        <div className="flex h-9 w-9 items-center justify-center rounded-xl" style={{ backgroundColor: `${color}22`, color }}>
          <Icon size={16} />
        </div>
      </div>
      {loading ? (
        <Skeleton className="mt-3 h-8 w-16" />
      ) : (
        <p className="mt-2 font-display text-3xl font-bold tracking-tight">{value ?? 0}</p>
      )}
    </Card>
  )
}

export function StatusBadge({ status }) {
  const tones = { new: 'indigo', reviewed: 'amber', shortlisted: 'emerald', rejected: 'rose' }
  return <Badge tone={tones[status] || 'default'} className="capitalize">{status || 'new'}</Badge>
}
