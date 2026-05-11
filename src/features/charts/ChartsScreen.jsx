import { useState, useMemo } from 'react'
import {
  ResponsiveContainer, LineChart, Line, BarChart, Bar,
  ComposedChart, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from 'recharts'
import { useAppState } from '../../state/AppContext.jsx'
import { formatDateShort } from '../../utils/dates.js'
import {
  DATE_RANGES, filterByDateRange,
  computeVolumeOverTime, computeBandVolumeByColor,
  computeRpeAndPain, computeSessionsPerWeek, computePainVsVolume,
} from '../../utils/charts.js'
import { BAND_COLORS } from '../../state/reducer.js'

// ─── Shared chart config ──────────────────────────────────────────────────────

const BAND_HEX = {
  yellow: '#fde047', red: '#ef4444', green: '#22c55e',
  blue: '#3b82f6', black: '#6b7280', silver: '#9ca3af',
}

const C = {
  sky: '#38bdf8',
  indigo: '#818cf8',
  orange: '#fb923c',
  grid: '#374151',
  axis: '#9ca3af',
  tooltipBg: '#1f2937',
  tooltipBorder: '#374151',
}

function shortDate(dateStr) {
  return formatDateShort(dateStr)
}

const TOOLTIP_STYLE = {
  backgroundColor: C.tooltipBg,
  border: `1px solid ${C.tooltipBorder}`,
  borderRadius: 8,
  fontSize: 12,
  color: '#f3f4f6',
}

function EmptyState({ message }) {
  return (
    <div className="flex h-32 items-center justify-center rounded-xl border border-dashed border-gray-600 text-sm text-gray-500">
      {message}
    </div>
  )
}

// ─── Activity chart (sessions per week) ──────────────────────────────────────

function ActivityChart({ data }) {
  if (!data.length) return <EmptyState message="Log sessions to see weekly activity" />
  return (
    <ResponsiveContainer width="100%" height={160}>
      <BarChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={C.grid} vertical={false} />
        <XAxis dataKey="weekStart" tickFormatter={shortDate} tick={{ fill: C.axis, fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis allowDecimals={false} tick={{ fill: C.axis, fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v) => [v, 'Sessions']} labelFormatter={shortDate} />
        <Bar dataKey="count" fill={C.sky} radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}

// ─── RPE + Pain dual-line chart ───────────────────────────────────────────────

function RpePainChart({ data }) {
  if (data.length < 2) return <EmptyState message="Log at least 2 sessions with a reflection to see trends" />
  return (
    <ResponsiveContainer width="100%" height={180}>
      <LineChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={C.grid} vertical={false} />
        <XAxis dataKey="date" tickFormatter={shortDate} tick={{ fill: C.axis, fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis domain={[0, 10]} ticks={[0, 5, 10]} tick={{ fill: C.axis, fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip contentStyle={TOOLTIP_STYLE} labelFormatter={shortDate} />
        <Legend wrapperStyle={{ fontSize: 12, color: C.axis }} />
        <Line type="monotone" dataKey="rpe" name="Effort (RPE)" stroke={C.indigo} strokeWidth={2} dot={{ r: 3 }} activeDot={{ r: 5 }} connectNulls />
        <Line type="monotone" dataKey="pain" name="Pain" stroke={C.orange} strokeWidth={2} dot={{ r: 3 }} activeDot={{ r: 5 }} connectNulls />
      </LineChart>
    </ResponsiveContainer>
  )
}

// ─── Volume over time ─────────────────────────────────────────────────────────

function VolumeChart({ data, trackingType, exerciseName }) {
  if (!data.length) return <EmptyState message={`No sessions with ${exerciseName} yet`} />
  if (data.length < 2) return <EmptyState message={`Log at least 2 ${exerciseName} sessions to see a trend`} />

  if (trackingType === 'band') {
    return (
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={C.grid} vertical={false} />
          <XAxis dataKey="date" tickFormatter={shortDate} tick={{ fill: C.axis, fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: C.axis, fontSize: 11 }} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={TOOLTIP_STYLE} labelFormatter={shortDate} />
          <Legend wrapperStyle={{ fontSize: 11, color: C.axis }} />
          {BAND_COLORS.map((color) => (
            <Bar key={color} dataKey={color} stackId="band" fill={BAND_HEX[color]} name={color} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    )
  }

  const unit = trackingType === 'weight' ? 'lbs' : trackingType === 'time' ? 'sec' : 'reps'
  return (
    <ResponsiveContainer width="100%" height={180}>
      <LineChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={C.grid} vertical={false} />
        <XAxis dataKey="date" tickFormatter={shortDate} tick={{ fill: C.axis, fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: C.axis, fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip contentStyle={TOOLTIP_STYLE} labelFormatter={shortDate} formatter={(v) => [`${v} ${unit}`, 'Volume']} />
        <Line type="monotone" dataKey="volume" name="Volume" stroke={C.sky} strokeWidth={2} dot={{ r: 3 }} activeDot={{ r: 5 }} />
      </LineChart>
    </ResponsiveContainer>
  )
}

// ─── Pain vs Volume (recovery chart) ─────────────────────────────────────────

function PainVsVolumeChart({ data, trackingType }) {
  if (data.length < 2) return <EmptyState message="Log at least 2 sessions of this exercise to see recovery trend" />
  const unit = trackingType === 'weight' ? 'lbs' : trackingType === 'time' ? 'sec' : 'reps'
  return (
    <ResponsiveContainer width="100%" height={200}>
      <ComposedChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={C.grid} vertical={false} />
        <XAxis dataKey="date" tickFormatter={shortDate} tick={{ fill: C.axis, fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis yAxisId="vol" tick={{ fill: C.axis, fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis yAxisId="pain" orientation="right" domain={[0, 10]} tick={{ fill: C.axis, fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip contentStyle={TOOLTIP_STYLE} labelFormatter={shortDate} formatter={(v, name) => name === 'Pain' ? [`${v}/10`, name] : [`${v} ${unit}`, name]} />
        <Legend wrapperStyle={{ fontSize: 12, color: C.axis }} />
        <Bar yAxisId="vol" dataKey="volume" name="Volume" fill={C.sky} opacity={0.7} radius={[3, 3, 0, 0]} />
        <Line yAxisId="pain" type="monotone" dataKey="pain" name="Pain" stroke={C.orange} strokeWidth={2} dot={{ r: 3 }} activeDot={{ r: 5 }} connectNulls />
      </ComposedChart>
    </ResponsiveContainer>
  )
}

// ─── Section wrapper ──────────────────────────────────────────────────────────

function Section({ title, children }) {
  return (
    <section className="rounded-xl bg-gray-800 p-4 shadow-sm">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-400">{title}</h2>
      {children}
    </section>
  )
}

// ─── Main screen ──────────────────────────────────────────────────────────────

export default function ChartsScreen({ darkModeToggle }) {
  const { state } = useAppState()
  const { sessions, exercises } = state.data

  const [dateRange, setDateRange] = useState(DATE_RANGES[1]) // default 12 weeks
  const [selectedExId, setSelectedExId] = useState(exercises[0]?.id ?? '')

  const filteredSessions = useMemo(
    () => filterByDateRange(sessions, dateRange.weeks),
    [sessions, dateRange.weeks]
  )

  const selectedEx = exercises.find((ex) => ex.id === selectedExId)

  const activityData = useMemo(() => computeSessionsPerWeek(filteredSessions), [filteredSessions])
  const rpePainData = useMemo(() => computeRpeAndPain(filteredSessions), [filteredSessions])

  const volumeData = useMemo(() => {
    if (!selectedEx) return []
    return selectedEx.trackingType === 'band'
      ? computeBandVolumeByColor(filteredSessions, selectedEx.id)
      : computeVolumeOverTime(filteredSessions, selectedEx.id, selectedEx.trackingType)
  }, [filteredSessions, selectedEx])

  const painVsVolumeData = useMemo(() => {
    if (!selectedEx) return []
    return computePainVsVolume(filteredSessions, selectedEx.id, selectedEx.trackingType)
  }, [filteredSessions, selectedEx])

  return (
    <div className="flex min-h-screen flex-col bg-gray-900 pb-20">
      <header className="sticky top-0 z-10 bg-gray-800 px-4 py-4 shadow-sm">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-100">Charts</h1>
          {darkModeToggle}
        </div>
        {/* Date range */}
        <div className="mt-3 flex gap-2" role="group" aria-label="Date range">
          {DATE_RANGES.map((r) => (
            <button
              key={r.label}
              onClick={() => setDateRange(r)}
              aria-pressed={dateRange === r}
              className={`min-h-[36px] rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                dateRange === r
                  ? 'bg-sky-900 text-sky-300'
                  : 'text-gray-400 hover:bg-gray-700'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </header>

      <main className="flex-1 space-y-4 px-4 py-4">
        <Section title="Weekly activity">
          <ActivityChart data={activityData} />
        </Section>

        <Section title="Effort & pain trends">
          <RpePainChart data={rpePainData} />
        </Section>

        {/* Per-exercise section */}
        {exercises.length > 0 && (
          <>
            <div>
              <label htmlFor="chart-exercise" className="mb-1 block text-xs font-medium text-gray-400">
                Exercise
              </label>
              <select
                id="chart-exercise"
                value={selectedExId}
                onChange={(e) => setSelectedExId(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-gray-600 bg-gray-800 px-3 py-2 text-sm text-gray-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                {exercises.map((ex) => (
                  <option key={ex.id} value={ex.id}>
                    {ex.name}{ex.archived ? ' (archived)' : ''}
                  </option>
                ))}
              </select>
            </div>

            {selectedEx && (
              <>
                <Section title={`${selectedEx.name} — volume`}>
                  <VolumeChart
                    data={volumeData}
                    trackingType={selectedEx.trackingType}
                    exerciseName={selectedEx.name}
                  />
                </Section>

                <Section title={`${selectedEx.name} — pain vs volume`}>
                  <p className="mb-2 text-xs text-gray-400">
                    Volume bars up + pain line down = recovering well
                  </p>
                  <PainVsVolumeChart
                    data={painVsVolumeData}
                    trackingType={selectedEx.trackingType}
                  />
                </Section>
              </>
            )}
          </>
        )}

        {exercises.length === 0 && (
          <EmptyState message="Add exercises and log sessions to see charts" />
        )}
      </main>
    </div>
  )
}
