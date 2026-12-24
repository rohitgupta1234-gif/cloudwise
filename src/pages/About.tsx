import React from 'react';
import { Cloud, GraduationCap, Info, ShieldAlert } from 'lucide-react';
import { Badge } from '../components/common/Badge';
import { SectionHeader } from '../components/common/SectionHeader';

export const About: React.FC = () => {
  return (
    <div className="space-y-6">
      <SectionHeader
        badge="Project Overview"
        title="About Project"
        subtitle="Educational cloud computing decision-support and simulation tool built for students and beginners."
      />

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-2">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-600 text-white">
              <Cloud className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">CloudWise</h2>
              <p className="text-sm text-slate-500">Service-Model and Cost Advisor</p>
            </div>
          </div>

          <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Project Name
              </dt>
              <dd className="mt-1 font-bold text-slate-900 dark:text-white">CloudWise</dd>
            </div>
            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Project Title
              </dt>
              <dd className="mt-1 font-bold text-slate-900 dark:text-white">
                Service-Model and Cost Advisor
              </dd>
            </div>
            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Institution
              </dt>
              <dd className="mt-1 flex items-center gap-1.5 font-bold text-slate-900 dark:text-white">
                <GraduationCap className="h-4 w-4 text-blue-600" />
                ABES Engineering College
              </dd>
            </div>
            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Cloud Provider
              </dt>
              <dd className="mt-1 font-bold text-slate-900 dark:text-white">
                Fictional ABES Cloud
              </dd>
            </div>
          </dl>

          <div className="mt-5">
            <h3 className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
              <Info className="h-4 w-4 text-blue-600" /> Purpose
            </h3>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              To demonstrate cloud service models, deployment models, cloud economics, cost
              estimation, and auto-scaling through an interactive simulation. Everything runs
              locally in your browser using deterministic formulas—no backend or paid API keys are
              required.
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4">
          <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-6 dark:border-amber-800/60 dark:bg-amber-950/30">
            <div className="mb-2 flex items-center gap-2 text-amber-800 dark:text-amber-300">
              <ShieldAlert className="h-5 w-5" />
              <h3 className="font-bold">Disclaimer</h3>
            </div>
            <p className="text-sm leading-relaxed text-amber-900 dark:text-amber-200">
              &ldquo;CloudWise is an educational project. ABES Cloud and its pricing are fictional.
              Cost estimates and auto-scaling results are simulations and do not represent actual
              cloud-provider pricing, billing, or infrastructure behavior.&rdquo;
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
              Technology Stack
            </h3>
            <div className="flex flex-wrap gap-2">
              {['React 19', 'TypeScript', 'Vite', 'Tailwind CSS', 'Recharts', 'Lucide Icons', 'Framer Motion', 'LocalStorage'].map(
                (tech) => (
                  <Badge key={tech} variant="slate">
                    {tech}
                  </Badge>
                )
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
