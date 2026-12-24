import { ABES_CLOUD_PRICING } from '../data/pricing';
import type {
  CostBreakdownLine,
  CostCalculatorInput,
  CostComparisonResult,
  HybridSplitSummary,
  ServiceModel,
  SingleModelCostResult,
} from '../types';

export const DEFAULT_CALCULATOR_INPUT: CostCalculatorInput = {
  scenarioName: 'Campus Web Portal',
  serviceModel: 'PaaS',
  deploymentModel: 'Public',
  computeResource: 'standard-vm',
  instances: 2,
  hoursPerDay: 12,
  daysPerMonth: 30,
  storageGB: 100,
  storageType: 'standard',
  dataTransferGB: 80,
  saasUsers: 10,
  includeLoadBalancer: true,
  includeStaticIp: false,
  privateFixedCost: ABES_CLOUD_PRICING.defaults.privateFixedCostMonthly,
  communitySharedCost: ABES_CLOUD_PRICING.defaults.communitySharedCostMonthly,
  hybridPublicComputePct: 60,
  hybridPublicStoragePct: 50,
  saasIncludeExtraStorage: false,
  saasIncludeDataTransfer: false,
};

/**
 * Validates calculator inputs and returns descriptive errors.
 */
export function validateCalculatorInput(input: CostCalculatorInput): string[] {
  const errors: string[] = [];

  if (!Number.isFinite(input.instances) || input.instances < 0) {
    errors.push('Number of instances must be 0 or greater.');
  }
  if (!Number.isFinite(input.hoursPerDay) || input.hoursPerDay < 0 || input.hoursPerDay > 24) {
    errors.push('Hours per day must be between 0 and 24.');
  }
  if (!Number.isFinite(input.daysPerMonth) || input.daysPerMonth < 0 || input.daysPerMonth > 31) {
    errors.push('Operating days per month must be between 0 and 31.');
  }
  if (!Number.isFinite(input.storageGB) || input.storageGB < 0) {
    errors.push('Storage capacity (GB) cannot be negative.');
  }
  if (!Number.isFinite(input.dataTransferGB) || input.dataTransferGB < 0) {
    errors.push('Outbound data transfer (GB) cannot be negative.');
  }
  if (!Number.isFinite(input.saasUsers) || input.saasUsers < 0) {
    errors.push('Number of SaaS user licenses cannot be negative.');
  }
  if (!Number.isFinite(input.privateFixedCost) || input.privateFixedCost < 0) {
    errors.push('Private cloud fixed monthly cost cannot be negative.');
  }
  if (!Number.isFinite(input.communitySharedCost) || input.communitySharedCost < 0) {
    errors.push('Community cloud shared infrastructure cost cannot be negative.');
  }
  if (
    !Number.isFinite(input.hybridPublicComputePct) ||
    input.hybridPublicComputePct < 0 ||
    input.hybridPublicComputePct > 100
  ) {
    errors.push('Hybrid public compute percentage must be between 0% and 100%.');
  }
  if (
    !Number.isFinite(input.hybridPublicStoragePct) ||
    input.hybridPublicStoragePct < 0 ||
    input.hybridPublicStoragePct > 100
  ) {
    errors.push('Hybrid public storage percentage must be between 0% and 100%.');
  }

  return errors;
}

function clampNonNegative(val: number): number {
  return Number.isFinite(val) && val > 0 ? val : 0;
}

function round2(val: number): number {
  return Math.round(val * 100) / 100;
}

/**
 * Calculates monthly and annual costs for a single service model using the
 * fictional ABES Cloud rate card.
 */
