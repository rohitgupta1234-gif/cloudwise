import { describe, expect, it } from 'vitest';
import {
  DEFAULT_AUTOSCALING_CONFIG,
  runAutoScalingSimulation,
} from '../autoScaling';
import {
  calculateCostComparison,
  calculateSingleModelCost,
  DEFAULT_CALCULATOR_INPUT,
  validateCalculatorInput,
} from '../costCalculator';
import {
  DEFAULT_ADVISOR_ANSWERS,
  evaluateCloudRecommendation,
} from '../recommendationEngine';

describe('CloudWise Cost Calculator', () => {
  it('calculates IaaS monthly and annual costs accurately', () => {
    const input = {
      ...DEFAULT_CALCULATOR_INPUT,
      serviceModel: 'IaaS' as const,
      deploymentModel: 'Public' as const,
      computeResource: 'standard-vm' as const, // ₹6/hr
      instances: 2,
      hoursPerDay: 10,
      daysPerMonth: 30, // 600 compute hours => ₹3600
      storageGB: 100,
      storageType: 'standard' as const, // ₹2/GB => ₹200
      dataTransferGB: 50, // ₹1/GB => ₹50
      includeLoadBalancer: true, // ₹100
      includeStaticIp: true, // ₹50
    };

    const { result } = calculateSingleModelCost(input);
    expect(result.computeHours).toBe(600);
    expect(result.computeCost).toBe(3600);
    expect(result.storageCost).toBe(200);
    expect(result.dataTransferCost).toBe(50);
    expect(result.optionalCharges).toBe(150);
    expect(result.monthlyTotal).toBe(4000);
    expect(result.annualTotal).toBe(4000 * 12);
    expect(result.costPerOperatingHour).toBeCloseTo(4000 / 300, 2);
  });

  it('uses managed runtime rate (₹8/hr) for PaaS', () => {
    const input = {
      ...DEFAULT_CALCULATOR_INPUT,
      serviceModel: 'PaaS' as const,
      deploymentModel: 'Public' as const,
      instances: 1,
      hoursPerDay: 10,
      daysPerMonth: 20, // 200 hrs × ₹8 = ₹1600
      storageGB: 50,
      storageType: 'premium' as const, // ₹5 × 50 = ₹250
      dataTransferGB: 100, // ₹100
      includeLoadBalancer: false,
      includeStaticIp: false,
    };

    const { result } = calculateSingleModelCost(input);
    expect(result.computeCost).toBe(1600);
    expect(result.storageCost).toBe(250);
    expect(result.dataTransferCost).toBe(100);
    expect(result.monthlyTotal).toBe(1950);
    expect(result.annualTotal).toBe(1950 * 12);
  });

  it('charges SaaS only for user licenses unless optional add-ons are explicitly enabled', () => {
    const input = {
      ...DEFAULT_CALCULATOR_INPUT,
      serviceModel: 'SaaS' as const,
      saasUsers: 8, // 8 × ₹250 = ₹2000
      storageGB: 500,
      dataTransferGB: 200,
      includeLoadBalancer: true,
      includeStaticIp: true,
      saasIncludeExtraStorage: false,
      saasIncludeDataTransfer: false,
    };

    const { result } = calculateSingleModelCost(input);
    expect(result.computeCost).toBe(2000);
    expect(result.storageCost).toBe(0);
    expect(result.dataTransferCost).toBe(0);
    expect(result.optionalCharges).toBe(0);
    expect(result.monthlyTotal).toBe(2000);
    expect(result.annualTotal).toBe(24000);
  });

  it('splits Hybrid Cloud compute and storage correctly between public and private', () => {
    const input = {
      ...DEFAULT_CALCULATOR_INPUT,
      serviceModel: 'IaaS' as const,
      deploymentModel: 'Hybrid' as const,
      computeResource: 'basic-vm' as const, // ₹3/hr
      instances: 2,
      hoursPerDay: 10,
      daysPerMonth: 10, // 200 total hrs
      hybridPublicComputePct: 60, // 120 public hrs => ₹360
      storageGB: 100,
      storageType: 'standard' as const, // ₹2/GB
      hybridPublicStoragePct: 50, // 50 GB public => ₹100
      dataTransferGB: 40, // ₹40
      privateFixedCost: 3000,
      includeLoadBalancer: false,
      includeStaticIp: false,
    };

    const { result, hybridSplit } = calculateSingleModelCost(input);
    expect(result.computeCost).toBe(360);
    expect(result.storageCost).toBe(100);
    expect(result.dataTransferCost).toBe(40);
    expect(result.fixedCosts).toBe(3000);
    expect(result.monthlyTotal).toBe(3500);
    expect(hybridSplit?.privateComputeShare).toBe(240);
    expect(hybridSplit?.privateStorageShare).toBe(100);
  });

  it('rejects negative and out-of-range inputs', () => {
    const invalid = {
      ...DEFAULT_CALCULATOR_INPUT,
      instances: -1,
      hoursPerDay: 26,
      daysPerMonth: 40,
      storageGB: -10,
      dataTransferGB: -5,
      saasUsers: -2,
    };
    const errors = validateCalculatorInput(invalid);
    expect(errors.length).toBeGreaterThanOrEqual(6);
  });

  it('handles zero-cost baselines safely when computing percentage differences', () => {
    const zeroInput = {
      ...DEFAULT_CALCULATOR_INPUT,
      instances: 0,
      storageGB: 0,
      dataTransferGB: 0,
      saasUsers: 0,
      includeLoadBalancer: false,
      includeStaticIp: false,
    };
    const comparison = calculateCostComparison(zeroInput);
    expect(comparison.iaas.monthlyTotal).toBe(0);
    expect(Number.isNaN(comparison.percentageVsCheapest.IaaS)).toBe(false);
    expect(Number.isFinite(comparison.percentageVsCheapest.PaaS)).toBe(true);
  });
});

