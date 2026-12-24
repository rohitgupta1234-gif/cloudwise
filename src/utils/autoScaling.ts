import { ABES_CLOUD_PRICING } from '../data/pricing';
import { DEFAULT_CUSTOM_DEMAND, WORKLOAD_PROFILES } from '../data/workloads';
import type {
  AutoScalingConfig,
  AutoScalingSummary,
  HourlySimulationStep,
  ScalingAction,
} from '../types';

export const DEFAULT_AUTOSCALING_CONFIG: AutoScalingConfig = {
  initialInstances: 2,
  minInstances: 1,
  maxInstances: 6,
  scaleOutThreshold: 75,
  scaleInThreshold: 35,
  cooldownMinutes: 60,
  scalingIncrement: 1,
  workloadProfileId: 'evening-peak',
  customDemand: [...DEFAULT_CUSTOM_DEMAND],
  vmResource: 'standard-vm',
  baselineFixedInstances: 3,
};

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function formatHour(hour: number): string {
  return `${String(hour).padStart(2, '0')}:00`;
}

/**
 * Deterministic 24-hour Auto-Scaling simulation engine.
 *
 * Capacity model:
 * Each active instance supplies 100 units of nominal workload capacity at 100% CPU.
 * Estimated CPU (%) = min(100, (demand / (activeInstances * 100)) * 100)
 *
 * Cooldown model:
 * cooldownSteps = cooldownMinutes > 0 ? Math.ceil(cooldownMinutes / 60) : 0
 * After a scaling action at hour h, further scaling actions are suppressed until
 * hour > h + cooldownSteps.
 */
export function runAutoScalingSimulation(config: AutoScalingConfig): AutoScalingSummary {
  const minInstances = Math.max(1, Math.floor(config.minInstances));
  const maxInstances = Math.max(minInstances, Math.floor(config.maxInstances));
  let activeInstances = Math.min(maxInstances, Math.max(minInstances, Math.floor(config.initialInstances)));
  const scalingIncrement = Math.max(1, Math.floor(config.scalingIncrement));
  const scaleOutThreshold = Math.min(100, Math.max(10, config.scaleOutThreshold));
  const scaleInThreshold = Math.min(scaleOutThreshold - 5, Math.max(0, config.scaleInThreshold));
  const cooldownMinutes = Math.max(0, config.cooldownMinutes);
  const cooldownSteps = cooldownMinutes > 0 ? Math.ceil(cooldownMinutes / 60) : 0;
  const baselineFixedInstances = Math.max(1, Math.floor(config.baselineFixedInstances));

  const vmSpec = ABES_CLOUD_PRICING.compute[config.vmResource];
  const hourlyRate = vmSpec.hourlyRate;

  const profile = WORKLOAD_PROFILES.find((p) => p.id === config.workloadProfileId);
  const demandSeries =
    config.workloadProfileId === 'custom'
      ? config.customDemand.slice(0, 24).map((d) => Math.max(0, Number.isFinite(d) ? d : 0))
      : profile
        ? profile.hourlyDemand
        : WORKLOAD_PROFILES[0].hourlyDemand;

  while (demandSeries.length < 24) {
    demandSeries.push(50);
  }

  const steps: HourlySimulationStep[] = [];
  let total24hCost = 0;
  let totalInstanceHours = 0;
  let scaleOutCount = 0;
  let scaleInCount = 0;
  let peakWorkloadHour = 0;
  let peakWorkloadDemand = -1;
  let peakInstances = activeInstances;
  let cooldownUntilHour = -1;

  for (let hour = 0; hour < 24; hour++) {
    const demand = demandSeries[hour];
    if (demand > peakWorkloadDemand) {
      peakWorkloadDemand = demand;
      peakWorkloadHour = hour;
    }

    // Estimate CPU utilization under the current active instance count
    const capacity = activeInstances * 100;
    const rawCpu = capacity > 0 ? (demand / capacity) * 100 : 100;
    const cpuUtilization = round2(Math.min(100, rawCpu));

    const hourlyCost = round2(activeInstances * hourlyRate);
    const fixedCost = round2(baselineFixedInstances * hourlyRate);

    total24hCost = round2(total24hCost + hourlyCost);
    totalInstanceHours += activeInstances;
    if (activeInstances > peakInstances) {
      peakInstances = activeInstances;
    }

    // Determine scaling decision for the end of this hour (effective next hour)
    let scalingAction: ScalingAction = 'Hold';
    let actionDelta = 0;
    let note = 'Within target CPU thresholds.';
    let nextInstances = activeInstances;

    if (hour <= cooldownUntilHour) {
      scalingAction = 'Cooldown';
      note = `Cooldown active until ${formatHour(Math.min(23, cooldownUntilHour + 1))}.`;
    } else if (rawCpu > scaleOutThreshold) {
      if (activeInstances < maxInstances) {
        nextInstances = Math.min(maxInstances, activeInstances + scalingIncrement);
        actionDelta = nextInstances - activeInstances;
        scalingAction = 'Scale Out';
        scaleOutCount += 1;
        cooldownUntilHour = hour + cooldownSteps;
        note = `CPU (${cpuUtilization}%) > ${scaleOutThreshold}%. Added ${actionDelta} instance(s).`;
      } else {
        scalingAction = 'At Max';
        note = `CPU (${cpuUtilization}%) > ${scaleOutThreshold}%, already at max (${maxInstances}).`;
      }
    } else if (rawCpu < scaleInThreshold) {
      if (activeInstances > minInstances) {
        nextInstances = Math.max(minInstances, activeInstances - scalingIncrement);
        actionDelta = nextInstances - activeInstances;
        scalingAction = 'Scale In';
        scaleInCount += 1;
        cooldownUntilHour = hour + cooldownSteps;
        note = `CPU (${cpuUtilization}%) < ${scaleInThreshold}%. Removed ${Math.abs(actionDelta)} instance(s).`;
      } else {
        scalingAction = 'At Min';
        note = `CPU (${cpuUtilization}%) < ${scaleInThreshold}%, already at min (${minInstances}).`;
      }
    }

    steps.push({
      hour,
      label: formatHour(hour),
      demand,
      cpuUtilization,
      activeInstances,
      scalingAction,
      actionDelta,
      hourlyCost,
      fixedCost,
      note,
    });

    activeInstances = nextInstances;
  }

  const fixed24hCost = round2(24 * baselineFixedInstances * hourlyRate);
  const costDifference = round2(fixed24hCost - total24hCost);
  const percentageSavings =
    fixed24hCost > 0 ? round2((costDifference / fixed24hCost) * 100) : null;

  return {
    steps,
    total24hCost,
    totalInstanceHours,
    scaleOutCount,
    scaleInCount,
    peakWorkloadHour,
    peakWorkloadDemand,
    peakInstances,
    fixedBaselineInstances: baselineFixedInstances,
    fixed24hCost,
    costDifference,
    percentageSavings,
    hourlyRate,
    vmLabel: vmSpec.name,
    isAutoScalingCheaper: total24hCost < fixed24hCost,
  };
}
