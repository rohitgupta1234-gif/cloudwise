import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookmarkPlus,
  Download,
  Info,
  RotateCcw,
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
import { SectionHeader } from '../components/common/SectionHeader';
import { useCloudWise } from '../context/CloudWiseContext';
import {
  ABES_CLOUD_PRICING,
  COMPUTE_OPTIONS,
  STORAGE_OPTIONS,
  formatINR,
} from '../data/pricing';
import type { ComputeResourceId, DeploymentModel, ServiceModel, StorageTypeId } from '../types';
import {
  calculateCostComparison,
  DEFAULT_CALCULATOR_INPUT,
} from '../utils/costCalculator';
import { exportCostReportCsv } from '../utils/csvExport';

const MODEL_COLORS: Record<ServiceModel, string> = {
  IaaS: '#3b82f6',
  PaaS: '#7c3aed',
  SaaS: '#0ea5e9',
};

export const CostCalculator: React.FC = () => {
  const {
    calculatorInput,
    setCalculatorInput,
    setHasActiveScenario,
    addReport,
    advisorRecommendation,
    latestSimulation,
    showToast,
  } = useCloudWise();

  const [showRateCard, setShowRateCard] = useState(false);

  const comparison = useMemo(
    () => calculateCostComparison(calculatorInput),
    [calculatorInput]
  );

  const chartData = [
    { name: 'IaaS', monthly: comparison.iaas.monthlyTotal },
    { name: 'PaaS', monthly: comparison.paas.monthlyTotal },
    { name: 'SaaS', monthly: comparison.saas.monthlyTotal },
  ];

  const updateField = <K extends keyof typeof calculatorInput>(
    key: K,
    value: (typeof calculatorInput)[K]
  ) => {
    setHasActiveScenario(true);
    setCalculatorInput((prev) => ({ ...prev, [key]: value }));
  };

  const handleNumberChange = (
    key:
      | 'instances'
      | 'hoursPerDay'
      | 'daysPerMonth'
      | 'storageGB'
      | 'dataTransferGB'
      | 'saasUsers'
      | 'privateFixedCost'
      | 'communitySharedCost'
      | 'hybridPublicComputePct'
      | 'hybridPublicStoragePct',
    raw: string
  ) => {
    const parsed = raw === '' ? 0 : Number(raw);
    updateField(key, Number.isNaN(parsed) ? 0 : parsed);
  };

  const handleSaveReport = () => {
    if (comparison.validationErrors.length > 0) {
      showToast('error', 'Please fix validation errors before saving.');
      return;
    }
    const name = calculatorInput.scenarioName.trim() || `${calculatorInput.serviceModel} Scenario`;
    addReport({
      name,
      serviceModel: calculatorInput.serviceModel,
      deploymentModel: calculatorInput.deploymentModel,
      estimatedMonthlyCost: comparison.selected.monthlyTotal,
      costComparison: {
        iaas: comparison.iaas.monthlyTotal,
        paas: comparison.paas.monthlyTotal,
        saas: comparison.saas.monthlyTotal,
        cheapest: comparison.cheapestModel,
      },
      calculatorInput: { ...calculatorInput },
      advisorSummary: advisorRecommendation?.serviceSummary,
      simulationSummary: latestSimulation
        ? {
            profileName: latestSimulation.profileName,
            total24hCost: latestSimulation.total24hCost,
            fixed24hCost: latestSimulation.fixed24hCost,
            scaleOutCount: latestSimulation.scaleOutCount,
            scaleInCount: latestSimulation.scaleInCount,
            peakInstances: latestSimulation.peakInstances,
            costDifference: latestSimulation.costDifference,
            percentageSavings: latestSimulation.percentageSavings,
          }
        : undefined,
    });
  };

  const handleExportCsv = () => {
    if (comparison.validationErrors.length > 0) {
      showToast('error', 'Fix invalid inputs before exporting CSV.');
      return;
    }
    exportCostReportCsv(calculatorInput.scenarioName || 'scenario', comparison);
    showToast('success', 'Cost comparison CSV downloaded.');
  };

  const isSaaS = calculatorInput.serviceModel === 'SaaS';
  const isIaaS = calculatorInput.serviceModel === 'IaaS';
  const isPrivate = calculatorInput.deploymentModel === 'Private';
  const isHybrid = calculatorInput.deploymentModel === 'Hybrid';
  const isCommunity = calculatorInput.deploymentModel === 'Community';

  return (
    <div className="space-y-6">
      <SectionHeader
        badge="Fictional ABES Cloud Pricing (INR ₹)"
        title="Cost Calculator"
        subtitle="Estimate monthly and annual costs using transparent, deterministic formulas across IaaS, PaaS, and SaaS."
        actions={
          <>
            <button
              onClick={() => setShowRateCard((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Info className="h-3.5 w-3.5" />
              {showRateCard ? 'Hide Rate Card' : 'View Rate Card'}
            </button>
            <button
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
            <button
              onClick={handleSaveReport}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700"
            >
              <BookmarkPlus className="h-3.5 w-3.5" />
              Save Report
            </button>
          </>
        }
      />

      {/* Disclaimer Banner */}
      <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-200">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
        <p>
          <strong>Educational Pricing Notice:</strong> ABES Cloud rates are fictional and invented
          strictly for learning cloud cost estimation. They do not represent actual AWS, Azure, or
          Google Cloud billing.
        </p>
      </div>

      {/* Collapsible Fictional Rate Card */}
      {showRateCard && (
        <section className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:grid-cols-3">
          <div>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-blue-600 dark:text-blue-400">
              A. Compute Resources
            </h3>
            <ul className="space-y-1.5 text-xs">
              {COMPUTE_OPTIONS.map((c) => (
                <li key={c.id} className="flex justify-between gap-2">
                  <span className="text-slate-700 dark:text-slate-300">{c.name}</span>
                  <span className="font-mono font-semibold">₹{c.hourlyRate}/hr</span>
                </li>
              ))}
              <li className="flex justify-between gap-2">
                <span className="text-slate-700 dark:text-slate-300">Managed Runtime (PaaS)</span>
                <span className="font-mono font-semibold">
                  ₹{ABES_CLOUD_PRICING.managedRuntime.hourlyRate}/hr
                </span>
              </li>
              <li className="flex justify-between gap-2">
                <span className="text-slate-700 dark:text-slate-300">SaaS User License</span>
                <span className="font-mono font-semibold">
                  ₹{ABES_CLOUD_PRICING.saas.monthlyRatePerUser}/user/mo
                </span>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-violet-600 dark:text-violet-400">
              B. Storage
            </h3>
            <ul className="space-y-1.5 text-xs">
              {STORAGE_OPTIONS.map((s) => (
                <li key={s.id} className="flex justify-between gap-2">
                  <span className="text-slate-700 dark:text-slate-300">{s.name}</span>
                  <span className="font-mono font-semibold">₹{s.monthlyRatePerGB}/GB/mo</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
              C. Networking
            </h3>
            <ul className="space-y-1.5 text-xs">
              <li className="flex justify-between gap-2">
                <span className="text-slate-700 dark:text-slate-300">Data Transfer Out</span>
                <span className="font-mono font-semibold">
                  ₹{ABES_CLOUD_PRICING.networking.dataTransferOutPerGB}/GB
                </span>
              </li>
              <li className="flex justify-between gap-2">
                <span className="text-slate-700 dark:text-slate-300">Load Balancer</span>
                <span className="font-mono font-semibold">
                  ₹{ABES_CLOUD_PRICING.networking.loadBalancerMonthly}/mo
                </span>
              </li>
              <li className="flex justify-between gap-2">
                <span className="text-slate-700 dark:text-slate-300">Static Public IP</span>
                <span className="font-mono font-semibold">
                  ₹{ABES_CLOUD_PRICING.networking.staticPublicIpMonthly}/mo
                </span>
              </li>
            </ul>
          </div>
        </section>
      )}

      {/* Validation Errors */}
      {comparison.validationErrors.length > 0 && (
        <div
          className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800 dark:border-rose-800/70 dark:bg-rose-950/30 dark:text-rose-200"
          role="alert"
        >
          <p className="mb-1 flex items-center gap-1.5 font-bold">
            <AlertCircle className="h-4 w-4" /> Please correct these inputs:
          </p>
          <ul className="list-inside list-disc space-y-0.5">
            {comparison.validationErrors.map((err) => (
              <li key={err}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: Configuration Form */}
        <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6 xl:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Scenario Configuration
            </h2>
            <button
              type="button"
              onClick={() => setCalculatorInput(DEFAULT_CALCULATOR_INPUT)}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            >
              <RotateCcw className="h-3 w-3" /> Reset
            </button>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Scenario Name
            </label>
            <input
              type="text"
              value={calculatorInput.scenarioName}
              onChange={(e) => updateField('scenarioName', e.target.value)}
              placeholder="e.g., Campus Web Portal"
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          {/* Service & Deployment Selectors */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Service Model
              </label>
              <select
                value={calculatorInput.serviceModel}
                onChange={(e) => updateField('serviceModel', e.target.value as ServiceModel)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="IaaS">IaaS (Virtual Machines)</option>
                <option value="PaaS">PaaS (Managed Runtime)</option>
                <option value="SaaS">SaaS (User Licenses)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Deployment Model
              </label>
              <select
                value={calculatorInput.deploymentModel}
                onChange={(e) => updateField('deploymentModel', e.target.value as DeploymentModel)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="Public">Public Cloud</option>
                <option value="Private">Private Cloud</option>
                <option value="Hybrid">Hybrid Cloud</option>
                <option value="Community">Community Cloud</option>
              </select>
            </div>
          </div>

          {/* Conditional Compute / SaaS Inputs */}
          {!isSaaS ? (
            <div className="space-y-4 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/40">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                {isIaaS ? 'Virtual Machine Compute' : 'Managed Runtime (PaaS)'}
              </p>

              {isIaaS && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    VM Instance Type
                  </label>
                  <select
                    value={calculatorInput.computeResource}
                    onChange={(e) =>
                      updateField('computeResource', e.target.value as ComputeResourceId)
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                  >
                    {COMPUTE_OPTIONS.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} — ₹{c.hourlyRate}/hr ({c.specs})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-3 gap-2.5">
                <NumberField
                  label="Instances"
                  value={calculatorInput.instances}
                  min={0}
                  onChange={(v) => handleNumberChange('instances', v)}
                />
                <NumberField
                  label="Hrs / Day"
                  value={calculatorInput.hoursPerDay}
                  min={0}
                  max={24}
                  onChange={(v) => handleNumberChange('hoursPerDay', v)}
                />
                <NumberField
                  label="Days / Mo"
                  value={calculatorInput.daysPerMonth}
                  min={0}
                  max={31}
                  onChange={(v) => handleNumberChange('daysPerMonth', v)}
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <NumberField
                  label="Storage (GB)"
                  value={calculatorInput.storageGB}
                  min={0}
                  onChange={(v) => handleNumberChange('storageGB', v)}
                />
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Storage Type
                  </label>
                  <select
                    value={calculatorInput.storageType}
                    onChange={(e) => updateField('storageType', e.target.value as StorageTypeId)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
                  >
                    {STORAGE_OPTIONS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} (₹{s.monthlyRatePerGB}/GB)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <NumberField
                label="Monthly Outbound Data Transfer (GB)"
                value={calculatorInput.dataTransferGB}
                min={0}
                onChange={(v) => handleNumberChange('dataTransferGB', v)}
              />

              <div className="flex flex-col gap-2 pt-1">
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={calculatorInput.includeLoadBalancer}
                    onChange={(e) => updateField('includeLoadBalancer', e.target.checked)}
                    className="rounded accent-blue-600"
                  />
                  Include Load Balancer (+₹{ABES_CLOUD_PRICING.networking.loadBalancerMonthly}/mo)
                </label>
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={calculatorInput.includeStaticIp}
                    onChange={(e) => updateField('includeStaticIp', e.target.checked)}
                    className="rounded accent-blue-600"
                  />
                  Include Static Public IP (+₹{ABES_CLOUD_PRICING.networking.staticPublicIpMonthly}/mo)
                </label>
              </div>
            </div>
          ) : (
            <div className="space-y-4 rounded-xl bg-sky-50/60 p-4 dark:bg-sky-950/25">
              <p className="text-xs font-bold uppercase tracking-wide text-sky-700 dark:text-sky-300">
                SaaS Subscription Configuration
              </p>
              <NumberField
                label="Number of SaaS User Licenses (₹250/user/mo)"
                value={calculatorInput.saasUsers}
                min={0}
                onChange={(v) => handleNumberChange('saasUsers', v)}
              />
              <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                SaaS customers do not manage VMs, load balancers, or OS storage. Enable optional
                add-ons below only if explicitly billed in your scenario.
              </p>
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={calculatorInput.saasIncludeExtraStorage}
                  onChange={(e) => updateField('saasIncludeExtraStorage', e.target.checked)}
                  className="rounded accent-sky-600"
                />
                Add extra storage ({calculatorInput.storageGB} GB)
              </label>
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={calculatorInput.saasIncludeDataTransfer}
                  onChange={(e) => updateField('saasIncludeDataTransfer', e.target.checked)}
                  className="rounded accent-sky-600"
                />
                Add data egress add-on ({calculatorInput.dataTransferGB} GB)
              </label>
            </div>
          )}

          {/* Deployment-specific options */}
          {isPrivate && (
            <div className="space-y-2 rounded-xl border border-slate-200 p-4 dark:border-slate-700">
              <NumberField
                label="Fixed Monthly Private-Cloud Infrastructure Cost (₹)"
                value={calculatorInput.privateFixedCost}
                min={0}
                onChange={(v) => handleNumberChange('privateFixedCost', v)}
              />
              <p className="text-[11px] text-slate-500">
                Includes dedicated hardware/rack lease. Variable VM, storage, and networking fees
                above reflect metered internal allocation estimates.
              </p>
            </div>
          )}

          {isHybrid && (
            <div className="space-y-3 rounded-xl border border-violet-200 bg-violet-50/40 p-4 dark:border-violet-800/60 dark:bg-violet-950/20">
              <p className="text-xs font-bold text-violet-800 dark:text-violet-300">
                Hybrid Cloud Environment Split
              </p>
              <div>
                <div className="mb-1 flex justify-between text-xs font-medium">
                  <span>Compute on Public Cloud</span>
                  <span className="font-mono">
                    {calculatorInput.hybridPublicComputePct}% Public /{' '}
                    {100 - calculatorInput.hybridPublicComputePct}% Private
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={calculatorInput.hybridPublicComputePct}
                  onChange={(e) => handleNumberChange('hybridPublicComputePct', e.target.value)}
                  className="w-full accent-violet-600"
                />
              </div>
              <div>
                <div className="mb-1 flex justify-between text-xs font-medium">
                  <span>Storage on Public Cloud</span>
                  <span className="font-mono">
                    {calculatorInput.hybridPublicStoragePct}% Public /{' '}
                    {100 - calculatorInput.hybridPublicStoragePct}% Private
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={calculatorInput.hybridPublicStoragePct}
                  onChange={(e) => handleNumberChange('hybridPublicStoragePct', e.target.value)}
                  className="w-full accent-violet-600"
                />
              </div>
              <NumberField
                label="Private Base Fixed Monthly Cost (₹)"
                value={calculatorInput.privateFixedCost}
                min={0}
                onChange={(v) => handleNumberChange('privateFixedCost', v)}
              />
            </div>
          )}

          {isCommunity && (
            <div className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 dark:border-emerald-800/60 dark:bg-emerald-950/20">
              <NumberField
                label="Shared Community-Infrastructure Charge (₹/month)"
                value={calculatorInput.communitySharedCost}
                min={0}
                onChange={(v) => handleNumberChange('communitySharedCost', v)}
              />
              <p className="text-[11px] text-slate-600 dark:text-slate-400">
                Represents your organization&apos;s share of governance, compliance, and pooled
                data-center operations.
              </p>
            </div>
          )}

          {/* Cross-model assumption input for SaaS comparison */}
          {!isSaaS && (
            <div className="border-t border-slate-200 pt-3 dark:border-slate-800">
              <NumberField
                label="SaaS User Count (for side-by-side comparison)"
                value={calculatorInput.saasUsers}
                min={0}
                onChange={(v) => handleNumberChange('saasUsers', v)}
              />
            </div>
          )}
        </div>

        {/* Right: Results, Breakdown, Chart & Table */}
        <div className="space-y-6 xl:col-span-7">
          {/* Primary Result Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-blue-200 bg-white p-5 shadow-sm dark:border-blue-800/70 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500">
                Monthly Total ({calculatorInput.serviceModel})
              </p>
              <p className="mt-1.5 text-2xl font-extrabold text-blue-700 dark:text-blue-400">
                {formatINR(comparison.selected.monthlyTotal)}
              </p>
              <p className="mt-1 text-[11px] text-slate-500">
                {calculatorInput.deploymentModel} Cloud
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500">Estimated Annual Cost</p>
              <p className="mt-1.5 text-2xl font-extrabold text-slate-900 dark:text-white">
                {formatINR(comparison.selected.annualTotal)}
              </p>
              <p className="mt-1 text-[11px] text-slate-500">Monthly × 12</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500">Cheapest Under Assumptions</p>
              <p className="mt-1.5 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                {comparison.cheapestModel}
              </p>
              <p className="mt-1 text-[11px] text-slate-500">
                {comparison.selected.costPerOperatingHour !== null
                  ? `${formatINR(comparison.selected.costPerOperatingHour, 2)} / op. hr`
                  : 'Per-user subscription'}
              </p>
            </div>
          </div>

          {/* Detailed Breakdown */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Cost Formula Breakdown — {calculatorInput.serviceModel}
              </h3>
              <Badge variant="blue">{calculatorInput.deploymentModel}</Badge>
            </div>
            <div className="divide-y divide-slate-100 text-xs dark:divide-slate-800">
              {comparison.selected.breakdown.map((line, i) => (
                <div key={`${line.label}-${i}`} className="flex items-center justify-between gap-4 py-2.5">
                  <div>
                    <p className="font-semibold text-slate-800 dark:text-slate-200">
                      {line.label}
                      {line.environment && (
                        <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                          {line.environment}
                        </span>
                      )}
                    </p>
                    <p className="font-mono text-[11px] text-slate-500">{line.formula}</p>
                  </div>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {formatINR(line.amount)}
                  </span>
                </div>
              ))}
              <div className="flex items-center justify-between pt-3 text-sm font-bold">
                <span>Estimated Monthly Total</span>
                <span className="font-mono text-blue-700 dark:text-blue-400">
                  {formatINR(comparison.selected.monthlyTotal)}
                </span>
              </div>
            </div>
          </div>

          {/* Bar Chart Comparison */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h3 className="mb-1 text-base font-bold text-slate-900 dark:text-white">
              Monthly Cost Comparison: IaaS vs PaaS vs SaaS
            </h3>
            <p className="mb-4 text-xs text-slate-500">
              Cheapest option depends on workload hours, user seat count, storage, and management
              effort.
            </p>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.25} />
                  <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 12 }} />
                  <YAxis tick={{ fill: '#64748b', fontSize: 12 }} tickFormatter={(v) => `₹${v}`} />
                  <Tooltip formatter={(value: number) => [formatINR(value), 'Est. Monthly']} />
                  <Bar dataKey="monthly" radius={[8, 8, 0, 0]} maxBarSize={76}>
                    {chartData.map((entry) => (
                      <Cell key={entry.name} fill={MODEL_COLORS[entry.name as ServiceModel]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Side-by-Side Comparison Table */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h3 className="mb-3 text-base font-bold text-slate-900 dark:text-white">
              Detailed Comparison Table
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[480px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/70">
                    <th className="p-2.5 font-semibold">Cost Component</th>
                    <th className="p-2.5 text-right font-semibold">IaaS</th>
                    <th className="p-2.5 text-right font-semibold">PaaS</th>
                    <th className="p-2.5 text-right font-semibold">SaaS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono dark:divide-slate-800">
                  <tr>
                    <td className="p-2.5 font-sans text-slate-700 dark:text-slate-300">
                      Compute / Licensing
                    </td>
                    <td className="p-2.5 text-right">{formatINR(comparison.iaas.computeCost)}</td>
                    <td className="p-2.5 text-right">{formatINR(comparison.paas.computeCost)}</td>
                    <td className="p-2.5 text-right">{formatINR(comparison.saas.computeCost)}</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-sans text-slate-700 dark:text-slate-300">Storage</td>
                    <td className="p-2.5 text-right">{formatINR(comparison.iaas.storageCost)}</td>
                    <td className="p-2.5 text-right">{formatINR(comparison.paas.storageCost)}</td>
                    <td className="p-2.5 text-right">{formatINR(comparison.saas.storageCost)}</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-sans text-slate-700 dark:text-slate-300">
                      Data Transfer
                    </td>
                    <td className="p-2.5 text-right">
                      {formatINR(comparison.iaas.dataTransferCost)}
                    </td>
                    <td className="p-2.5 text-right">
                      {formatINR(comparison.paas.dataTransferCost)}
                    </td>
                    <td className="p-2.5 text-right">
                      {formatINR(comparison.saas.dataTransferCost)}
                    </td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-sans text-slate-700 dark:text-slate-300">
                      Optional Charges (LB/IP)
                    </td>
                    <td className="p-2.5 text-right">
                      {formatINR(comparison.iaas.optionalCharges)}
                    </td>
                    <td className="p-2.5 text-right">
                      {formatINR(comparison.paas.optionalCharges)}
                    </td>
                    <td className="p-2.5 text-right">
                      {formatINR(comparison.saas.optionalCharges)}
                    </td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-sans text-slate-700 dark:text-slate-300">
                      Fixed / Shared Costs
                    </td>
                    <td className="p-2.5 text-right">{formatINR(comparison.iaas.fixedCosts)}</td>
                    <td className="p-2.5 text-right">{formatINR(comparison.paas.fixedCosts)}</td>
                    <td className="p-2.5 text-right">{formatINR(comparison.saas.fixedCosts)}</td>
                  </tr>
                  <tr className="bg-slate-50/70 font-bold dark:bg-slate-800/40">
                    <td className="p-2.5 font-sans">Monthly Total</td>
                    <td className="p-2.5 text-right">{formatINR(comparison.iaas.monthlyTotal)}</td>
                    <td className="p-2.5 text-right">{formatINR(comparison.paas.monthlyTotal)}</td>
                    <td className="p-2.5 text-right">{formatINR(comparison.saas.monthlyTotal)}</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-sans text-slate-700 dark:text-slate-300">
                      Annual Total (×12)
                    </td>
                    <td className="p-2.5 text-right">{formatINR(comparison.iaas.annualTotal)}</td>
                    <td className="p-2.5 text-right">{formatINR(comparison.paas.annualTotal)}</td>
                    <td className="p-2.5 text-right">{formatINR(comparison.saas.annualTotal)}</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-sans text-slate-700 dark:text-slate-300">
                      % vs. Cheapest
                    </td>
                    <td className="p-2.5 text-right">
                      +{comparison.percentageVsCheapest.IaaS}%
                    </td>
                    <td className="p-2.5 text-right">
                      +{comparison.percentageVsCheapest.PaaS}%
                    </td>
                    <td className="p-2.5 text-right">
                      +{comparison.percentageVsCheapest.SaaS}%
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <ul className="mt-3 list-inside list-disc space-y-1 text-[11px] text-slate-500">
              {comparison.assumptions.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

function NumberField({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min?: number;
  max?: number;
  onChange: (val: string) => void;
}) {
  return (
    <div>
      <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
        {label}
      </label>
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
      />
    </div>
  );
}