describe('CloudWise Auto-Scaling Simulator', () => {
  it('is strictly deterministic for identical inputs', () => {
    const runA = runAutoScalingSimulation(DEFAULT_AUTOSCALING_CONFIG);
    const runB = runAutoScalingSimulation(DEFAULT_AUTOSCALING_CONFIG);
    expect(runA).toEqual(runB);
  });

  it('respects min and max instance limits', () => {
    const summary = runAutoScalingSimulation({
      ...DEFAULT_AUTOSCALING_CONFIG,
      workloadProfileId: 'sudden-surge',
      minInstances: 2,
      maxInstances: 4,
      initialInstances: 2,
      cooldownMinutes: 0,
    });
    for (const step of summary.steps) {
      expect(step.activeInstances).toBeGreaterThanOrEqual(2);
      expect(step.activeInstances).toBeLessThanOrEqual(4);
    }
  });

  it('enforces cooldown periods between consecutive scaling actions', () => {
    const summary = runAutoScalingSimulation({
      ...DEFAULT_AUTOSCALING_CONFIG,
      workloadProfileId: 'sudden-surge',
      cooldownMinutes: 120, // 2-hour cooldown
      minInstances: 1,
      maxInstances: 10,
      initialInstances: 1,
    });
    const cooldownSteps = summary.steps.filter((s) => s.scalingAction === 'Cooldown');
    expect(cooldownSteps.length).toBeGreaterThan(0);
  });
});

describe('CloudWise Recommendation Engine', () => {
  it('recommends IaaS for custom infrastructure with high control', () => {
    const rec = evaluateCloudRecommendation({
      ...DEFAULT_ADVISOR_ANSWERS,
      buildingType: 'vm-custom-infra',
      controlLevel: 'high',
      adminPreference: 'manage-servers',
      primaryPriority: 'max-flexibility',
    });
    expect(rec.recommendedServiceModel).toBe('IaaS');
  });

  it('recommends SaaS for ready-to-use end-user software', () => {
    const rec = evaluateCloudRecommendation({
      ...DEFAULT_ADVISOR_ANSWERS,
      buildingType: 'end-user-software',
      controlLevel: 'low',
      adminPreference: 'ready-to-use',
      primaryPriority: 'minimal-maintenance',
    });
    expect(rec.recommendedServiceModel).toBe('SaaS');
  });

  it('recommends Private/Community for sensitive government data', () => {
    const rec = evaluateCloudRecommendation({
      ...DEFAULT_ADVISOR_ANSWERS,
      dataType: 'sensitive',
      organizationType: 'government',
      workloadPattern: 'stable',
      primaryPriority: 'data-control',
    });
    expect(['Private', 'Community']).toContain(rec.recommendedDeploymentModel);
  });
});
