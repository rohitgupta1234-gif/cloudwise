export type ServiceModel = 'IaaS' | 'PaaS' | 'SaaS';
export type DeploymentModel = 'Public' | 'Private' | 'Hybrid' | 'Community';

export type ComputeResourceId = 'basic-vm' | 'standard-vm' | 'high-perf-vm';
export type RuntimeResourceId = 'managed-runtime';
export type StorageTypeId = 'standard' | 'premium' | 'backup';

export type NavSection =
  | 'dashboard'
  | 'advisor'
  | 'calculator'
  | 'autoscaling'
  | 'concepts'
  | 'reports'
  | 'about';

/* ==================== Advisor Types ==================== */

export type BuildingType =
  | 'vm-custom-infra'
  | 'web-app'
  | 'end-user-software'
  | 'data-processing'
  | 'strict-data-control';

export type ControlLevel = 'high' | 'medium' | 'low';

export type AdminPreference =
  | 'manage-servers'
  | 'focus-dev'
  | 'ready-to-use';

export type PrimaryPriority =
  | 'lowest-cost'
  | 'max-flexibility'
  | 'fast-development'
  | 'minimal-maintenance'
  | 'data-control';

export type DataType = 'public' | 'internal' | 'sensitive';
export type WorkloadPattern = 'stable' | 'variable' | 'unpredictable';
export type OrganizationType = 'student' | 'startup' | 'enterprise' | 'government';

export interface AdvisorAnswers {
  buildingType: BuildingType;
  controlLevel: ControlLevel;
  adminPreference: AdminPreference;
  primaryPriority: PrimaryPriority;
  dataType: DataType;
  workloadPattern: WorkloadPattern;
  organizationType: OrganizationType;
}

export interface ModelScoreBreakdown {
  model: ServiceModel;
  score: number;
  percentage: number;
  reasons: string[];
}

export interface DeploymentScoreBreakdown {
  model: DeploymentModel;
  score: number;
  percentage: number;
  reasons: string[];
}

export interface ServiceModelDetails {
  model: ServiceModel;
  fullName: string;
  tagline: string;
  advantages: string[];
  disadvantages: string[];
  userResponsibilities: string[];
  providerResponsibilities: string[];
  exampleUseCases: string[];
  whyAlternativeLessSuitable: string;
}

export interface DeploymentModelDetails {
  model: DeploymentModel;
  fullName: string;
  summary: string;
  costConsiderations: string;
  control: string;
  scalability: string;
  maintenance: string;
  securityResponsibilities: string;
  suitableUseCases: string;
}

export interface AdvisorRecommendation {
  recommendedServiceModel: ServiceModel;
  serviceConfidence: number;
  serviceScores: ModelScoreBreakdown[];
  serviceSummary: string;
  serviceDetails: ServiceModelDetails;
  alternatives: {
    model: ServiceModel;
    reasonLessSuitable: string;
    score: number;
  }[];
  recommendedDeploymentModel: DeploymentModel;
  deploymentConfidence: number;
  deploymentScores: DeploymentScoreBreakdown[];
  deploymentSummary: string;
  deploymentDetails: DeploymentModelDetails;
  answers: AdvisorAnswers;
}

/* ==================== Cost Calculator Types ==================== */

export interface CostCalculatorInput {
  scenarioName: string;
  serviceModel: ServiceModel;
  deploymentModel: DeploymentModel;
  computeResource: ComputeResourceId;
  instances: number;
  hoursPerDay: number;
  daysPerMonth: number;
  storageGB: number;
  storageType: StorageTypeId;
  dataTransferGB: number;
  saasUsers: number;
  includeLoadBalancer: boolean;
  includeStaticIp: boolean;
  privateFixedCost: number;
  communitySharedCost: number;
  /** For Hybrid Cloud: percentage of compute & storage placed on Public Cloud (0-100) */
  hybridPublicComputePct: number;
  hybridPublicStoragePct: number;
  /** Optional flags for SaaS explicit add-ons */
  saasIncludeExtraStorage: boolean;
  saasIncludeDataTransfer: boolean;
}

