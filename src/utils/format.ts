import type { Product } from '../types';

export function formatNprPrice(value: string | number | null | undefined): string | null {
  if (value === null || value === undefined || value === '') return null;
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return null;
  return `NPR ${num.toLocaleString('en-NP', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

export function getProductStartingPrice(product: Product): string {
  const variantPrices = (product.variants || [])
    .map((v) => (v.price ? Number(v.price) : NaN))
    .filter((n) => Number.isFinite(n) && n > 0);

  if (variantPrices.length > 0) {
    const min = Math.min(...variantPrices);
    const max = Math.max(...variantPrices);
    if (min === max) {
      return formatNprPrice(min) || 'Price upon confirmation';
    }
    return `From ${formatNprPrice(min)}`;
  }

  const base = formatNprPrice(product.basePrice);
  if (base) return base;
  return 'Price upon confirmation';
}

export const CUSTOM_POUND_OPTIONS = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5] as const;

export function isFruitCakeProduct(product?: Pick<Product, 'slug' | 'name'> | null): boolean {
  if (!product) return false;
  return /fruit/i.test(product.slug) || /fruit/i.test(product.name);
}

export function calculateCustomPoundPrice(pounds: number, perPoundRate = 800): number {
  const clamped = Math.max(0.5, Math.min(5, Math.round(pounds * 2) / 2));
  if (clamped <= 0.5) {
    return perPoundRate === 950 ? 500 : 450;
  }
  return Math.round(clamped * perPoundRate);
}

export function formatPoundLabel(pounds: number): string {
  const clamped = Math.max(0.5, Math.min(5, Math.round(pounds * 2) / 2));
  if (clamped === 0.5) return '0.5 Pound (Mini)';
  return `${Number.isInteger(clamped) ? clamped : clamped.toFixed(1)} Pound`;
}

export function parsePoundSize(sizeLabel: string): number | null {
  const match = String(sizeLabel || '').trim().match(/^([0-9]+(?:\.[0-9]+)?)\s*Pound/i);
  if (!match) return null;
  const val = Number(match[1]);
  if (!Number.isFinite(val) || val < 0.5 || val > 5) return null;
  return Math.round(val * 2) / 2;
}

export const ALLOWED_DELIVERY_DISTRICTS = ['Kathmandu', 'Bhaktapur', 'Lalitpur'] as const;

const OUTSIDE_VALLEY_KEYWORDS = [
  'pokhara',
  'chitwan',
  'bharatpur',
  'biratnagar',
  'butwal',
  'dharan',
  'birgunj',
  'hetauda',
  'janakpur',
  'nepalgunj',
  'dhangadhi',
  'itahari',
  'damak',
  'jhapa',
  'morang',
  'sunsari',
  'rupandehi',
  'kaski',
  'kavre',
  'banepa',
  'dhulikhel',
  'panauti',
  'nuwakot',
  'trishuli',
  'gorkha',
  'dang',
  'surkhet',
  'kailali',
  'kanchanpur',
  'palpa',
  'tanahun',
  'lamjung',
  'baglung',
  'ilam',
  'outside valley',
  'outside kathmandu',
];

export function isOutsideKathmanduValley(
  district: string,
  address: string
): boolean {
  if (district === 'Outside Valley') return true;
  const normalized = String(address || '').toLowerCase();
  if (!normalized.trim()) return false;
  return OUTSIDE_VALLEY_KEYWORDS.some((kw) => normalized.includes(kw));
}

export function formatAvailabilityLabel(availability: string): string {
  switch (availability) {
    case 'available':
      return 'Available';
    case 'unavailable':
      return 'Currently Unavailable';
    case 'inquiry':
    default:
      return 'Made to Order';
  }
}

export function normalizeNepalWhatsAppNumber(raw: string | null | undefined): string {
  const digits = String(raw || '').replace(/[^0-9]/g, '');
  if (!digits) return '9779767671700';
  if (digits.length === 10 && (digits.startsWith('97') || digits.startsWith('98'))) {
    return `977${digits}`;
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return `977${digits.slice(1)}`;
  }
  return digits;
}

export function formatDisplayWhatsApp(raw: string | null | undefined): string {
  const digits = normalizeNepalWhatsAppNumber(raw);
  if (digits.startsWith('977') && digits.length === 13) {
    return `+977 ${digits.slice(3)}`;
  }
  return `+${digits}`;
}

export function buildWhatsAppOrderUrl(
  phoneOrWhatsApp: string | null | undefined,
  message: string
): string {
  const digits = normalizeNepalWhatsAppNumber(phoneOrWhatsApp);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
