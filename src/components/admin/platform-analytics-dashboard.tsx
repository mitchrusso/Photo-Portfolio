"use client"

import {
  Activity,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  BarChart3,
  Clock3,
  Download,
  Eye,
  Globe2,
  MonitorSmartphone,
  MousePointerClick,
  Search,
  Users,
} from "lucide-react"
import Link from "next/link"
import { useMemo, useState } from "react"
import type {
  AnalyticsBreakdownRow,
  AnalyticsMetricPoint,
  AnalyticsRangeDays,
  AnalyticsWebsiteRow,
  PlatformAnalyticsData,
} from "@/lib/admin-platform-analytics"
import { analyticsSeriesForRange, websitePageViewsForRange } from "@/lib/admin-platform-analytics-ranges"

type SortKey = "averageDurationMs" | "bounceRate" | "domain" | "lastVisitAt" | "name" | "pageViews" | "sessions" | "status" | "visitors" | "workspace"
type SortDirection = "asc" | "desc"
const ANALYTICS_RANGES: AnalyticsRangeDays[] = [7, 30, 90]

function compactNumber(value: number) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 1, notation: value >= 10_000 ? "compact" : "standard" }).format(value)
}

function duration(value: number) {
  const seconds = Math.round(value / 1000)
  if (seconds < 60) return `${seconds}s`
  const minutes = Math.floor(seconds / 60)
  return `${minutes}m ${seconds % 60}s`
}

function dateLabel(value: string | null) {
  if (!value) return "No visits yet"
  return new Intl.DateTimeFormat("en-US", { day: "numeric", month: "short", year: "numeric" }).format(new Date(value))
}

function chartDate(value: string) {
  return new Intl.DateTimeFormat("en-US", { day: "numeric", month: "short" }).format(new Date(`${value}T12:00:00Z`))
}

function metricLabel(value: string) {
  return value.replaceAll("_", " ").toLowerCase().replace(/^./, (character) => character.toUpperCase())
}

function dollarsFromCents(value: number) {
  return new Intl.NumberFormat("en-US", { currency: "USD", maximumFractionDigits: 0, style: "currency" }).format(value / 100)
}

function downloadCsv(rows: AnalyticsWebsiteRow[]) {
  const columns = ["Website", "Workspace", "Owner", "Domain", "Status", "Page views", "Visitors", "Sessions", "Average time (ms)", "Bounce rate", "Last visit"]
  const values = rows.map((row) => [row.name, row.workspace, row.owner, row.domain, row.status, row.pageViews, row.visitors, row.sessions, row.averageDurationMs, row.bounceRate, row.lastVisitAt ?? ""])
  const csv = [columns, ...values].map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\n")
  const link = document.createElement("a")
  link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }))
  link.download = `photoview-website-analytics-${new Date().toISOString().slice(0, 10)}.csv`
  link.click()
  URL.revokeObjectURL(link.href)
}

