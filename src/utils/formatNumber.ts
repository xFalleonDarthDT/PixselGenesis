const COMPACT_SUFFIXES = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'] as const;

/**
 * Formats numbers into concise letter+number strings (e.g. 999, 1.5K, 45K, 250K, 1.2M)
 * so numbers never stretch endlessly as values grow.
 */
export function formatCompactNumber(value: number): string {
  if (!Number.isFinite(value)) return '0';
  const sign = value < 0 ? '-' : '';
  const abs = Math.floor(Math.abs(value));
  if (abs < 1000) return `${sign}${abs}`;

  let tier = Math.floor(Math.log10(abs) / 3);
  if (tier >= COMPACT_SUFFIXES.length) {
    const exp = Math.floor(Math.log10(abs));
    const mantissa = abs / Math.pow(10, exp);
    return `${sign}${mantissa.toFixed(1).replace(/\.0$/, '')}e${exp}`;
  }

  let scaled = abs / Math.pow(1000, tier);
  // Prevent 999.95 rounding up to 1000K instead of 1M
  if (scaled >= 999.95) {
    tier += 1;
    if (tier >= COMPACT_SUFFIXES.length) {
      const exp = Math.floor(Math.log10(abs));
      const mantissa = abs / Math.pow(10, exp);
      return `${sign}${mantissa.toFixed(1).replace(/\.0$/, '')}e${exp}`;
    }
    scaled = abs / Math.pow(1000, tier);
  }

  const suffix = COMPACT_SUFFIXES[tier];
  let numStr: string;
  if (scaled >= 100) {
    numStr = String(Math.floor(scaled));
  } else if (scaled >= 10) {
    numStr = scaled.toFixed(1).replace(/\.0$/, '');
  } else {
    numStr = scaled.toFixed(2).replace(/\.?0+$/, '');
  }

  return `${sign}${numStr}${suffix}`;
}
