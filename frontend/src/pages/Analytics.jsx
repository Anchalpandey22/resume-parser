import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  PieChart, Pie, Cell,
} from 'recharts'
import { LuMapPin } from 'react-icons/lu'
import { useAnalytics } from '../hooks/useDashboard'
import PageHeader from '../components/PageHeader'
import { Card, Skeleton, Badge } from '../components/ui'

const PIE_COLORS = ['#6366f1', '#8b5cf6', '#f59e0b', '#22c55e', '#f43f5e', '#06b6d4', '#a855f7', '#eab308']

export default function Analytics() {
  const { data, isLoading } = useAnalytics()

  return (
    <div>
      <PageHeader eyebrow="Insights" title="Analytics" description="Patterns across your entire candidate pool." />

      <div className="grid grid-cols-1 gap-5 px-6 py-6 sm:px-8 lg:grid-cols-2">
        <Card className="p-5">
          <h3 className="font-display text-sm font-semibold">Category distribution</h3>
          {isLoading ? <Skeleton className="mt-4 h-56 w-full" /> : data.category_distribution.length === 0 ? (
            <EmptyNote />
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={data.category_distribution} dataKey="count" nameKey="category" innerRadius={55} outerRadius={90} paddingAngle={3}>
                  {data.category_distribution.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          )}
          {!isLoading && data.category_distribution.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {data.category_distribution.map((c, i) => (
                <Badge key={c.category} className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                  {c.category} ({c.count})
                </Badge>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-5">
          <h3 className="font-display text-sm font-semibold">Top companies</h3>
          {isLoading ? <Skeleton className="mt-4 h-56 w-full" /> : data.top_companies.length === 0 ? (
            <EmptyNote />
          ) : (
            <ResponsiveContainer width="100%" height={Math.max(220, data.top_companies.length * 30)}>
              <BarChart data={data.top_companies} layout="vertical" margin={{ top: 8, right: 16, left: 8, bottom: 0 }}>
                <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 10, fill: 'var(--color-muted)' }} axisLine={false} tickLine={false} allowDecimals={false} />
                <YAxis dataKey="company" type="category" width={120} tick={{ fontSize: 11, fill: 'var(--color-text)' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" fill="var(--color-violet)" radius={[0, 6, 6, 0]} barSize={14} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card className="p-5">
          <h3 className="font-display text-sm font-semibold">Top colleges</h3>
          {isLoading ? <Skeleton className="mt-4 h-56 w-full" /> : data.top_colleges.length === 0 ? (
            <EmptyNote />
          ) : (
            <ResponsiveContainer width="100%" height={Math.max(220, data.top_colleges.length * 30)}>
              <BarChart data={data.top_colleges} layout="vertical" margin={{ top: 8, right: 16, left: 8, bottom: 0 }}>
                <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 10, fill: 'var(--color-muted)' }} axisLine={false} tickLine={false} allowDecimals={false} />
                <YAxis dataKey="college" type="category" width={140} tick={{ fontSize: 10, fill: 'var(--color-text)' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" fill="var(--color-amber)" radius={[0, 6, 6, 0]} barSize={14} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card className="p-5">
          <h3 className="mb-3 flex items-center gap-2 font-display text-sm font-semibold"><LuMapPin size={15} /> Candidate locations</h3>
          {isLoading ? <Skeleton className="h-56 w-full" /> : data.candidate_locations.length === 0 ? (
            <EmptyNote />
          ) : (
            <div className="space-y-2">
              {data.candidate_locations.map((loc) => (
                <div key={loc.city} className="flex items-center justify-between rounded-lg bg-[var(--color-surface-2)] px-3 py-2 text-sm">
                  <span>{loc.city}</span>
                  <Badge tone="indigo">{loc.count}</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}

const tooltipStyle = { background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', borderRadius: 12, fontSize: 12 }

function EmptyNote() {
  return <p className="mt-6 text-sm text-[var(--color-muted)]">Not enough data yet — upload more resumes to populate this chart.</p>
}
