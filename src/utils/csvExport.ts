import type { AutoScalingSummary, CostComparisonResult, SavedReport } from '../types';

function escapeCsvCell(value: string | number | null | undefined): string {
  const str = value === null || value === undefined ? '' : String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function downloadCsv(filename: string, headers: string[], rows: (string | number | null | undefined)[][]): void {
  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ];
  const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportCostReportCsv(scenarioName: string, comparison: CostComparisonResult): void {
  const headers = [
    'Service Model',
    'Deployment Model',
    'Compute Hours',
    'Compute/License Cost (INR)',
    'Storage Cost (INR)',
    'Data Transfer Cost (INR)',
    'Optional Charges (INR)',
    'Fixed Costs (INR)',
    'Monthly Total (INR)',
    'Annual Total (INR)',
    'Cost per Operating Hour (INR)',
    'Diff vs Cheapest (%)',
  ];

  const models = [comparison.iaas, comparison.paas, comparison.saas];
  const rows = models.map((m) => [
    m.serviceModel,
    m.deploymentModel,
    m.computeHours,
    m.computeCost,
    m.storageCost,
    m.dataTransferCost,
    m.optionalCharges,
    m.fixedCosts,
    m.monthlyTotal,
    m.annualTotal,
    m.costPerOperatingHour ?? 'N/A',
    comparison.percentageVsCheapest[m.serviceModel],
  ]);

  const slug = scenarioName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'scenario';
  downloadCsv(`cloudwise-cost-${slug}.csv`, headers, rows);
}

export function exportSimulationCsv(profileName: string, summary: AutoScalingSummary): void {
  const headers = [
    'Hour',
    'Demand Units',
    'Estimated CPU (%)',
    'Active Instances',
    'Scaling Action',
    'Delta Instances',
    'Hourly Cost (INR)',
    'Fixed Baseline Cost (INR)',
    'Note',
  ];

  const rows = summary.steps.map((s) => [
    s.label,
    s.demand,
    s.cpuUtilization,
    s.activeInstances,
    s.scalingAction,
    s.actionDelta,
    s.hourlyCost,
    s.fixedCost,
    s.note,
  ]);

  const slug = profileName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'simulation';
  downloadCsv(`cloudwise-autoscaling-${slug}.csv`, headers, rows);
}

export function exportSavedReportCsv(report: SavedReport): void {
  const headers = [
    'Report Name',
    'Created At',
    'Service Model',
    'Deployment Model',
    'Estimated Monthly Cost (INR)',
    'IaaS Estimate (INR)',
    'PaaS Estimate (INR)',
    'SaaS Estimate (INR)',
    'Cheapest Model',
    'Simulation Profile',
    'Simulation 24h Cost (INR)',
    'Fixed 24h Cost (INR)',
  ];

  const rows = [
    [
      report.name,
      new Date(report.createdAt).toLocaleString('en-IN'),
      report.serviceModel,
      report.deploymentModel,
      report.estimatedMonthlyCost,
      report.costComparison.iaas,
      report.costComparison.paas,
      report.costComparison.saas,
      report.costComparison.cheapest,
      report.simulationSummary?.profileName ?? 'N/A',
      report.simulationSummary?.total24hCost ?? 'N/A',
      report.simulationSummary?.fixed24hCost ?? 'N/A',
    ],
  ];

  const slug = report.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'report';
  downloadCsv(`cloudwise-report-${slug}.csv`, headers, rows);
}