function Kpi({ detail, icon: Icon, label, value }: { detail: string; icon: typeof Users; label: string; value: string }) {
  return (
    <article className="rounded-xl border border-[#ded6c9] bg-white p-5 shadow-[0_8px_24px_rgba(43,35,23,0.04)]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#7d7367]">{label}</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-[#1c211c]">{value}</p>
        </div>
        <span className="flex size-10 items-center justify-center rounded-lg bg-[#f3ead9] text-[#9b6815]"><Icon className="size-5" /></span>
      </div>
      <p className="mt-4 text-xs leading-5 text-[#746b60]">{detail}</p>
    </article>
  )
}

function ChartRangeControl({ label, onChange, value }: { label: string; onChange: (range: AnalyticsRangeDays) => void; value: AnalyticsRangeDays }) {
  return (
    <div aria-label={`${label} time frame`} className="inline-flex rounded-lg border border-[#d9d0c2] bg-[#f8f5ef] p-1" role="group">
      {ANALYTICS_RANGES.map((range) => (
        <button
          aria-pressed={range === value}
          className={`rounded-md px-2.5 py-1 text-xs font-bold transition ${range === value ? "bg-[#203b2a] text-white shadow-sm" : "text-[#756b5f] hover:bg-white hover:text-[#203b2a]"}`}
          key={range}
          onClick={() => onChange(range)}
          type="button"
        >
          {range}d
        </button>
      ))}
    </div>
  )
}

function TrafficChart({ data }: { data: PlatformAnalyticsData["trend"] }) {
  const width = 900
  const height = 280
  const padding = { bottom: 34, left: 42, right: 18, top: 20 }
  const max = Math.max(1, ...data.map((point) => point.pageViews))
  const x = (index: number) => padding.left + (index / Math.max(1, data.length - 1)) * (width - padding.left - padding.right)
  const y = (value: number) => height - padding.bottom - (value / max) * (height - padding.top - padding.bottom)
  const path = data.map((point, index) => `${index === 0 ? "M" : "L"} ${x(index)} ${y(point.pageViews)}`).join(" ")
  const visitorPath = data.map((point, index) => `${index === 0 ? "M" : "L"} ${x(index)} ${y(point.visitors)}`).join(" ")
  const tickIndexes = [0, Math.floor((data.length - 1) / 2), data.length - 1].filter((value, index, list) => list.indexOf(value) === index)

  return (
    <div className="mt-5 overflow-hidden">
      <svg aria-label="Daily page views and visitors chart" className="h-auto w-full" role="img" viewBox={`0 0 ${width} ${height}`}>
        {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
          const gridY = padding.top + ratio * (height - padding.top - padding.bottom)
          return <line key={ratio} stroke="#ebe4d8" strokeWidth="1" x1={padding.left} x2={width - padding.right} y1={gridY} y2={gridY} />
        })}
        <path d={`${path} L ${x(data.length - 1)} ${height - padding.bottom} L ${x(0)} ${height - padding.bottom} Z`} fill="url(#trafficArea)" />
        <path d={path} fill="none" stroke="#1b2b20" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" />
        <path d={visitorPath} fill="none" stroke="#d7a340" strokeDasharray="8 7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" />
        <defs>
          <linearGradient id="trafficArea" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#31563e" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#31563e" stopOpacity="0" />
          </linearGradient>
        </defs>
        {tickIndexes.map((index) => <text fill="#776f64" fontSize="12" key={index} textAnchor={index === 0 ? "start" : index === data.length - 1 ? "end" : "middle"} x={x(index)} y={height - 8}>{chartDate(data[index]?.date ?? "")}</text>)}
      </svg>
      <div className="flex flex-wrap gap-5 text-xs font-semibold text-[#655d53]">
        <span className="inline-flex items-center gap-2"><span className="h-1 w-7 rounded-full bg-[#1b2b20]" />Page views</span>
        <span className="inline-flex items-center gap-2"><span className="h-1 w-7 rounded-full bg-[#d7a340]" />Unique visitors</span>
      </div>
    </div>
  )
}

