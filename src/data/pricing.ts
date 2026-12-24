import type { ComputeResourceId, StorageTypeId } from '../types';

/**
 * Fictional ABES Cloud Pricing Rate Card (INR ₹)
 * IMPORTANT: All prices below are invented purely for educational demonstration.
 * They do NOT represent actual AWS, Azure, Google Cloud, or any real provider pricing.
 */
export const ABES_CLOUD_PRICING = {
  currency: '₹',
  providerName: 'ABES Cloud (Fictional Educational Provider)',
  compute: {
    'basic-vm': {
      id: 'basic-vm' as ComputeResourceId,
      name: 'Basic VM',
      specs: '1 vCPU · 2 GB RAM',
      hourlyRate: 3,
      unit: 'instance-hour',
    },
    'standard-vm': {
      id: 'standard-vm' as ComputeResourceId,
      name: 'Standard VM',
      specs: '2 vCPU · 4 GB RAM',
      hourlyRate: 6,
      unit: 'instance-hour',
    },
    'high-perf-vm': {
      id: 'high-perf-vm' as ComputeResourceId,
      name: 'High-Performance VM',
      specs: '4 vCPU · 16 GB RAM',
      hourlyRate: 12,
      unit: 'instance-hour',
    },
  },
  managedRuntime: {
    id: 'managed-runtime',
    name: 'Managed Application Runtime',
    specs: 'PaaS Container / App Instance',
    hourlyRate: 8,
    unit: 'runtime-hour',
  },
  saas: {
    name: 'SaaS User License',
    specs: 'Per active end-user seat',
    monthlyRatePerUser: 250,
    unit: 'user/month',
  },
  storage: {
    standard: {
      id: 'standard' as StorageTypeId,
      name: 'Standard Storage',
      specs: 'General-purpose SSD / Object',
      monthlyRatePerGB: 2,
    },
    premium: {
      id: 'premium' as StorageTypeId,
      name: 'Premium Storage',
      specs: 'High-IOPS NVMe Storage',
      monthlyRatePerGB: 5,
    },
    backup: {
      id: 'backup' as StorageTypeId,
      name: 'Backup Storage',
      specs: 'Archival / Snapshot Tier',
      monthlyRatePerGB: 1,
    },
  },
  networking: {
    dataTransferOutPerGB: 1,
    loadBalancerMonthly: 100,
    staticPublicIpMonthly: 50,
  },
  defaults: {
    privateFixedCostMonthly: 5000,
    communitySharedCostMonthly: 1500,
  },
} as const;

export const COMPUTE_OPTIONS = Object.values(ABES_CLOUD_PRICING.compute);
export const STORAGE_OPTIONS = Object.values(ABES_CLOUD_PRICING.storage);

export function formatINR(amount: number, decimals = 0): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safe);
}
