import type { WorkloadProfile } from '../types';

/**
 * Deterministic 24-hour relative demand profiles (00:00 to 23:00).
 * Each unit represents demand relative to a single instance's nominal capacity of 100 units at 100% CPU.
 * For example, demand = 140 on 2 active instances => 70% estimated CPU utilization.
 */
export const WORKLOAD_PROFILES: WorkloadProfile[] = [
  {
    id: 'normal-day',
    name: 'Normal Day',
    description: 'Typical predictable web traffic with quiet nights and steady daytime usage.',
    hourlyDemand: [
      45, 38, 35, 32, 35, 48, 72, 105,
      140, 165, 175, 180, 168, 172, 178, 170,
      160, 145, 130, 118, 98, 82, 65, 52,
    ],
  },
  {
    id: 'morning-spike',
    name: 'Morning Traffic Spike',
    description: 'Heavy login and batch activity between 07:00 and 11:00, tapering off by afternoon.',
    hourlyDemand: [
      40, 35, 35, 38, 45, 70, 130, 240,
      320, 310, 270, 210, 160, 140, 125, 115,
      105, 95, 85, 75, 68, 60, 50, 42,
    ],
  },
  {
    id: 'evening-peak',
    name: 'Evening Peak',
    description: 'Streaming/e-commerce style pattern ramping up sharply after 17:00.',
    hourlyDemand: [
      60, 48, 40, 35, 32, 35, 45, 60,
      78, 90, 95, 105, 115, 110, 118, 135,
      175, 245, 330, 360, 340, 280, 180, 105,
    ],
  },
  {
    id: 'sudden-surge',
    name: 'Sudden Traffic Surge',
    description: 'Calm baseline interrupted by a sudden viral event or exam-result announcement.',
    hourlyDemand: [
      50, 48, 45, 42, 42, 48, 55, 65,
      75, 85, 90, 420, 480, 390, 240, 120,
      90, 82, 78, 72, 66, 60, 55, 52,
    ],
  },
  {
    id: 'custom',
    name: 'Custom Workload',
    description: 'Edit demand values for every hour (00:00–23:00) to test your own scenario.',
    hourlyDemand: [
      50, 50, 45, 45, 50, 70, 100, 140,
      180, 200, 200, 190, 175, 185, 210, 220,
      200, 180, 160, 140, 110, 90, 70, 55,
    ],
  },
];

export const DEFAULT_CUSTOM_DEMAND = [...WORKLOAD_PROFILES[4].hourlyDemand];