function TrafficChartCard({ data }: { data: PlatformAnalyticsData["trend"] }) {
  const [range, setRange] = useState<AnalyticsRangeDays>(30)
  const visibleData = analyticsSeriesForRange(data, range)
  return (
    <article className="rounded-xl border border-[#ded6c9] bg-white p-5 shadow-sm md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div><p className="text-xs font-bold uppercase tracking-[0.14em] text-[#a36b0e]">Traffic over time</p><h2 className="mt-1 text-xl font-semibold">Audience activity</h2></div>
        <div className="flex items-center gap-3"><p className="text-sm text-[#746b60]">Last {range} days</p><ChartRangeControl label="Audience activity" onChange={setRange} value={range} /></div>
      </div>
      <TrafficChart data={visibleData} />
    </article>
  )
}

function Bars({ rows, total }: { rows: AnalyticsBreakdownRow[]; total?: number }) {
  const max = Math.max(1, ...rows.map((row) => row.value))
  const denominator = total || rows.reduce((sum, row) => sum + row.value, 0)
  return (
    <div className="mt-5 space-y-4">
      {rows.map((row) => (
        <div key={row.label}>
          <div className="flex items-center justify-between gap-4 text-sm">
            <span className="truncate font-medium text-[#2a2e29]" title={row.label}>{row.label}</span>
            <span className="shrink-0 text-[#746b60]">{compactNumber(row.value)}{denominator > 0 ? ` · ${Math.round((row.value / denominator) * 100)}%` : ""}</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#ede7dc]"><div className="h-full rounded-full bg-[#2e4b37]" style={{ width: `${Math.max(2, (row.value / max) * 100)}%` }} /></div>
        </div>
      ))}
      {rows.length === 0 ? <p className="rounded-lg bg-[#f7f4ee] px-4 py-6 text-sm text-[#746b60]">Data will appear after tracked activity is recorded.</p> : null}
    </div>
  )
}

function MetricChart({ primary, secondary }: { primary: AnalyticsMetricPoint[]; secondary?: AnalyticsMetricPoint[] }) {
  const width = 520
  const height = 150
  const padding = 8
  const max = Math.max(1, ...primary.map((point) => point.value), ...(secondary ?? []).map((point) => point.value))
  const x = (index: number) => padding + (index / Math.max(1, primary.length - 1)) * (width - padding * 2)
  const y = (value: number) => height - padding - (value / max) * (height - padding * 2)
  const line = (rows: AnalyticsMetricPoint[]) => rows.map((point, index) => `${index === 0 ? "M" : "L"} ${x(index)} ${y(point.value)}`).join(" ")
  const primaryPath = line(primary)
  return (
    <svg aria-hidden="true" className="mt-5 h-36 w-full" preserveAspectRatio="none" viewBox={`0 0 ${width} ${height}`}>
      {[0.25, 0.5, 0.75].map((ratio) => <line key={ratio} stroke="#ece5da" x1="0" x2={width} y1={height * ratio} y2={height * ratio} />)}
      <path d={`${primaryPath} L ${x(primary.length - 1)} ${height} L ${x(0)} ${height} Z`} fill="url(#metricFill)" />
      <path d={primaryPath} fill="none" stroke="#23412e" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" vectorEffect="non-scaling-stroke" />
      {secondary ? <path d={line(secondary)} fill="none" stroke="#d59a31" strokeDasharray="7 6" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" vectorEffect="non-scaling-stroke" /> : null}
      <defs><linearGradient id="metricFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#31563e" stopOpacity="0.2" /><stop offset="100%" stopColor="#31563e" stopOpacity="0" /></linearGradient></defs>
    </svg>
  )
}

function GrowthChartCard({ detail, formatValue = compactNumber, primary, primaryLabel, secondary, secondaryLabel, title, valueMode = "total" }: {
  detail: string | ((range: AnalyticsRangeDays, total: number) => string)
  formatValue?: (value: number) => string
  primary: AnalyticsMetricPoint[]
  primaryLabel: string
  secondary?: AnalyticsMetricPoint[]
  secondaryLabel?: string
  title: string
  valueMode?: "latest" | "total"
}) {
  const [range, setRange] = useState<AnalyticsRangeDays>(30)
  const visiblePrimary = analyticsSeriesForRange(primary, range)
  const visibleSecondary = secondary ? analyticsSeriesForRange(secondary, range) : undefined
  const total = visiblePrimary.reduce((sum, point) => sum + point.value, 0)
  const current = visiblePrimary.at(-1)?.value ?? 0
  const detailText = typeof detail === "function" ? detail(range, total) : detail
  return (
    <article className="rounded-xl border border-[#ded6c9] bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3"><p className="text-xs font-bold uppercase tracking-[0.14em] text-[#a36b0e]">{title}</p><ChartRangeControl label={title} onChange={setRange} value={range} /></div>
      <div className="mt-2 flex items-end justify-between gap-4"><p className="text-3xl font-semibold tracking-tight">{formatValue(valueMode === "latest" ? current : total)}</p><p className="pb-1 text-right text-xs leading-5 text-[#746b60]">{detailText}</p></div>
      <MetricChart primary={visiblePrimary} secondary={visibleSecondary} />
      <div className="mt-3 flex flex-wrap gap-4 text-xs font-semibold text-[#655d53]"><span className="inline-flex items-center gap-2"><span className="h-1 w-5 rounded-full bg-[#23412e]" />{primaryLabel}</span>{secondary && secondaryLabel ? <span className="inline-flex items-center gap-2"><span className="h-1 w-5 rounded-full bg-[#d59a31]" />{secondaryLabel}</span> : null}</div>
    </article>
  )
}

function WebsiteTrafficCard({ websites }: { websites: AnalyticsWebsiteRow[] }) {
  const [range, setRange] = useState<AnalyticsRangeDays>(30)
  const rows = [...websites]
    .sort((a, b) => websitePageViewsForRange(b, range) - websitePageViewsForRange(a, range))
    .slice(0, 10)
    .map((row) => ({ label: row.name, value: websitePageViewsForRange(row, range) }))
  return (
    <article className="rounded-xl border border-[#ded6c9] bg-white p-5 shadow-sm md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><p className="text-xs font-bold uppercase tracking-[0.14em] text-[#a36b0e]">Subscriber performance</p><h2 className="mt-1 text-xl font-semibold">Traffic per website</h2></div>
        <div className="flex items-center gap-3"><p className="text-sm text-[#746b60]">Top sites · {range} days</p><ChartRangeControl label="Traffic per website" onChange={setRange} value={range} /></div>
      </div>
      <Bars rows={rows} />
    </article>
  )
}

function SortButton({ children, column, direction, onSort, sortKey }: { children: React.ReactNode; column: SortKey; direction: SortDirection; onSort: (key: SortKey) => void; sortKey: SortKey }) {
  const Icon = sortKey !== column ? ArrowUpDown : direction === "asc" ? ArrowUp : ArrowDown
  return <button className="inline-flex items-center gap-1.5 whitespace-nowrap font-semibold hover:text-[#99650c]" onClick={() => onSort(column)} type="button">{children}<Icon className="size-3.5" /></button>
}

export function PlatformAnalyticsDashboard({ data, usesPreviewData = false }: { data: PlatformAnalyticsData; usesPreviewData?: boolean }) {
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState("ALL")
  const [sortKey, setSortKey] = useState<SortKey>("pageViews")
  const [direction, setDirection] = useState<SortDirection>("desc")

  function sortBy(key: SortKey) {
    if (key === sortKey) setDirection((current) => current === "asc" ? "desc" : "asc")
    else {
      setSortKey(key)
      setDirection(key === "name" || key === "workspace" || key === "domain" || key === "status" ? "asc" : "desc")
    }
  }

  const visibleWebsites = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return data.websiteRows
      .filter((row) => status === "ALL" || row.status === status)
      .filter((row) => !normalized || [row.name, row.workspace, row.owner, row.domain].some((value) => value.toLowerCase().includes(normalized)))
      .sort((a, b) => {
        const aValue = a[sortKey] ?? ""
        const bValue = b[sortKey] ?? ""
        const result = typeof aValue === "number" && typeof bValue === "number"
          ? aValue - bValue
          : String(aValue).localeCompare(String(bValue))
        return direction === "asc" ? result : -result
      })
  }, [data.websiteRows, direction, query, sortKey, status])

  return (
    <div className="min-h-screen bg-[#f6f4ef] text-[#1d211d]">
      <header className="border-b border-[#ddd5c8] bg-[#18231b] text-white">
        <div className="mx-auto flex max-w-[1520px] flex-col gap-5 px-5 py-6 md:px-8 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <Link className="text-sm font-semibold text-[#e2b45d] hover:text-white" href="/admin">PhotoView.io · SuperAdmin</Link>
              {usesPreviewData ? <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.13em] text-white">Sample data</span> : null}
            </div>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">Platform & website analytics</h1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-[#d6d8d2]">See PhotoView activity and traffic across every subscriber website from one operational view.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-bold uppercase tracking-[0.12em] text-[#d6d8d2]">Summary & table</span>
            {ANALYTICS_RANGES.map((days) => <Link className={`rounded-lg px-4 py-2 text-sm font-semibold ${data.rangeDays === days ? "bg-[#e0ad4e] text-[#172019]" : "border border-white/20 bg-white/5 text-white hover:bg-white/10"}`} href={`/admin/analytics?range=${days}`} key={days}>{days} days</Link>)}
            <button className="ml-1 inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/5 px-4 py-2 text-sm font-semibold hover:bg-white/10" onClick={() => downloadCsv(visibleWebsites)} type="button"><Download className="size-4" />Export CSV</button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1520px] space-y-6 px-5 py-7 md:px-8">
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
          <Kpi detail="Distinct visitors across PhotoView and attributed subscriber sites." icon={Users} label="Visitors" value={compactNumber(data.uniqueVisitors)} />
          <Kpi detail="Tracked public page loads during the selected period." icon={Eye} label="Page views" value={compactNumber(data.pageViews)} />
          <Kpi detail="Distinct browsing sessions across public experiences." icon={MousePointerClick} label="Sessions" value={compactNumber(data.sessions)} />
          <Kpi detail="Average engaged time recorded before page exit." icon={Clock3} label="Avg. time" value={duration(data.averageDurationMs)} />
          <Kpi detail="Single-page sessions as a share of all sessions." icon={Activity} label="Bounce rate" value={`${data.bounceRate}%`} />
          <Kpi detail={`${data.liveSubscribers} active or trial subscriber accounts.`} icon={Globe2} label="Live websites" value={compactNumber(data.activeWebsites)} />
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.8fr_0.8fr]">
          <TrafficChartCard data={data.trend} />
          <article className="rounded-xl border border-[#ded6c9] bg-white p-5 shadow-sm md:p-6">
            <div className="flex items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[0.14em] text-[#a36b0e]">Audience</p><h2 className="mt-1 text-xl font-semibold">Device mix</h2></div><MonitorSmartphone className="size-5 text-[#a36b0e]" /></div>
            <Bars rows={data.deviceRows} total={data.pageViews} />
            <div className="mt-7 border-t border-[#eee8dd] pt-5"><h3 className="font-semibold">Browsers</h3><Bars rows={data.browserRows.slice(0, 5)} total={data.pageViews} /></div>
          </article>
        </section>

        <section>
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[0.14em] text-[#a36b0e]">Company growth</p><h2 className="mt-1 text-2xl font-semibold">Growth, revenue, and product adoption</h2></div><p className="max-w-xl text-sm leading-6 text-[#746b60]">The operating signals that show whether PhotoView is attracting, activating, retaining, and economically serving more photographers.</p></div>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            <GrowthChartCard detail={(range) => `New trials in ${range} days`} primary={data.signupTrend} primaryLabel="Trial signups" secondary={data.paidActivationTrend} secondaryLabel="Paid activations" title="Signups" />
            <GrowthChartCard detail={(range) => `Current run rate · ${range}-day view`} formatValue={dollarsFromCents} primary={data.estimatedMrrTrend} primaryLabel="Estimated MRR" title="Revenue growth" valueMode="latest" />
            <GrowthChartCard detail={(range, total) => `${total.toFixed(1)} GB in ${range} days`} formatValue={(value) => `${value.toFixed(1)} GB`} primary={data.uploadTrend} primaryLabel="Original uploads" title="Uploads in GB" />
            <GrowthChartCard detail={(range) => `Created versus published · ${range} days`} primary={data.sitesBuiltTrend} primaryLabel="Sites built" secondary={data.sitesPublishedTrend} secondaryLabel="Sites published" title="Sites built" />
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.35fr_0.65fr]">
          <WebsiteTrafficCard websites={data.websiteRows} />
          <GrowthChartCard detail={(range) => `Cancellation requests in ${range} days`} primary={data.cancellationTrend} primaryLabel="Cancellations" title="Retention watch" />
        </section>

        <section className="rounded-xl border border-[#ded6c9] bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-[#e7e0d4] p-5 md:flex-row md:items-end md:justify-between md:p-6">
            <div><p className="text-xs font-bold uppercase tracking-[0.14em] text-[#a36b0e]">Subscriber websites</p><h2 className="mt-1 text-2xl font-semibold">Traffic by website</h2><p className="mt-1 text-sm text-[#746b60]">Search, filter, and sort websites belonging to current active or trial subscribers. Canceled and deletion-scheduled accounts are excluded.</p></div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <label className="relative"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#81786c]" /><span className="sr-only">Search websites</span><input className="h-10 min-w-64 rounded-lg border border-[#d8d0c3] bg-[#fbfaf7] pl-9 pr-3 text-sm outline-none focus:border-[#9c6b18]" onChange={(event) => setQuery(event.target.value)} placeholder="Search website, owner, or domain" value={query} /></label>
              <label><span className="sr-only">Filter by status</span><select className="h-10 rounded-lg border border-[#d8d0c3] bg-[#fbfaf7] px-3 text-sm font-semibold outline-none focus:border-[#9c6b18]" onChange={(event) => setStatus(event.target.value)} value={status}><option value="ALL">All statuses</option><option value="ACTIVE">Active</option><option value="DRAFT">Draft</option><option value="DISABLED">Disabled</option><option value="BILLING_FAILED">Billing failed</option></select></label>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-[1180px] w-full text-left text-sm">
              <thead className="bg-[#f6f2eb] text-xs uppercase tracking-[0.08em] text-[#675f55]"><tr>
                <th className="px-5 py-3"><SortButton column="name" direction={direction} onSort={sortBy} sortKey={sortKey}>Website</SortButton></th>
                <th className="px-4 py-3"><SortButton column="workspace" direction={direction} onSort={sortBy} sortKey={sortKey}>Subscriber</SortButton></th>
                <th className="px-4 py-3"><SortButton column="status" direction={direction} onSort={sortBy} sortKey={sortKey}>Status</SortButton></th>
                <th className="px-4 py-3 text-right"><SortButton column="pageViews" direction={direction} onSort={sortBy} sortKey={sortKey}>Views</SortButton></th>
                <th className="px-4 py-3 text-right"><SortButton column="visitors" direction={direction} onSort={sortBy} sortKey={sortKey}>Visitors</SortButton></th>
                <th className="px-4 py-3 text-right"><SortButton column="sessions" direction={direction} onSort={sortBy} sortKey={sortKey}>Sessions</SortButton></th>
                <th className="px-4 py-3 text-right"><SortButton column="averageDurationMs" direction={direction} onSort={sortBy} sortKey={sortKey}>Avg. time</SortButton></th>
                <th className="px-4 py-3 text-right"><SortButton column="bounceRate" direction={direction} onSort={sortBy} sortKey={sortKey}>Bounce</SortButton></th>
                <th className="px-4 py-3"><SortButton column="lastVisitAt" direction={direction} onSort={sortBy} sortKey={sortKey}>Last visit</SortButton></th>
              </tr></thead>
              <tbody className="divide-y divide-[#eee8dd]">
                {visibleWebsites.map((row) => <tr className="hover:bg-[#fbf9f5]" key={row.id}>
                  <td className="px-5 py-4"><p className="font-semibold text-[#20241f]">{row.name}</p><a className="mt-1 block max-w-56 truncate text-xs text-[#94610d] hover:underline" href={row.domain === "Not published" ? undefined : `https://${row.domain}`} rel="noreferrer" target="_blank">{row.domain}</a></td>
                  <td className="px-4 py-4"><p className="font-medium">{row.workspace}</p><p className="mt-1 max-w-48 truncate text-xs text-[#7a7165]">{row.owner}</p></td>
                  <td className="px-4 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${row.status === "ACTIVE" ? "bg-emerald-50 text-emerald-700" : row.status === "BILLING_FAILED" ? "bg-red-50 text-red-700" : "bg-[#efebe4] text-[#685f53]"}`}>{metricLabel(row.status)}</span></td>
                  <td className="px-4 py-4 text-right font-semibold">{compactNumber(row.pageViews)}</td>
                  <td className="px-4 py-4 text-right">{compactNumber(row.visitors)}</td>
                  <td className="px-4 py-4 text-right">{compactNumber(row.sessions)}</td>
                  <td className="px-4 py-4 text-right">{duration(row.averageDurationMs)}</td>
                  <td className="px-4 py-4 text-right">{row.bounceRate}%</td>
                  <td className="px-4 py-4 text-[#6f675c]">{dateLabel(row.lastVisitAt)}</td>
                </tr>)}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e7e0d4] px-5 py-4 text-xs text-[#746b60]"><span>Showing {visibleWebsites.length} of {data.websiteRows.length} websites</span><span>{compactNumber(data.unattributedPageViews)} historical page views are not yet tied to a subscriber website.</span></div>
        </section>

        <section className="grid gap-6 lg:grid-cols-3">
          <article className="rounded-xl border border-[#ded6c9] bg-white p-5 shadow-sm"><p className="text-xs font-bold uppercase tracking-[0.14em] text-[#a36b0e]">Acquisition</p><h2 className="mt-1 text-xl font-semibold">Top referrers</h2><Bars rows={data.referrerRows} /></article>
          <article className="rounded-xl border border-[#ded6c9] bg-white p-5 shadow-sm"><p className="text-xs font-bold uppercase tracking-[0.14em] text-[#a36b0e]">Content</p><h2 className="mt-1 text-xl font-semibold">Most viewed pages</h2><Bars rows={data.topPageRows} /></article>
          <article className="rounded-xl border border-[#ded6c9] bg-white p-5 shadow-sm"><div className="flex items-start justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.14em] text-[#a36b0e]">Outcomes</p><h2 className="mt-1 text-xl font-semibold">Conversion activity</h2></div><BarChart3 className="size-5 text-[#a36b0e]" /></div><Bars rows={data.conversionRows.map((row) => ({ ...row, label: metricLabel(row.label) }))} /></article>
        </section>

        <aside className="rounded-xl border border-[#d6c8ae] bg-[#fff8e9] px-5 py-4 text-sm leading-6 text-[#5e4a28]">
          <strong>Analytics note:</strong> Website-level traffic is attributed from the deployment date forward. Historical platform totals remain available, while older visits that cannot be assigned confidently stay labeled as unattributed rather than being guessed.
        </aside>
      </main>
    </div>
  )
}