export interface CostBreakdownLine {
  category: 'Compute' | 'Storage' | 'Networking' | 'Optional' | 'Fixed Infrastructure' | 'Licensing';
  label: string;
  formula: string;
  amount: number;
  environment?: 'Public' | 'Private' | 'Shared';
}

export interface SingleModelCostResult {
  serviceModel: ServiceModel;
  deploymentModel: DeploymentModel;
  computeHours: number;
  computeCost: number;
  storageCost: number;
  dataTransferCost: number;
  optionalCharges: number;
  fixedCosts: number;
  monthlyTotal: number;
  annualTotal: number;
  costPerOperatingHour: number | null;
  breakdown: CostBreakdownLine[];
}

export interface HybridSplitSummary {
  publicComputeCost: number;
  privateComputeShare: number;
  publicStorageCost: number;
  privateStorageShare: number;
  publicNetworkingCost: number;
  privateFixedCost: number;
}

export interface CostComparisonResult {
  selected: SingleModelCostResult;
  iaas: SingleModelCostResult;
  paas: SingleModelCostResult;
  saas: SingleModelCostResult;
  cheapestModel: ServiceModel;
  percentageVsCheapest: Record<ServiceModel, number>;
  hybridSplit?: HybridSplitSummary;
  validationErrors: string[];
  assumptions: string[];
}

/* ==================== Auto-Scaling Types ==================== */

export type WorkloadProfileId =
  | 'normal-day'
  | 'morning-spike'
  | 'evening-peak'
  | 'sudden-surge'
  | 'custom';

export interface WorkloadProfile {
  id: WorkloadProfileId;
  name: string;
  description: string;
  hourlyDemand: number[]; // length 24, relative requests/unit capacity (0-500+)
}

export interface AutoScalingConfig {
  initialInstances: number;
  minInstances: number;
  maxInstances: number;
  scaleOutThreshold: number; // CPU %
  scaleInThreshold: number; // CPU %
  cooldownMinutes: number;
  scalingIncrement: number;
  workloadProfileId: WorkloadProfileId;
  customDemand: number[]; // 24 hourly values
  vmResource: ComputeResourceId;
  baselineFixedInstances: number;
}

export type ScalingAction = 'Scale Out' | 'Scale In' | 'Hold' | 'Cooldown' | 'At Max' | 'At Min';

export interface HourlySimulationStep {
  hour: number;
  label: string;
  demand: number;
  cpuUtilization: number;
  activeInstances: number;
  scalingAction: ScalingAction;
  actionDelta: number;
  hourlyCost: number;
  fixedCost: number;
  note: string;
}

export interface AutoScalingSummary {
  steps: HourlySimulationStep[];
  total24hCost: number;
  totalInstanceHours: number;
  scaleOutCount: number;
  scaleInCount: number;
  peakWorkloadHour: number;
  peakWorkloadDemand: number;
  peakInstances: number;
  fixedBaselineInstances: number;
  fixed24hCost: number;
  costDifference: number; // fixed24hCost - total24hCost (positive = savings, negative = extra cost)
  percentageSavings: number | null; // null if fixed24hCost === 0
  hourlyRate: number;
  vmLabel: string;
  isAutoScalingCheaper: boolean;
}

/* ==================== Reports & Concepts Types ==================== */

export interface SavedReport {
  id: string;
  name: string;
  createdAt: string;
  serviceModel: ServiceModel;
  deploymentModel: DeploymentModel;
  estimatedMonthlyCost: number;
  costComparison: {
    iaas: number;
    paas: number;
    saas: number;
    cheapest: ServiceModel;
  };
  calculatorInput: CostCalculatorInput;
  advisorSummary?: string;
  simulationSummary?: {
    profileName: string;
    total24hCost: number;
    fixed24hCost: number;
    scaleOutCount: number;
    scaleInCount: number;
    peakInstances: number;
    costDifference: number;
    percentageSavings: number | null;
  };
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  category: string;
}

export interface FlashcardItem {
  id: string;
  front: string;
  back: string;
  category: string;
}
