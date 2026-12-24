import React, { useState } from 'react';
import {
  Check,
  Download,
  Eye,
  FolderKanban,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import { Badge } from '../components/common/Badge';
import { SectionHeader } from '../components/common/SectionHeader';
import { useCloudWise } from '../context/CloudWiseContext';
import { formatINR } from '../data/pricing';
import type { SavedReport } from '../types';
import { exportSavedReportCsv } from '../utils/csvExport';

export const SavedReports: React.FC = () => {
  const {
    savedReports,
    renameReport,
    deleteReport,
    loadReportIntoCalculator,
    setActiveSection,
    showToast,
  } = useCloudWise();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [viewingReport, setViewingReport] = useState<SavedReport | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const startRename = (report: SavedReport) => {
    setEditingId(report.id);
    setEditingName(report.name);
  };

  const commitRename = (id: string) => {
    renameReport(id, editingName);
    setEditingId(null);
  };

  const handleDelete = (id: string) => {
    deleteReport(id);
    setConfirmDeleteId(null);
    if (viewingReport?.id === id) setViewingReport(null);
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        badge="LocalStorage Persistence"
        title="Saved Reports"
        subtitle="Manage your saved cloud cost scenarios, inspect comparisons, rename or delete reports, and export CSV summaries."
      />

      {savedReports.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 dark:bg-slate-800">
            <FolderKanban className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">No Saved Reports Yet</h2>
          <p className="mt-1 max-w-md text-sm text-slate-500">
            Configure a scenario in the Cost Calculator and click <strong>Save Report</strong> to
            store it here across browser refreshes.
          </p>
          <button
            onClick={() => setActiveSection('calculator')}
            className="mt-5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Go to Cost Calculator
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {savedReports.map((report) => {
            const isEditing = editingId === report.id;
            const isDeleting = confirmDeleteId === report.id;
            return (
              <div
                key={report.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    {isEditing ? (
                      <div className="flex flex-1 items-center gap-1.5">
                        <input
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && commitRename(report.id)}
                          className="w-full rounded-lg border border-blue-400 bg-white px-2.5 py-1 text-sm dark:bg-slate-800"
                          autoFocus
                        />
                        <button
                          onClick={() => commitRename(report.id)}
                          className="rounded-lg bg-blue-600 p-1.5 text-white"
                          aria-label="Save name"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="rounded-lg bg-slate-200 p-1.5 text-slate-700 dark:bg-slate-700 dark:text-slate-200"
                          aria-label="Cancel rename"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        {report.name}
                      </h3>
                    )}
                    <div className="flex shrink-0 gap-1">
                      <Badge variant="blue">{report.serviceModel}</Badge>
                      <Badge variant="violet">{report.deploymentModel}</Badge>
                    </div>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    Saved {new Date(report.createdAt).toLocaleString('en-IN')}
                  </p>

                  <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center text-xs dark:bg-slate-800/60">
                    <div>
                      <span className="block text-[10px] text-slate-500">IaaS</span>
                      <span className="font-mono font-semibold">
                        {formatINR(report.costComparison.iaas)}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-slate-500">PaaS</span>
                      <span className="font-mono font-semibold">
                        {formatINR(report.costComparison.paas)}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-slate-500">SaaS</span>
                      <span className="font-mono font-semibold">
                        {formatINR(report.costComparison.saas)}
                      </span>
                    </div>
                  </div>

                  <p className="mt-3 text-sm">
                    <span className="text-slate-500">Est. Monthly Cost: </span>
                    <strong className="font-mono text-blue-700 dark:text-blue-400">
                      {formatINR(report.estimatedMonthlyCost)}
                    </strong>
                  </p>

                  {report.simulationSummary && (
                    <p className="mt-1 text-xs text-slate-500">
                      Last Sim ({report.simulationSummary.profileName}):{' '}
                      {formatINR(report.simulationSummary.total24hCost)} / 24h
                    </p>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                  {isDeleting ? (
                    <div className="flex w-full items-center justify-between rounded-lg bg-rose-50 px-3 py-1.5 text-xs text-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
                      <span>Delete this report permanently?</span>
                      <div className="flex gap-1.5">
                        <button
                          onClick={() => handleDelete(report.id)}
                          className="rounded bg-rose-600 px-2.5 py-1 font-semibold text-white"
                        >
                          Confirm
                        </button>
                        <button
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded bg-white px-2.5 py-1 font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <button
                        onClick={() => setViewingReport(report)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                      >
                        <Eye className="h-3.5 w-3.5" /> View
                      </button>
                      <button
                        onClick={() => loadReportIntoCalculator(report)}
                        className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100 dark:border-blue-800 dark:bg-blue-950/40 dark:text-blue-300"
                      >
                        Load in Calc
                      </button>
                      <button
                        onClick={() => startRename(report)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                      >
                        <Pencil className="h-3.5 w-3.5" /> Rename
                      </button>
                      <button
                        onClick={() => {
                          exportSavedReportCsv(report);
                          showToast('success', 'Report exported to CSV.');
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                      >
                        <Download className="h-3.5 w-3.5" /> CSV
                      </button>
                      <button
                        onClick={() => setConfirmDeleteId(report.id)}
                        className="ml-auto inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-900 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* View Report Modal */}
      {viewingReport && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
          onClick={() => setViewingReport(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {viewingReport.name}
                </h2>
                <p className="text-xs text-slate-500">
                  {new Date(viewingReport.createdAt).toLocaleString('en-IN')}
                </p>
              </div>
              <button
                onClick={() => setViewingReport(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div className="flex gap-2">
                <Badge variant="blue">Service: {viewingReport.serviceModel}</Badge>
                <Badge variant="violet">Deployment: {viewingReport.deploymentModel}</Badge>
                <Badge variant="emerald">Cheapest: {viewingReport.costComparison.cheapest}</Badge>
              </div>
              <p className="text-sm font-semibold">
                Selected Monthly Estimate: {formatINR(viewingReport.estimatedMonthlyCost)}
              </p>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                <p className="mb-1 font-bold">Cross-Model Monthly Comparison</p>
                <p>IaaS: {formatINR(viewingReport.costComparison.iaas)}</p>
                <p>PaaS: {formatINR(viewingReport.costComparison.paas)}</p>
                <p>SaaS: {formatINR(viewingReport.costComparison.saas)}</p>
              </div>
              {viewingReport.advisorSummary && (
                <div className="rounded-xl bg-blue-50/70 p-3 dark:bg-blue-950/30">
                  <p className="mb-1 font-bold">Advisor Note</p>
                  <p>{viewingReport.advisorSummary}</p>
                </div>
              )}
              {viewingReport.simulationSummary && (
                <div className="rounded-xl bg-emerald-50/70 p-3 dark:bg-emerald-950/30">
                  <p className="mb-1 font-bold">
                    Auto-Scaling Summary ({viewingReport.simulationSummary.profileName})
                  </p>
                  <p>
                    24h Cost: {formatINR(viewingReport.simulationSummary.total24hCost)} vs Fixed:{' '}
                    {formatINR(viewingReport.simulationSummary.fixed24hCost)} · Scale-outs:{' '}
                    {viewingReport.simulationSummary.scaleOutCount} · Scale-ins:{' '}
                    {viewingReport.simulationSummary.scaleInCount} · Peak Instances:{' '}
                    {viewingReport.simulationSummary.peakInstances}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
