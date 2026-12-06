import { PLANS } from './site';

/**
 * Landing 2 — tier colors taken from the Express Home Fiber price posters,
 * darkened where needed so white text passes WCAG AA on the color.
 */
export const TIER_COLORS: Record<string, { bg: string; on: string }> = {
  'starter-10': { bg: '#15803D', on: '#FFFFFF' },
  'basic-35': { bg: '#1D4ED8', on: '#FFFFFF' },
  'standard-50': { bg: '#C2410C', on: '#FFFFFF' },
  'premium-75': { bg: '#B91C1C', on: '#FFFFFF' },
  'advanced-100': { bg: '#6D28D9', on: '#FFFFFF' },
  'pro-150': { bg: '#0369A1', on: '#FFFFFF' },
  'ultra-200': { bg: '#BE185D', on: '#FFFFFF' },
  'max-300': { bg: '#EAB308', on: '#0A1A4A' },
};

export const L2_PLANS = PLANS.map((p) => ({ ...p, ...TIER_COLORS[p.id] }));

export const DEFAULT_INDEX = Math.max(
  0,
  L2_PLANS.findIndex((p) => p.popular),
);

/** Plan each use case points to when a visitor taps "Show me that plan". */
export const USE_PICKS: Record<string, string> = {
  wfh: 'advanced-100',
  gaming: 'ultra-200',
  students: 'standard-50',
  business: 'pro-150',
};

export const peso = (n: number) => '₱' + n.toLocaleString('en-PH');

export const planIndex = (id: string) => L2_PLANS.findIndex((p) => p.id === id);

/** Rough daily cost on a 30-day month, rounded to the peso. */
export const daily = (monthly: number) => '₱' + Math.round(monthly / 30);