export function calculateSingleModelCost(
  rawInput: CostCalculatorInput,
  modelOverride?: ServiceModel
): { result: SingleModelCostResult; hybridSplit?: HybridSplitSummary } {
  const serviceModel = modelOverride ?? rawInput.serviceModel;
  const deploymentModel = rawInput.deploymentModel;

  const instances = clampNonNegative(rawInput.instances);
  const hoursPerDay = Math.min(24, clampNonNegative(rawInput.hoursPerDay));
  const daysPerMonth = Math.min(31, clampNonNegative(rawInput.daysPerMonth));
  const storageGB = clampNonNegative(rawInput.storageGB);
  const dataTransferGB = clampNonNegative(rawInput.dataTransferGB);
  const saasUsers = clampNonNegative(rawInput.saasUsers);
  const privateFixedCost = clampNonNegative(rawInput.privateFixedCost);
  const communitySharedCost = clampNonNegative(rawInput.communitySharedCost);
  const pubComputeRatio = Math.min(100, clampNonNegative(rawInput.hybridPublicComputePct)) / 100;
  const pubStorageRatio = Math.min(100, clampNonNegative(rawInput.hybridPublicStoragePct)) / 100;

  const vmSpec = ABES_CLOUD_PRICING.compute[rawInput.computeResource];
  const storageSpec = ABES_CLOUD_PRICING.storage[rawInput.storageType];

  const breakdown: CostBreakdownLine[] = [];

  // Base formulas
  const computeHours = round2(instances * hoursPerDay * daysPerMonth);
  let computeCost = 0;
  let storageCost = 0;
  let dataTransferCost = 0;
  let optionalCharges = 0;
  let fixedCosts = 0;
  let hybridSplit: HybridSplitSummary | undefined;

  if (serviceModel === 'SaaS') {
    // SaaS: User license fee + ONLY explicitly enabled optional add-ons
    computeCost = round2(saasUsers * ABES_CLOUD_PRICING.saas.monthlyRatePerUser);
    breakdown.push({
      category: 'Licensing',
      label: `SaaS User Licenses (${saasUsers} users)`,
      formula: `${saasUsers} × ₹${ABES_CLOUD_PRICING.saas.monthlyRatePerUser}/user`,
      amount: computeCost,
      environment: deploymentModel === 'Community' ? 'Shared' : 'Public',
    });

    if (rawInput.saasIncludeExtraStorage && storageGB > 0) {
      storageCost = round2(storageGB * storageSpec.monthlyRatePerGB);
      breakdown.push({
        category: 'Optional',
        label: `Extra Add-on ${storageSpec.name} (${storageGB} GB)`,
        formula: `${storageGB} GB × ₹${storageSpec.monthlyRatePerGB}/GB`,
        amount: storageCost,
      });
    }

    if (rawInput.saasIncludeDataTransfer && dataTransferGB > 0) {
      dataTransferCost = round2(dataTransferGB * ABES_CLOUD_PRICING.networking.dataTransferOutPerGB);
      breakdown.push({
        category: 'Optional',
        label: `Optional Data Egress Add-on (${dataTransferGB} GB)`,
        formula: `${dataTransferGB} GB × ₹${ABES_CLOUD_PRICING.networking.dataTransferOutPerGB}/GB`,
        amount: dataTransferCost,
      });
    }
  } else {
    // IaaS or PaaS
    const hourlyRate =
      serviceModel === 'IaaS' ? vmSpec.hourlyRate : ABES_CLOUD_PRICING.managedRuntime.hourlyRate;
    const computeLabel =
      serviceModel === 'IaaS' ? `${vmSpec.name} Compute` : ABES_CLOUD_PRICING.managedRuntime.name;

    if (deploymentModel === 'Hybrid') {
      const pubComputeHours = round2(computeHours * pubComputeRatio);
      const privComputeHours = round2(computeHours - pubComputeHours);
      const pubComputeCost = round2(pubComputeHours * hourlyRate);

      const pubStorageGB = round2(storageGB * pubStorageRatio);
      const privStorageGB = round2(storageGB - pubStorageGB);
      const pubStorageCost = round2(pubStorageGB * storageSpec.monthlyRatePerGB);

      computeCost = pubComputeCost;
      storageCost = pubStorageCost;
      dataTransferCost = round2(dataTransferGB * ABES_CLOUD_PRICING.networking.dataTransferOutPerGB);
      fixedCosts = privateFixedCost;

      breakdown.push({
        category: 'Compute',
        label: `Public ${computeLabel} (${Math.round(pubComputeRatio * 100)}%)`,
        formula: `${pubComputeHours} hrs × ₹${hourlyRate}/hr`,
        amount: pubComputeCost,
        environment: 'Public',
      });
      breakdown.push({
        category: 'Compute',
        label: `Private ${computeLabel} (${Math.round((1 - pubComputeRatio) * 100)}%)`,
        formula: `${privComputeHours} hrs covered by fixed private base`,
        amount: 0,
        environment: 'Private',
      });
      breakdown.push({
        category: 'Storage',
        label: `Public ${storageSpec.name} (${pubStorageGB} GB)`,
        formula: `${pubStorageGB} GB × ₹${storageSpec.monthlyRatePerGB}/GB`,
        amount: pubStorageCost,
        environment: 'Public',
      });
      breakdown.push({
        category: 'Storage',
        label: `Private ${storageSpec.name} (${privStorageGB} GB)`,
        formula: `${privStorageGB} GB covered by fixed private base`,
        amount: 0,
        environment: 'Private',
      });
      breakdown.push({
        category: 'Networking',
        label: `Public Data Transfer Out (${dataTransferGB} GB)`,
        formula: `${dataTransferGB} GB × ₹${ABES_CLOUD_PRICING.networking.dataTransferOutPerGB}/GB`,
        amount: dataTransferCost,
        environment: 'Public',
      });
      if (fixedCosts > 0) {
        breakdown.push({
          category: 'Fixed Infrastructure',
          label: 'Private Cloud Fixed Base Cost',
          formula: `Monthly dedicated base fee`,
          amount: fixedCosts,
          environment: 'Private',
        });
      }

      hybridSplit = {
        publicComputeCost: pubComputeCost,
        privateComputeShare: round2(privComputeHours * hourlyRate),
        publicStorageCost: pubStorageCost,
        privateStorageShare: round2(privStorageGB * storageSpec.monthlyRatePerGB),
        publicNetworkingCost: dataTransferCost,
        privateFixedCost: fixedCosts,
      };
    } else {
      computeCost = round2(computeHours * hourlyRate);
      storageCost = round2(storageGB * storageSpec.monthlyRatePerGB);
      dataTransferCost = round2(dataTransferGB * ABES_CLOUD_PRICING.networking.dataTransferOutPerGB);

      const env =
        deploymentModel === 'Private'
          ? 'Private'
          : deploymentModel === 'Community'
            ? 'Shared'
            : 'Public';

      breakdown.push({
        category: 'Compute',
        label: `${computeLabel} (${instances} × ${hoursPerDay}h × ${daysPerMonth}d)`,
        formula: `${computeHours} hrs × ₹${hourlyRate}/hr`,
        amount: computeCost,
        environment: env,
      });
      breakdown.push({
        category: 'Storage',
        label: `${storageSpec.name} (${storageGB} GB)`,
        formula: `${storageGB} GB × ₹${storageSpec.monthlyRatePerGB}/GB`,
        amount: storageCost,
        environment: env,
      });
      breakdown.push({
        category: 'Networking',
        label: `Outbound Data Transfer (${dataTransferGB} GB)`,
        formula: `${dataTransferGB} GB × ₹${ABES_CLOUD_PRICING.networking.dataTransferOutPerGB}/GB`,
        amount: dataTransferCost,
        environment: env,
      });

      if (deploymentModel === 'Private' && privateFixedCost > 0) {
        fixedCosts = privateFixedCost;
        breakdown.push({
          category: 'Fixed Infrastructure',
          label: 'Dedicated Private Cloud Base Fee',
          formula: `Fixed monthly facility/hardware allocation`,
          amount: fixedCosts,
          environment: 'Private',
        });
      }

      if (deploymentModel === 'Community' && communitySharedCost > 0) {
        fixedCosts = communitySharedCost;
        breakdown.push({
          category: 'Fixed Infrastructure',
          label: 'Community Shared-Infrastructure Fee',
          formula: `Shared governance & compliance allocation`,
          amount: fixedCosts,
          environment: 'Shared',
        });
      }
    }
  }

  // Explicit optional charges
  if (rawInput.includeLoadBalancer && (serviceModel !== 'SaaS' || rawInput.includeLoadBalancer)) {
    // Only charge LB for SaaS if user explicitly left it enabled
    if (serviceModel !== 'SaaS') {
      optionalCharges += ABES_CLOUD_PRICING.networking.loadBalancerMonthly;
      breakdown.push({
        category: 'Optional',
        label: 'Load Balancer',
        formula: `₹${ABES_CLOUD_PRICING.networking.loadBalancerMonthly}/month`,
        amount: ABES_CLOUD_PRICING.networking.loadBalancerMonthly,
      });
    }
  }

  if (rawInput.includeStaticIp && serviceModel !== 'SaaS') {
    optionalCharges += ABES_CLOUD_PRICING.networking.staticPublicIpMonthly;
    breakdown.push({
      category: 'Optional',
      label: 'Static Public IP',
      formula: `₹${ABES_CLOUD_PRICING.networking.staticPublicIpMonthly}/month`,
      amount: ABES_CLOUD_PRICING.networking.staticPublicIpMonthly,
    });
  }

  const monthlyTotal = round2(
    computeCost + storageCost + dataTransferCost + optionalCharges + fixedCosts
  );
  const annualTotal = round2(monthlyTotal * 12);

  // Cost per operating hour (meaningful when computeHours > 0 for IaaS/PaaS)
  const operatingHours = round2(hoursPerDay * daysPerMonth);
  const costPerOperatingHour =
    serviceModel !== 'SaaS' && operatingHours > 0 ? round2(monthlyTotal / operatingHours) : null;

  return {
    result: {
      serviceModel,
      deploymentModel,
      computeHours: serviceModel === 'SaaS' ? 0 : computeHours,
      computeCost,
      storageCost,
      dataTransferCost,
      optionalCharges,
      fixedCosts,
      monthlyTotal,
      annualTotal,
      costPerOperatingHour,
      breakdown,
    },
    hybridSplit,
  };
}

