import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Info,
  RotateCcw,
  Shield,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import { Badge } from '../components/common/Badge';
import { SectionHeader } from '../components/common/SectionHeader';
import { useCloudWise } from '../context/CloudWiseContext';
import { DEPLOYMENT_MODEL_DETAILS } from '../data/cloudConcepts';
import type {
  AdminPreference,
  AdvisorAnswers,
  AdvisorRecommendation,
  BuildingType,
  ControlLevel,
  DataType,
  OrganizationType,
  PrimaryPriority,
  WorkloadPattern,
} from '../types';
import {
  DEFAULT_ADVISOR_ANSWERS,
  evaluateCloudRecommendation,
} from '../utils/recommendationEngine';

interface QuestionOption<T extends string> {
  value: T;
  label: string;
  hint?: string;
}

const BUILDING_OPTIONS: QuestionOption<BuildingType>[] = [
  { value: 'vm-custom-infra', label: 'A virtual machine or custom infrastructure' },
  { value: 'web-app', label: 'A web application' },
  { value: 'end-user-software', label: 'A software product for end users' },
  { value: 'data-processing', label: 'A data processing system' },
  { value: 'strict-data-control', label: 'An application with strict data-control requirements' },
];

const CONTROL_OPTIONS: QuestionOption<ControlLevel>[] = [
  { value: 'high', label: 'High', hint: 'Full OS, kernel, and custom networking control' },
  { value: 'medium', label: 'Medium', hint: 'Configure app settings without managing OS patches' },
  { value: 'low', label: 'Low', hint: 'Just configure users and use the application' },
];

const ADMIN_OPTIONS: QuestionOption<AdminPreference>[] = [
  { value: 'manage-servers', label: 'I want to manage servers and operating systems.' },
  { value: 'focus-dev', label: 'I want to focus on application development.' },
  { value: 'ready-to-use', label: 'I want a ready-to-use application.' },
];

const PRIORITY_OPTIONS: QuestionOption<PrimaryPriority>[] = [
  { value: 'lowest-cost', label: 'Lowest estimated cost' },
  { value: 'max-flexibility', label: 'Maximum flexibility' },
  { value: 'fast-development', label: 'Fast development' },
  { value: 'minimal-maintenance', label: 'Minimal maintenance' },
  { value: 'data-control', label: 'Greater control over data' },
];

const DATA_OPTIONS: QuestionOption<DataType>[] = [
  { value: 'public', label: 'Public data', hint: 'Open content, portfolios, marketing sites' },
  { value: 'internal', label: 'Internal business data', hint: 'Operational tools, team workflows' },
  { value: 'sensitive', label: 'Sensitive or regulated data', hint: 'Financial, health, or confidential records' },
];

const WORKLOAD_OPTIONS: QuestionOption<WorkloadPattern>[] = [
  { value: 'stable', label: 'Stable', hint: 'Consistent predictable demand' },
  { value: 'variable', label: 'Variable', hint: 'Clear daily or weekly peaks' },
  { value: 'unpredictable', label: 'Highly unpredictable', hint: 'Sudden spikes or viral events' },
];

const ORG_OPTIONS: QuestionOption<OrganizationType>[] = [
  { value: 'student', label: 'Student or individual' },
  { value: 'startup', label: 'Startup' },
  { value: 'enterprise', label: 'Enterprise' },
  { value: 'government', label: 'Government or regulated organization' },
];

