import { DEPLOYMENT_MODEL_DETAILS, SERVICE_MODEL_DETAILS } from '../data/cloudConcepts';
import type {
  AdvisorAnswers,
  AdvisorRecommendation,
  DeploymentModel,
  DeploymentScoreBreakdown,
  ModelScoreBreakdown,
  ServiceModel,
} from '../types';

export const DEFAULT_ADVISOR_ANSWERS: AdvisorAnswers = {
  buildingType: 'web-app',
  controlLevel: 'medium',
  adminPreference: 'focus-dev',
  primaryPriority: 'fast-development',
  dataType: 'internal',
  workloadPattern: 'variable',
  organizationType: 'student',
};

/**
 * Transparent, deterministic rule-based scoring engine.
 * Evaluates Service Model (IaaS / PaaS / SaaS) and Deployment Model
 * (Public / Private / Hybrid / Community) independently.
 */
export function evaluateCloudRecommendation(answers: AdvisorAnswers): AdvisorRecommendation {
  const sScores: Record<ServiceModel, { score: number; reasons: string[] }> = {
    IaaS: { score: 0, reasons: [] },
    PaaS: { score: 0, reasons: [] },
    SaaS: { score: 0, reasons: [] },
  };

  // 1. Building type
  switch (answers.buildingType) {
    case 'vm-custom-infra':
      sScores.IaaS.score += 5;
      sScores.IaaS.reasons.push('Building custom VMs or infrastructure directly aligns with IaaS.');
      sScores.PaaS.score += 1;
      break;
    case 'web-app':
      sScores.PaaS.score += 5;
      sScores.PaaS.reasons.push('Web applications deploy rapidly on managed PaaS runtimes.');
      sScores.IaaS.score += 2;
      break;
    case 'end-user-software':
      sScores.SaaS.score += 5;
      sScores.SaaS.reasons.push('End-user software needs are best served by ready-to-use SaaS products.');
      sScores.PaaS.score += 1;
      break;
    case 'data-processing':
      sScores.IaaS.score += 4;
      sScores.IaaS.reasons.push('Data processing pipelines often need tailored compute & storage VMs.');
      sScores.PaaS.score += 3;
      sScores.PaaS.reasons.push('Managed runtimes can also streamline scheduled data workloads.');
      break;
    case 'strict-data-control':
      sScores.IaaS.score += 4;
      sScores.IaaS.reasons.push('Strict data control benefits from OS and network-level isolation in IaaS.');
      sScores.PaaS.score += 2;
      break;
  }

  // 2. Infrastructure control
  switch (answers.controlLevel) {
    case 'high':
      sScores.IaaS.score += 4;
      sScores.IaaS.reasons.push('High infrastructure control requires direct access to VMs and OS settings.');
      sScores.PaaS.score += 1;
      break;
    case 'medium':
      sScores.PaaS.score += 4;
      sScores.PaaS.reasons.push('Medium control matches PaaS app-level configuration without OS overhead.');
      sScores.IaaS.score += 2;
      break;
    case 'low':
      sScores.SaaS.score += 4;
      sScores.SaaS.reasons.push('Low infrastructure control fits managed SaaS subscriptions.');
      sScores.PaaS.score += 2;
      break;
  }

  // 3. System administration preference
  switch (answers.adminPreference) {
    case 'manage-servers':
      sScores.IaaS.score += 5;
      sScores.IaaS.reasons.push('You prefer managing servers and operating systems directly.');
      break;
    case 'focus-dev':
      sScores.PaaS.score += 5;
      sScores.PaaS.reasons.push('You want to focus on application code instead of server maintenance.');
      break;
    case 'ready-to-use':
      sScores.SaaS.score += 5;
      sScores.SaaS.reasons.push('You want a ready-to-use application with zero server administration.');
      break;
  }

  // 4. Primary priority
  switch (answers.primaryPriority) {
    case 'lowest-cost':
      sScores.IaaS.score += 2;
      sScores.PaaS.score += 2;
      sScores.SaaS.score += 2;
      sScores.PaaS.reasons.push('Low operational effort helps keep small-team total cost manageable.');
      sScores.IaaS.reasons.push('Fine-grained VM sizing can optimize raw compute spend.');
      sScores.SaaS.reasons.push('Small seat counts can make SaaS economical without build costs.');
      break;
    case 'max-flexibility':
      sScores.IaaS.score += 4;
      sScores.IaaS.reasons.push('Maximum architectural flexibility is a core strength of IaaS.');
      break;
    case 'fast-development':
      sScores.PaaS.score += 4;
      sScores.PaaS.reasons.push('Fast development cycles benefit strongly from managed PaaS platforms.');
      sScores.SaaS.score += 1;
      break;
    case 'minimal-maintenance':
      sScores.SaaS.score += 4;
      sScores.SaaS.reasons.push('Minimal maintenance is the hallmark advantage of SaaS.');
      sScores.PaaS.score += 2;
      sScores.PaaS.reasons.push('PaaS eliminates OS patching and hardware upkeep.');
      break;
    case 'data-control':
      sScores.IaaS.score += 3;
      sScores.IaaS.reasons.push('IaaS offers deeper control over storage encryption and network rules.');
      sScores.PaaS.score += 1;
      break;
  }

  // 5. Data sensitivity nuance (mild tie-breaking effect without claiming one model is always more secure)
  if (answers.dataType === 'sensitive') {
    sScores.IaaS.score += 2;
    sScores.IaaS.reasons.push('Sensitive data can benefit from granular network and OS-level hardening options.');
  } else if (answers.dataType === 'public') {
    sScores.PaaS.score += 1;
    sScores.SaaS.score += 1;
  }

  const totalServiceScore = sScores.IaaS.score + sScores.PaaS.score + sScores.SaaS.score || 1;
  const serviceOrder: ServiceModel[] = ['IaaS', 'PaaS', 'SaaS'];
  const serviceScores: ModelScoreBreakdown[] = serviceOrder
    .map((model) => ({
      model,
      score: sScores[model].score,
      percentage: Math.round((sScores[model].score / totalServiceScore) * 100),
      reasons: sScores[model].reasons,
    }))
    .sort((a, b) => b.score - a.score);

  const recommendedServiceModel = serviceScores[0].model;
  const topScore = serviceScores[0].score;
  const secondScore = serviceScores[1].score;
  // Confidence blends share of total points and margin over runner-up (clamped 45–96%)
  const serviceConfidence = Math.min(
    96,
    Math.max(45, Math.round(serviceScores[0].percentage + (topScore - secondScore) * 3))
  );

  // ==================== Deployment Model Scoring ====================
  const dScores: Record<DeploymentModel, { score: number; reasons: string[] }> = {
    Public: { score: 0, reasons: [] },
    Private: { score: 0, reasons: [] },
    Hybrid: { score: 0, reasons: [] },
    Community: { score: 0, reasons: [] },
  };

  // Data sensitivity
  switch (answers.dataType) {
    case 'public':
      dScores.Public.score += 5;
      dScores.Public.reasons.push('Public data works smoothly on cost-efficient multi-tenant Public Cloud.');
      dScores.Hybrid.score += 1;
      break;
    case 'internal':
      dScores.Public.score += 2;
      dScores.Hybrid.score += 4;
      dScores.Hybrid.reasons.push('Internal business data often balances private core systems with public services.');
      dScores.Community.score += 2;
      break;
    case 'sensitive':
      dScores.Private.score += 5;
      dScores.Private.reasons.push('Sensitive or regulated data often favors dedicated Private Cloud isolation.');
      dScores.Hybrid.score += 4;
      dScores.Hybrid.reasons.push('Hybrid Cloud keeps sensitive data private while using public elasticity.');
      dScores.Community.score += 3;
      dScores.Community.reasons.push('Community Cloud supports shared compliance mandates across peer organizations.');
      break;
  }

  // Organization type
  switch (answers.organizationType) {
    case 'student':
      dScores.Public.score += 5;
      dScores.Public.reasons.push('Students and individuals benefit from zero upfront hardware cost on Public Cloud.');
      break;
    case 'startup':
      dScores.Public.score += 4;
      dScores.Public.reasons.push('Startups prioritize speed and pay-as-you-go elasticity offered by Public Cloud.');
      dScores.Hybrid.score += 1;
      break;
    case 'enterprise':
      dScores.Hybrid.score += 4;
      dScores.Hybrid.reasons.push('Enterprises frequently combine existing private servers with public cloud scale.');
      dScores.Private.score += 2;
      dScores.Public.score += 1;
      break;
    case 'government':
      dScores.Community.score += 5;
      dScores.Community.reasons.push('Government and regulated bodies often share compliant Community Cloud infrastructure.');
      dScores.Private.score += 4;
      dScores.Private.reasons.push('Dedicated Private Cloud provides strong governance and isolation.');
      break;
  }

  // Workload pattern
  switch (answers.workloadPattern) {
    case 'stable':
      dScores.Private.score += 2;
      dScores.Private.reasons.push('Stable, predictable demand can utilize dedicated capacity effectively.');
      dScores.Public.score += 2;
      break;
    case 'variable':
      dScores.Public.score += 3;
      dScores.Public.reasons.push('Variable demand benefits from elastic pay-as-you-go scaling.');
      dScores.Hybrid.score += 2;
      dScores.Hybrid.reasons.push('Hybrid Cloud can burst variable peaks into public infrastructure.');
      break;
    case 'unpredictable':
      dScores.Public.score += 4;
      dScores.Public.reasons.push('Highly unpredictable spikes are best absorbed by Public Cloud elasticity.');
      dScores.Hybrid.score += 3;
      dScores.Hybrid.reasons.push('Hybrid setups handle sudden bursts without overbuilding private hardware.');
      break;
  }

  // Priority adjustments for deployment
  if (answers.primaryPriority === 'data-control') {
    dScores.Private.score += 3;
    dScores.Private.reasons.push('Prioritizing strict data control favors dedicated Private infrastructure.');
    dScores.Hybrid.score += 2;
  } else if (answers.primaryPriority === 'lowest-cost') {
    dScores.Public.score += 3;
    dScores.Public.reasons.push('Economies of scale in Public Cloud typically lower upfront barriers.');
    dScores.Community.score += 1;
  }

  if (answers.buildingType === 'strict-data-control') {
    dScores.Private.score += 3;
    dScores.Hybrid.score += 2;
    dScores.Community.score += 1;
  }

  const totalDeployScore =
    dScores.Public.score + dScores.Private.score + dScores.Hybrid.score + dScores.Community.score || 1;
  const deployOrder: DeploymentModel[] = ['Public', 'Private', 'Hybrid', 'Community'];
  const deploymentScores: DeploymentScoreBreakdown[] = deployOrder
    .map((model) => ({
      model,
      score: dScores[model].score,
      percentage: Math.round((dScores[model].score / totalDeployScore) * 100),
      reasons: dScores[model].reasons,
    }))
    .sort((a, b) => b.score - a.score);

  const recommendedDeploymentModel = deploymentScores[0].model;
  const dTop = deploymentScores[0].score;
  const dSecond = deploymentScores[1].score;
  const deploymentConfidence = Math.min(
    96,
    Math.max(42, Math.round(deploymentScores[0].percentage + (dTop - dSecond) * 3))
  );

  const serviceDetails = SERVICE_MODEL_DETAILS[recommendedServiceModel];
  const deploymentDetails = DEPLOYMENT_MODEL_DETAILS[recommendedDeploymentModel];

  const alternatives = serviceScores.slice(1).map((item) => ({
    model: item.model,
    score: item.score,
    reasonLessSuitable: SERVICE_MODEL_DETAILS[item.model].whyAlternativeLessSuitable,
  }));

  const serviceSummary =
    serviceScores[0].reasons.length > 0
      ? serviceScores[0].reasons.slice(0, 3).join(' ')
      : `${recommendedServiceModel} achieved the highest score across your requirements.`;

  const deploymentSummary =
    deploymentScores[0].reasons.length > 0
      ? deploymentScores[0].reasons.slice(0, 3).join(' ')
      : `${recommendedDeploymentModel} Cloud best matches your organization, data sensitivity, and workload profile.`;

  return {
    recommendedServiceModel,
    serviceConfidence,
    serviceScores,
    serviceSummary,
    serviceDetails,
    alternatives,
    recommendedDeploymentModel,
    deploymentConfidence,
    deploymentScores,
    deploymentSummary,
    deploymentDetails,
    answers,
  };
}
