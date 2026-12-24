import React, { useMemo } from 'react';
import {
  Activity,
  ArrowRight,
  BookOpen,
  Calculator,
  Cloud,
  Compass,
  FolderKanban,
  Layers,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge } from '../components/common/Badge';
import { useCloudWise } from '../context/CloudWiseContext';
import { formatINR } from '../data/pricing';
import { calculateCostComparison } from '../utils/costCalculator';

const BAR_COLORS: Record<string, string> = {
  IaaS: '#3b82f6',
  PaaS: '#7c3aed',
  SaaS: '#0ea5e9',
};

export const Dashboard: React.FC = () => {
  const {
    setActiveSection,
    advisorRecommendation,
    calculatorInput,
    hasActiveScenario,
    savedReports,
    latestSimulation,
  } = useCloudWise();

  const comparison = useMemo(() => calculateCostComparison(calculatorInput), [calculatorInput]);

  const chartData = [
    { name: 'IaaS', cost: comparison.iaas.monthlyTotal },
    { name: 'PaaS', cost: comparison.paas.monthlyTotal },
    { name: 'SaaS', cost: comparison.saas.monthlyTotal },
  ];

  const quickActions = [
    {
      title: 'Find My Cloud Model',
      description: 'Answer 7 quick questions to pick IaaS, PaaS, or SaaS and deployment type.',
      icon: Compass,
      color: 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400',
      action: () => setActiveSection('advisor'),
    },
    {
      title: 'Calculate Cloud Cost',
      description: 'Compare monthly and annual estimates using the fictional ABES Cloud rate card.',
      icon: Calculator,
      color: 'bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400',
      action: () => setActiveSection('calculator'),
    },
    {
      title: 'Run 24-Hour Simulation',
      description: 'Watch auto-scaling adjust virtual machines across traffic spikes and quiet hours.',
      icon: Activity,
      color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400',
      action: () => setActiveSection('autoscaling'),
    },
    {
      title: 'Explore Cloud Concepts',
      description: 'Study NIST characteristics, diagrams, flashcards, and take a 5-question quiz.',
      icon: BookOpen,
      color: 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400',
      action: () => setActiveSection('concepts'),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <Badge variant="blue" className="mb-3">
              <Cloud className="h-3.5 w-3.5" />
              Educational Cloud Advisor · Fictional ABES Cloud
            </Badge>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Welcome to CloudWise
            </h1>
            <p className="mt-2 text-base text-slate-600 dark:text-slate-400 sm:text-lg">
              Make smarter cloud decisions with ABES Cloud.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              Compare service models (IaaS, PaaS, SaaS), evaluate deployment strategies, estimate
              monthly costs, and simulate 24-hour auto-scaling—all in your browser with deterministic
              educational formulas.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setActiveSection('advisor')}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              Start Advisor
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              onClick={() => setActiveSection('calculator')}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Open Cost Calculator
            </button>
          </div>
        </div>
      </section>

      {/* Onboarding Banner vs Live KPI Summary */}
      {!hasActiveScenario && savedReports.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-blue-300 bg-blue-50/60 p-6 dark:border-blue-800 dark:bg-blue-950/30">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Sparkles className="h-5 w-5" />
            </div>
            <div className="space-y-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Get Started with Your First Cloud Scenario
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                You haven&apos;t created or saved a cloud scenario yet. Follow these three quick
                steps to see personalized recommendations and live cost summaries here:
              </p>
              <ol className="list-inside list-decimal space-y-1 text-sm text-slate-700 dark:text-slate-300">
                <li>
                  Open <strong className="font-semibold">Cloud Model Advisor</strong> to answer 7
                  simple questions about your project.
                </li>
                <li>
                  Click <strong className="font-semibold">Calculate Estimated Cost</strong> to
                  transfer your model into the ABES Cloud calculator.
                </li>
                <li>
                  Save your report or run the{' '}
                  <strong className="font-semibold">24-Hour Auto-Scaling Simulator</strong> to track
                  performance here.
                </li>
              </ol>
            </div>
          </div>
        </section>
      ) : (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>Saved Scenarios</span>
              <FolderKanban className="h-4 w-4 text-blue-500" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
              {savedReports.length}
            </p>
            <p className="mt-1 text-xs text-slate-500">Stored in LocalStorage</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>Est. Monthly Cost</span>
              <Calculator className="h-4 w-4 text-violet-500" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
              {formatINR(comparison.selected.monthlyTotal)}
            </p>
            <p className="mt-1 truncate text-xs text-slate-500">
              {calculatorInput.scenarioName || 'Current scenario'}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>Recommended Service</span>
              <Layers className="h-4 w-4 text-blue-600" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
              {advisorRecommendation
                ? advisorRecommendation.recommendedServiceModel
                : calculatorInput.serviceModel}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {advisorRecommendation
                ? `${advisorRecommendation.serviceConfidence}% advisor match`
                : 'Selected in calculator'}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>Deployment Model</span>
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
              {advisorRecommendation
                ? advisorRecommendation.recommendedDeploymentModel
                : calculatorInput.deploymentModel}
            </p>
            <p className="mt-1 text-xs text-slate-500">Separate from service model</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>Latest Simulation</span>
              <Activity className="h-4 w-4 text-amber-500" />
            </div>
            <p className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
              {latestSimulation ? `${formatINR(latestSimulation.total24hCost)} / 24h` : 'Not run yet'}
            </p>
            <p className="mt-1 truncate text-xs text-slate-500">
              {latestSimulation ? latestSimulation.profileName : 'Open Auto-Scaling tab'}
            </p>
          </div>
        </section>
      )}

      {/* Quick Actions */}
      <section>
        <h2 className="mb-3 text-lg font-bold text-slate-900 dark:text-white">Quick Actions</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {quickActions.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.title}
                onClick={card.action}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-700"
              >
                <div>
                  <div
                    className={`mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl ${card.color}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-bold text-slate-900 dark:text-white">{card.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                    {card.description}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 transition group-hover:translate-x-0.5 dark:text-blue-400">
                  Launch tool <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Overview Chart & Key Concepts Reminder */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Estimated Monthly Cost Overview
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Sample comparison across IaaS, PaaS, and SaaS under current calculator assumptions
                ({calculatorInput.deploymentModel} Cloud)
              </p>
            </div>
            <Badge variant="violet">Fictional ABES Cloud ₹</Badge>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.25} />
                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 12 }} />
                <YAxis
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  tickFormatter={(v) => `₹${v}`}
                />
                <Tooltip
                  formatter={(value: number) => [formatINR(value), 'Est. Monthly Cost']}
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid #cbd5e1',
                  }}
                />
                <Bar dataKey="cost" radius={[8, 8, 0, 0]} maxBarSize={72}>
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={BAR_COLORS[entry.name] || '#3b82f6'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div>
            <Badge variant="emerald" className="mb-3">
              Key Concept
            </Badge>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Service vs. Deployment Model
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              In cloud computing, <strong>what you rent</strong> and{' '}
              <strong>who shares the hardware</strong> are separate decisions:
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
              <li className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                <strong className="text-blue-600 dark:text-blue-400">Service Models:</strong> IaaS,
                PaaS, SaaS (responsibility split)
              </li>
              <li className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                <strong className="text-violet-600 dark:text-violet-400">Deployment Models:</strong>{' '}
                Public, Private, Hybrid, Community (ownership &amp; access)
              </li>
            </ul>
          </div>
          <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
            Example: You can run IaaS on a Public Cloud, Private Cloud, or Hybrid Cloud depending on
            compliance and workload needs.
          </p>
        </div>
      </section>
    </div>
  );
};