export const CloudAdvisor: React.FC = () => {
  const { advisorRecommendation, setAdvisorRecommendation, transferAdvisorToCalculator } =
    useCloudWise();

  const [answers, setAnswers] = useState<AdvisorAnswers>(
    advisorRecommendation?.answers ?? DEFAULT_ADVISOR_ANSWERS
  );
  const [result, setResult] = useState<AdvisorRecommendation | null>(advisorRecommendation);

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    const rec = evaluateCloudRecommendation(answers);
    setResult(rec);
    setAdvisorRecommendation(rec);
  };

  const handleReset = () => {
    setAnswers(DEFAULT_ADVISOR_ANSWERS);
    setResult(null);
  };

  const updateAnswer = <K extends keyof AdvisorAnswers>(key: K, value: AdvisorAnswers[K]) => {
    setAnswers((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        badge="Rule-Based Decision Engine"
        title="Cloud Model Advisor"
        subtitle="Answer 7 requirements questions to get a transparent, deterministic recommendation for both your Service Model (IaaS/PaaS/SaaS) and Deployment Model."
        actions={
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Answers
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Questionnaire Form */}
        <form
          onSubmit={handleAnalyze}
          className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6 xl:col-span-5"
        >
          <QuestionGroup
            number={1}
            title="What are you building?"
            name="buildingType"
            options={BUILDING_OPTIONS}
            value={answers.buildingType}
            onChange={(v) => updateAnswer('buildingType', v)}
          />
          <QuestionGroup
            number={2}
            title="How much infrastructure control do you need?"
            name="controlLevel"
            options={CONTROL_OPTIONS}
            value={answers.controlLevel}
            onChange={(v) => updateAnswer('controlLevel', v)}
          />
          <QuestionGroup
            number={3}
            title="How much system administration do you want to handle?"
            name="adminPreference"
            options={ADMIN_OPTIONS}
            value={answers.adminPreference}
            onChange={(v) => updateAnswer('adminPreference', v)}
          />
          <QuestionGroup
            number={4}
            title="What is your primary priority?"
            name="primaryPriority"
            options={PRIORITY_OPTIONS}
            value={answers.primaryPriority}
            onChange={(v) => updateAnswer('primaryPriority', v)}
          />
          <QuestionGroup
            number={5}
            title="What type of data will you handle?"
            name="dataType"
            options={DATA_OPTIONS}
            value={answers.dataType}
            onChange={(v) => updateAnswer('dataType', v)}
          />
          <QuestionGroup
            number={6}
            title="What is your expected workload?"
            name="workloadPattern"
            options={WORKLOAD_OPTIONS}
            value={answers.workloadPattern}
            onChange={(v) => updateAnswer('workloadPattern', v)}
          />
          <QuestionGroup
            number={7}
            title="What is your organization type?"
            name="organizationType"
            options={ORG_OPTIONS}
            value={answers.organizationType}
            onChange={(v) => updateAnswer('organizationType', v)}
          />

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <Compass className="h-4 w-4" />
            Generate Recommendation
          </button>
        </form>

        {/* Recommendation Results */}
        <div className="space-y-6 xl:col-span-7">
          {!result ? (
            <div className="flex h-full min-h-[360px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-900">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
                <Compass className="h-6 w-6" />
              </div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Ready for Your Recommendation
              </h2>
              <p className="mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
                Select the options that best describe your project on the left, then click{' '}
                <strong>Generate Recommendation</strong> to see transparent scoring for both service
                and deployment models.
              </p>
            </div>
          ) : (
            <>
              {/* Recommended Service Model Card */}
              <div className="rounded-2xl border border-blue-200 bg-white p-6 shadow-sm dark:border-blue-800/70 dark:bg-slate-900">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <Badge variant="blue" className="mb-2">
                      Recommended Service Model
                    </Badge>
                    <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                      {result.recommendedServiceModel} — {result.serviceDetails.fullName}
                    </h2>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                      {result.serviceSummary}
                    </p>
                  </div>
                  <div className="rounded-xl bg-blue-50 px-4 py-2 text-center dark:bg-blue-950/60">
                    <span className="block text-[11px] font-semibold uppercase tracking-wide text-blue-600 dark:text-blue-400">
                      Match Score
                    </span>
                    <span className="text-2xl font-extrabold text-blue-700 dark:text-blue-300">
                      {result.serviceConfidence}%
                    </span>
                  </div>
                </div>

                {/* Transparent Scoring Bars */}
                <div className="mt-5 space-y-2.5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Transparent Service Model Scores
                  </p>
                  {result.serviceScores.map((s) => (
                    <div key={s.model} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-medium">
                        <span className="text-slate-800 dark:text-slate-200">
                          {s.model}{' '}
                          {s.model === result.recommendedServiceModel && (
                            <span className="ml-1 text-blue-600 dark:text-blue-400">(Top match)</span>
                          )}
                        </span>
                        <span className="font-mono text-slate-600 dark:text-slate-400">
                          {s.score} pts ({s.percentage}%)
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            s.model === result.recommendedServiceModel
                              ? 'bg-blue-600'
                              : 'bg-slate-300 dark:bg-slate-600'
                          }`}
                          style={{ width: `${s.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Advantages & Disadvantages */}
                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-xl bg-emerald-50/60 p-4 dark:bg-emerald-950/25">
                    <h3 className="mb-2 flex items-center gap-1.5 text-sm font-bold text-emerald-800 dark:text-emerald-300">
                      <ThumbsUp className="h-4 w-4" /> Advantages
                    </h3>
                    <ul className="space-y-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                      {result.serviceDetails.advantages.map((a) => (
                        <li key={a} className="flex gap-2">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                          <span>{a}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-xl bg-amber-50/60 p-4 dark:bg-amber-950/25">
                    <h3 className="mb-2 flex items-center gap-1.5 text-sm font-bold text-amber-800 dark:text-amber-300">
                      <ThumbsDown className="h-4 w-4" /> Limitations
                    </h3>
                    <ul className="space-y-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                      {result.serviceDetails.disadvantages.map((d) => (
                        <li key={d} className="flex gap-2">
                          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Responsibility Split */}
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
                    <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-blue-600 dark:text-blue-400">
                      Your Responsibilities
                    </h3>
                    <ul className="list-inside list-disc space-y-1 text-xs text-slate-700 dark:text-slate-300">
                      {result.serviceDetails.userResponsibilities.map((r) => (
                        <li key={r}>{r}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
                    <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-violet-600 dark:text-violet-400">
                      Provider Responsibilities
                    </h3>
                    <ul className="list-inside list-disc space-y-1 text-xs text-slate-700 dark:text-slate-300">
                      {result.serviceDetails.providerResponsibilities.map((r) => (
                        <li key={r}>{r}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Alternatives & Use Cases */}
                <div className="mt-4 space-y-3 rounded-xl bg-slate-50 p-4 text-xs dark:bg-slate-800/50">
                  <div>
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      Example Use Cases:{' '}
                    </span>
                    <span className="text-slate-600 dark:text-slate-400">
                      {result.serviceDetails.exampleUseCases.join(' · ')}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      Why Alternatives Scored Lower:
                    </span>
                    {result.alternatives.map((alt) => (
                      <p key={alt.model} className="text-slate-600 dark:text-slate-400">
                        <strong>
                          {alt.model} ({alt.score} pts):
                        </strong>{' '}
                        {alt.reasonLessSuitable}
                      </p>
                    ))}
                  </div>
                  <p className="italic text-slate-500 dark:text-slate-400">
                    Note: No single cloud service model is always cheaper or more secure; total cost
                    and security depend on configuration, workload size, and shared responsibility.
                  </p>
                </div>
              </div>

              {/* Recommended Deployment Model Card */}
              <div className="rounded-2xl border border-violet-200 bg-white p-6 shadow-sm dark:border-violet-800/70 dark:bg-slate-900">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <Badge variant="violet" className="mb-2">
                      Recommended Deployment Model
                    </Badge>
                    <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                      {result.deploymentDetails.fullName}
                    </h2>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                      {result.deploymentSummary}
                    </p>
                  </div>
                  <div className="rounded-xl bg-violet-50 px-4 py-2 text-center dark:bg-violet-950/60">
                    <span className="block text-[11px] font-semibold uppercase tracking-wide text-violet-600 dark:text-violet-400">
                      Match Score
                    </span>
                    <span className="text-2xl font-extrabold text-violet-700 dark:text-violet-300">
                      {result.deploymentConfidence}%
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-violet-50/70 p-3.5 text-xs text-violet-900 dark:bg-violet-950/40 dark:text-violet-200">
                  <Shield className="mt-0.5 h-4 w-4 shrink-0 text-violet-600 dark:text-violet-400" />
                  <p>
                    <strong>Important:</strong> Deployment models and service models are separate
                    decisions. For example, <strong>{result.recommendedServiceModel}</strong> can
                    often run on Public, Private, or Hybrid infrastructure depending on governance.
                  </p>
                </div>

                {/* Transfer Button */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5 dark:border-slate-800">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Ready to estimate monthly bills for{' '}
                    <strong>{result.recommendedServiceModel}</strong> on{' '}
                    <strong>{result.recommendedDeploymentModel} Cloud</strong>?
                  </p>
                  <button
                    onClick={() => transferAdvisorToCalculator(result)}
                    className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700"
                  >
                    Calculate Estimated Cost
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Deployment Model Comparison Table */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-1 text-lg font-bold text-slate-900 dark:text-white">
          Deployment Model Comparison
        </h2>
        <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
          Public, Private, Hybrid, and Community Cloud define infrastructure ownership and access.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200">
                <th className="p-3 font-semibold">Factor</th>
                <th className="p-3 font-semibold">Public Cloud</th>
                <th className="p-3 font-semibold">Private Cloud</th>
                <th className="p-3 font-semibold">Hybrid Cloud</th>
                <th className="p-3 font-semibold">Community Cloud</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {(
                [
                  ['Cost Considerations', 'costConsiderations'],
                  ['Control', 'control'],
                  ['Scalability', 'scalability'],
                  ['Maintenance', 'maintenance'],
                  ['Security Responsibilities', 'securityResponsibilities'],
                  ['Suitable Use Cases', 'suitableUseCases'],
                ] as const
              ).map(([label, key]) => (
                <tr key={key} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="p-3 font-semibold text-slate-900 dark:text-white">{label}</td>
                  <td className="p-3 text-slate-600 dark:text-slate-300">
                    {DEPLOYMENT_MODEL_DETAILS.Public[key]}
                  </td>
                  <td className="p-3 text-slate-600 dark:text-slate-300">
                    {DEPLOYMENT_MODEL_DETAILS.Private[key]}
                  </td>
                  <td className="p-3 text-slate-600 dark:text-slate-300">
                    {DEPLOYMENT_MODEL_DETAILS.Hybrid[key]}
                  </td>
                  <td className="p-3 text-slate-600 dark:text-slate-300">
                    {DEPLOYMENT_MODEL_DETAILS.Community[key]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

function QuestionGroup<T extends string>({
  number,
  title,
  name,
  options,
  value,
  onChange,
}: {
  number: number;
  title: string;
  name: string;
  options: QuestionOption<T>[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-semibold text-slate-900 dark:text-white">
        <span className="mr-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-blue-100 text-[11px] font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
          {number}
        </span>
        {title}
      </legend>
      <div className="grid grid-cols-1 gap-2">
        {options.map((opt) => {
          const checked = value === opt.value;
          return (
            <label
              key={opt.value}
              className={`flex cursor-pointer items-start gap-2.5 rounded-xl border px-3 py-2 text-xs transition ${
                checked
                  ? 'border-blue-500 bg-blue-50/70 text-blue-900 dark:border-blue-500 dark:bg-blue-950/40 dark:text-blue-100'
                  : 'border-slate-200 bg-slate-50/50 text-slate-700 hover:bg-slate-100 dark:border-slate-700/80 dark:bg-slate-800/40 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <input
                type="radio"
                name={name}
                value={opt.value}
                checked={checked}
                onChange={() => onChange(opt.value)}
                className="mt-0.5 accent-blue-600"
              />
              <span>
                <span className="block font-medium">{opt.label}</span>
                {opt.hint && (
                  <span className="mt-0.5 block text-[11px] text-slate-500 dark:text-slate-400">
                    {opt.hint}
                  </span>
                )}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
