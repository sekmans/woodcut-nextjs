/**
 * Format number as Turkish Lira currency
 */
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

/**
 * Format number with thousand separators
 */
export function formatNumber(value: number, decimals: number = 2): string {
  return new Intl.NumberFormat('tr-TR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

/**
 * Format cubic meters
 */
export function formatM3(value: number): string {
  return `${formatNumber(value, 2)} m³`;
}

/**
 * Format square meters
 */
export function formatM2(value: number): string {
  return `${formatNumber(value, 2)} m²`;
}

/**
 * Format meters
 */
export function formatMeter(value: number): string {
  return `${formatNumber(value, 1)} m`;
}

/**
 * Format centimeters
 */
export function formatCm(value: number): string {
  return `${formatNumber(value, 0)} cm`;
}

/**
 * Format percentage
 */
export function formatPercent(value: number): string {
  return `%${formatNumber(value * 100, 0)}`;
}

/**
 * Format date in Turkish locale
 */
export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('tr-TR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
}

/**
 * Utility for conditional class names
 */
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}