/**
 * Computes side-by-side comparison across IaaS, PaaS, and SaaS under
 * documented workload assumptions.
 */
export function calculateCostComparison(input: CostCalculatorInput): CostComparisonResult {
  const validationErrors = validateCalculatorInput(input);

  const iaasCalc = calculateSingleModelCost(input, 'IaaS');
  const paasCalc = calculateSingleModelCost(input, 'PaaS');
  const saasCalc = calculateSingleModelCost(input, 'SaaS');

  const results: Record<ServiceModel, SingleModelCostResult> = {
    IaaS: iaasCalc.result,
    PaaS: paasCalc.result,
    SaaS: saasCalc.result,
  };

  const selected = results[input.serviceModel];
  const hybridSplit =
    input.serviceModel === 'IaaS'
      ? iaasCalc.hybridSplit
      : input.serviceModel === 'PaaS'
        ? paasCalc.hybridSplit
        : undefined;

  const sorted = (['IaaS', 'PaaS', 'SaaS'] as ServiceModel[]).sort(
    (a, b) => results[a].monthlyTotal - results[b].monthlyTotal
  );
  const cheapestModel = sorted[0];
  const cheapestCost = results[cheapestModel].monthlyTotal;

  const percentageVsCheapest: Record<ServiceModel, number> = {
    IaaS: cheapestCost > 0 ? round2(((results.IaaS.monthlyTotal - cheapestCost) / cheapestCost) * 100) : 0,
    PaaS: cheapestCost > 0 ? round2(((results.PaaS.monthlyTotal - cheapestCost) / cheapestCost) * 100) : 0,
    SaaS: cheapestCost > 0 ? round2(((results.SaaS.monthlyTotal - cheapestCost) / cheapestCost) * 100) : 0,
  };

  const vmName = ABES_CLOUD_PRICING.compute[input.computeResource].name;
  const assumptions = [
    `Workload: ${input.instances} instance(s), ${input.hoursPerDay} hrs/day, ${input.daysPerMonth} days/month.`,
    `IaaS uses ${vmName} (₹${ABES_CLOUD_PRICING.compute[input.computeResource].hourlyRate}/hr); PaaS uses Managed Runtime (₹${ABES_CLOUD_PRICING.managedRuntime.hourlyRate}/hr).`,
    `SaaS assumes ${input.saasUsers} active user license(s) at ₹${ABES_CLOUD_PRICING.saas.monthlyRatePerUser}/user/month (add-ons excluded unless toggled).`,
    `Deployment model: ${input.deploymentModel} Cloud. Fictional ABES Cloud educational pricing.`,
  ];

  return {
    selected,
    iaas: results.IaaS,
    paas: results.PaaS,
    saas: results.SaaS,
    cheapestModel,
    percentageVsCheapest,
    hybridSplit,
    validationErrors,
    assumptions,
  };
}
