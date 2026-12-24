import React, { useEffect, useMemo, useState } from 'react';
import {
  Download,
  FastForward,
  Info,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge } from '../components/common/Badge';
import { SectionHeader } from '../components/common/SectionHeader';
import { useCloudWise } from '../context/CloudWiseContext';
import { COMPUTE_OPTIONS, formatINR } from '../data/pricing';
import { WORKLOAD_PROFILES } from '../data/workloads';
import type { AutoScalingConfig, ComputeResourceId, WorkloadProfileId } from '../types';
import {
  DEFAULT_AUTOSCALING_CONFIG,
  runAutoScalingSimulation,
} from '../utils/autoScaling';
import { exportSimulationCsv } from '../utils/csvExport';

export const AutoScalingSimulator: React.FC = () => {
  const { setLatestSimulation, showToast } = useCloudWise();
  const [config, setConfig] = useState<AutoScalingConfig>(DEFAULT_AUTOSCALING_CONFIG);
  const [visibleHour, setVisibleHour] = useState<number>(23); // 0..23
  const [isPlaying, setIsPlaying] = useState(false);

  const summary = useMemo(() => runAutoScalingSimulation(config), [config]);
  const activeProfile = WORKLOAD_PROFILES.find((p) => p.id === config.workloadProfileId);

  const visibleSteps = useMemo(
    () => summary.steps.slice(0, visibleHour + 1),
    [summary.steps, visibleHour]
  );

  // Sync latest completed simulation into context for Dashboard/Reports
  useEffect(() => {
    setLatestSimulation({
      profileName: activeProfile?.name ?? 'Custom Workload',
      total24hCost: summary.total24hCost,
      fixed24hCost: summary.fixed24hCost,
      scaleOutCount: summary.scaleOutCount,
      scaleInCount: summary.scaleInCount,
      peakInstances: summary.peakInstances,
      costDifference: summary.costDifference,
      percentageSavings: summary.percentageSavings,
      completedAt: new Date().toISOString(),
    });
  }, [summary, activeProfile?.name, setLatestSimulation]);

  // Playback timer
  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setVisibleHour((prev) => {
        if (prev >= 23) {
          setIsPlaying(false);
          return 23;
        }
        return prev + 1;
      });
    }, 320);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const handleStart = () => {
    if (visibleHour >= 23) setVisibleHour(0);
    setIsPlaying(true);
  };

  const handlePause = () => setIsPlaying(false);

  const handleReset = () => {
    setIsPlaying(false);
    setVisibleHour(0);
  };

  const handleRunFull = () => {
    setIsPlaying(false);
    setVisibleHour(23);
  };

  const updateConfig = <K extends keyof AutoScalingConfig>(
    key: K,
    value: AutoScalingConfig[K]
  ) => {
    setIsPlaying(false);
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  const updateCustomDemand = (hour: number, raw: string) => {
    const val = Math.max(0, Math.min(1000, Number(raw) || 0));
    setConfig((prev) => {
      const next = [...prev.customDemand];
      next[hour] = val;
      return { ...prev, customDemand: next };
    });
  };

  const handleExport = () => {
    exportSimulationCsv(activeProfile?.name ?? 'custom', summary);
    showToast('success', 'Simulation results CSV downloaded.');
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        badge="Local Deterministic Simulation"
        title="24-Hour Auto-Scaling Simulator"
        subtitle="See how automatic scaling responds to changing hourly demand while respecting thresholds, min/max limits, and cooldown periods."
        actions={
          <>
            {!isPlaying ? (
              <button
                onClick={handleStart}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700"
              >
                <Play className="h-3.5 w-3.5" /> Start Simulation
              </button>
            ) : (
              <button
                onClick={handlePause}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-amber-600"
              >
                <Pause className="h-3.5 w-3.5" /> Pause
              </button>
            )}
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>
            <button
              onClick={handleRunFull}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <FastForward className="h-3.5 w-3.5" /> Run Full 24 Hours
            </button>
            <button
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <Download className="h-3.5 w-3.5" /> Export CSV
            </button>
          </>
        }
      />

      <div className="flex items-start gap-2.5 rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-xs text-blue-900 dark:border-blue-800/60 dark:bg-blue-950/30 dark:text-blue-200">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
        <p>
          <strong>Educational Model:</strong> Simulated CPU utilization ={' '}
          <code className="font-mono">min(100, demand ÷ (activeInstances × 100) × 100)</code>. No
          real cloud infrastructure is launched. Costs use the fictional ABES Cloud VM rate card.
        </p>
      </div>

      {/* Controls Panel */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Workload Profile
            </label>
            <select
              value={config.workloadProfileId}
              onChange={(e) =>
                updateConfig('workloadProfileId', e.target.value as WorkloadProfileId)
              }
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              {WORKLOAD_PROFILES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <p className="mt-1 text-[11px] text-slate-500">{activeProfile?.description}</p>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              VM Type (ABES Cloud)
            </label>
            <select
              value={config.vmResource}
              onChange={(e) => updateConfig('vmResource', e.target.value as ComputeResourceId)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              {COMPUTE_OPTIONS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} (₹{c.hourlyRate}/hr)
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <SmallNumber
              label="Initial"
              value={config.initialInstances}
              min={1}
              max={20}
              onChange={(v) => updateConfig('initialInstances', v)}
            />
            <SmallNumber
              label="Min"
              value={config.minInstances}
              min={1}
              max={20}
              onChange={(v) => updateConfig('minInstances', v)}
            />
            <SmallNumber
              label="Max"
              value={config.maxInstances}
              min={1}
              max={20}
              onChange={(v) => updateConfig('maxInstances', v)}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <SmallNumber
              label="Step (+/−)"
              value={config.scalingIncrement}
              min={1}
              max={5}
              onChange={(v) => updateConfig('scalingIncrement', v)}
            />
            <SmallNumber
              label="Fixed Base"
              value={config.baselineFixedInstances}
              min={1}
              max={20}
              onChange={(v) => updateConfig('baselineFixedInstances', v)}
            />
          </div>

          <SmallNumber
            label="Scale-Out CPU Threshold (%)"
            value={config.scaleOutThreshold}
            min={20}
            max={100}
            onChange={(v) => updateConfig('scaleOutThreshold', v)}
          />
          <SmallNumber
            label="Scale-In CPU Threshold (%)"
            value={config.scaleInThreshold}
            min={5}
            max={90}
            onChange={(v) => updateConfig('scaleInThreshold', v)}
          />
          <SmallNumber
            label="Cooldown Period (minutes)"
            value={config.cooldownMinutes}
            min={0}
            max={240}
            onChange={(v) => updateConfig('cooldownMinutes', v)}
          />
          <div className="flex flex-col justify-center rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-800/60">
            <span className="text-[11px] font-medium text-slate-500">Simulation Progress</span>
            <span className="font-mono text-sm font-bold text-slate-900 dark:text-white">
              Hour {String(visibleHour).padStart(2, '0')}:00 / 23:00
            </span>
          </div>
        </div>

        {/* Custom Workload Editor */}
        {config.workloadProfileId === 'custom' && (
          <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800">
            <p className="mb-2 text-xs font-bold text-slate-800 dark:text-slate-200">
              Custom Hourly Demand Editor (00:00 – 23:00)
            </p>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-12">
              {config.customDemand.map((val, hour) => (
                <div key={hour}>
                  <label className="block text-[10px] font-mono text-slate-500">
                    {String(hour).padStart(2, '0')}:00
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={1000}
                    value={val}
                    onChange={(e) => updateCustomDemand(hour, e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-1.5 py-1 text-xs font-mono dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Summary KPI Cards */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KpiCard
          label="Auto-Scaling 24h Cost"
          value={formatINR(summary.total24hCost)}
          sub={`${summary.totalInstanceHours} instance-hours`}
        />
        <KpiCard
          label={`Fixed Baseline (${summary.fixedBaselineInstances} VM)`}
          value={formatINR(summary.fixed24hCost)}
          sub={`24 × ${summary.fixedBaselineInstances} × ₹${summary.hourlyRate}/hr`}
        />
        <KpiCard
          label={summary.isAutoScalingCheaper ? 'Estimated Savings' : 'Extra Cost vs Fixed'}
          value={
            summary.percentageSavings !== null
              ? `${summary.costDifference >= 0 ? '' : '+'}${formatINR(
                  Math.abs(summary.costDifference)
                )} (${Math.abs(summary.percentageSavings)}%)`
              : 'N/A'
          }
          highlight={summary.isAutoScalingCheaper ? 'emerald' : 'amber'}
          sub={
            summary.isAutoScalingCheaper
              ? 'Auto-scaling cost less'
              : 'Fixed baseline cost less or equal'
          }
        />
        <KpiCard
          label="Scaling Events & Peak"
          value={`+${summary.scaleOutCount} / −${summary.scaleInCount}`}
          sub={`Peak ${summary.peakInstances} VM · Demand @ ${String(
            summary.peakWorkloadHour
          ).padStart(2, '0')}:00`}
        />
      </section>

      {/* Charts */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="mb-1 text-sm font-bold text-slate-900 dark:text-white">
            Estimated CPU Utilization (%)
          </h3>
          <p className="mb-3 text-xs text-slate-500">
            Dashed lines show scale-out ({config.scaleOutThreshold}%) and scale-in (
            {config.scaleInThreshold}%) thresholds
          </p>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={visibleSteps}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.25} />
                <XAxis dataKey="label" tick={{ fill: '#64748b', fontSize: 10 }} />
                <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} />
                <Tooltip formatter={(val: number) => [`${val}%`, 'Est. CPU']} />
                <ReferenceLine
                  y={config.scaleOutThreshold}
                  stroke="#ef4444"
                  strokeDasharray="4 4"
                />
                <ReferenceLine
                  y={config.scaleInThreshold}
                  stroke="#10b981"
                  strokeDasharray="4 4"
                />
                <Line
                  type="monotone"
                  dataKey="cpuUtilization"
                  stroke="#3b82f6"
                  strokeWidth={2.5}
                  dot={{ r: 2.5 }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="mb-1 text-sm font-bold text-slate-900 dark:text-white">
            Active Instance Count
          </h3>
          <p className="mb-3 text-xs text-slate-500">
            Clamped between min ({config.minInstances}) and max ({config.maxInstances}) instances
          </p>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={visibleSteps}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.25} />
                <XAxis dataKey="label" tick={{ fill: '#64748b', fontSize: 10 }} />
                <YAxis allowDecimals={false} tick={{ fill: '#64748b', fontSize: 11 }} />
                <Tooltip />
                <Line
                  type="stepAfter"
                  dataKey="activeInstances"
                  name="Active Instances"
                  stroke="#7c3aed"
                  strokeWidth={2.5}
                  dot={{ r: 2.5 }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-2">
          <h3 className="mb-1 text-sm font-bold text-slate-900 dark:text-white">
            Hourly Compute Cost: Auto-Scaling vs. Fixed Baseline
          </h3>
          <p className="mb-3 text-xs text-slate-500">
            Blue bars show auto-scaled hourly spend; amber line shows fixed {summary.fixedBaselineInstances}-VM baseline
          </p>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={visibleSteps}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.25} />
                <XAxis dataKey="label" tick={{ fill: '#64748b', fontSize: 10 }} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} tickFormatter={(v) => `₹${v}`} />
                <Tooltip formatter={(val: number) => [formatINR(val), 'Cost']} />
                <Bar
                  dataKey="hourlyCost"
                  name="Auto-Scaling Cost"
                  fill="#0ea5e9"
                  radius={[4, 4, 0, 0]}
                  isAnimationActive={false}
                />
                <ReferenceLine
                  y={summary.fixedBaselineInstances * summary.hourlyRate}
                  stroke="#f59e0b"
                  strokeWidth={2}
                  strokeDasharray="5 3"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Hourly Breakdown Table */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h3 className="mb-3 text-base font-bold text-slate-900 dark:text-white">
          24-Hour Inspection Table
        </h3>
        <div className="max-h-96 overflow-auto">
          <table className="w-full min-w-[700px] border-collapse text-left text-xs">
            <thead className="sticky top-0 bg-slate-50 dark:bg-slate-800">
              <tr className="border-b border-slate-200 dark:border-slate-700">
                <th className="p-2.5 font-semibold">Hour</th>
                <th className="p-2.5 text-right font-semibold">Demand</th>
                <th className="p-2.5 text-right font-semibold">Est. CPU</th>
                <th className="p-2.5 text-right font-semibold">Instances</th>
                <th className="p-2.5 font-semibold">Action</th>
                <th className="p-2.5 text-right font-semibold">Hourly Cost</th>
                <th className="p-2.5 font-semibold">Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {visibleSteps.map((s) => (
                <tr key={s.hour} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="p-2.5 font-mono font-semibold">{s.label}</td>
                  <td className="p-2.5 text-right font-mono">{s.demand}</td>
                  <td className="p-2.5 text-right font-mono">{s.cpuUtilization}%</td>
                  <td className="p-2.5 text-right font-mono font-bold">{s.activeInstances}</td>
                  <td className="p-2.5">
                    <Badge
                      variant={
                        s.scalingAction === 'Scale Out'
                          ? 'rose'
                          : s.scalingAction === 'Scale In'
                            ? 'emerald'
                            : s.scalingAction === 'Cooldown'
                              ? 'amber'
                              : 'slate'
                      }
                    >
                      {s.scalingAction}
                    </Badge>
                  </td>
                  <td className="p-2.5 text-right font-mono">{formatINR(s.hourlyCost)}</td>
                  <td className="p-2.5 text-slate-600 dark:text-slate-400">{s.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

function SmallNumber({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (val: number) => void;
}) {
  return (
    <div>
      <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
        {label}
      </label>
      <input
        type="number"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-sm font-mono dark:border-slate-700 dark:bg-slate-800"
      />
    </div>
  );
}

function KpiCard({
  label,
  value,
  sub,
  highlight,
}: {
  label: string;
  value: string;
  sub: string;
  highlight?: 'emerald' | 'amber';
}) {
  const valueClass =
    highlight === 'emerald'
      ? 'text-emerald-600 dark:text-emerald-400'
      : highlight === 'amber'
        ? 'text-amber-600 dark:text-amber-400'
        : 'text-slate-900 dark:text-white';
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className={`mt-1 text-xl font-extrabold ${valueClass}`}>{value}</p>
      <p className="mt-1 text-[11px] text-slate-500">{sub}</p>
    </div>
  );
}
