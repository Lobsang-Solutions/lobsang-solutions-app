/**
 * Shared form formatting for calculator, pilot signup, and website forms.
 *
 * Phone: US is the default country code, shown as +1 (xxx) xxx-xxxx while
 * typing. A leading + (or 00) switches to international and the entered
 * grouping is preserved instead of being forced into the US mask.
 * Amounts: currency shows $, thousands commas, and decimals; parsing
 * accepts the formatted text back ($1,234.50 -> 1234.5) so stored and
 * submitted numbers never change meaning.
 */

function splitExtension(raw: string): { main: string; extension: string } {
  const match = raw.match(/^(.*?)(?:\bext\.?|\bx|#)\s*(\d*)$/i);
  if (!match) return { main: raw, extension: '' };
  const mainDigits = match[1].replace(/\D/g, '');
  // Only treat x/ext/# as an extension marker once a real number exists,
  // so early typing is never swallowed.
  if (mainDigits.length < 7) return { main: raw, extension: '' };
  return {
    main: match[1],
    extension: match[2] ? ` ext. ${match[2]}` : ' ext. ',
  };
}

function formatUsNational(national: string): string {
  if (!national) return '+1 (';
  if (national.length <= 3) return `+1 (${national}`;
  if (national.length <= 6) return `+1 (${national.slice(0, 3)}) ${national.slice(3)}`;
  return `+1 (${national.slice(0, 3)}) ${national.slice(3, 6)}-${national.slice(6, 10)}`;
}

/**
 * Mask a phone value as it is typed or pasted. `previous` is the value
 * shown before this edit, used so deleting the last US digit clears the
 * field instead of leaving a stuck "+1 (" prefix.
 */
export function formatPhoneInput(rawInput: unknown, previous = ''): string {
  const raw = String(rawInput ?? '');
  const { main, extension } = splitExtension(raw);
  const trimmed = main.trimStart();
  const digits = main.replace(/\D/g, '');
  if (!digits) return trimmed.startsWith('+') ? '+' : '';

  const explicitPlus = trimmed.startsWith('+');
  const zeroZero = trimmed.startsWith('00') && digits.length > 2;
  if (explicitPlus || zeroZero) {
    const intlDigits = zeroZero ? digits.slice(2) : digits;
    if (intlDigits.startsWith('1')) {
      const national = intlDigits.slice(1);
      if (!national) {
        // Deleting back through "+1 (" clears; typing "+" then "1" shows it.
        return raw.length < previous.length ? '' : '+1 (';
      }
      const extra = national.length > 10 ? ` ${national.slice(10)}` : '';
      return formatUsNational(national.slice(0, 10)) + extra + extension;
    }
    // International: keep the caller's own grouping, only drop letters
    // and collapse repeated spaces. Digits are never truncated.
    const grouped = zeroZero
      ? `+${intlDigits}`
      : `+${trimmed.slice(1).replace(/[^\d\s-]/g, '').replace(/\s+/g, ' ')}`;
    return grouped.trimEnd() + extension;
  }

  // Default US (+1): a leading 1 is the country code, not an area code.
  const national = digits.length > 1 && digits.startsWith('1') ? digits.slice(1) : digits;
  if (!national || (digits === '1' && raw.length < previous.length)) return '';
  if (digits === '1') return '+1 (';
  const extra = national.length > 10 ? ` ${national.slice(10)}` : '';
  return formatUsNational(national.slice(0, 10)) + extra + extension;
}

/** E.164 main number (+1xxxxxxxxxx or +<country><number>), or null. */
export function normalizePhoneNumber(rawInput: unknown): string | null {
  const { main } = splitExtension(String(rawInput ?? ''));
  const trimmed = main.trim();
  const digits = main.replace(/\D/g, '');
  if (trimmed.startsWith('+') || trimmed.startsWith('00')) {
    const intl = trimmed.startsWith('00') ? digits.slice(2) : digits;
    if (intl.startsWith('1')) return intl.length === 11 ? `+${intl}` : null;
    return intl.length >= 7 && intl.length <= 15 && !intl.startsWith('0')
      ? `+${intl}`
      : null;
  }
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith('1')) return `+${digits}`;
  return null;
}

/**
 * Parse an amount back from formatted or plain text. Accepts
 * $1,234.50, 1,234.5, 1234., .5, -$5, and accounting ($5).
 * Returns null for empty or non-numeric text.
 */
export function parseAmount(rawInput: unknown): number | null {
  if (typeof rawInput === 'number') return Number.isFinite(rawInput) ? rawInput : null;
  let raw = String(rawInput ?? '').trim();
  if (!raw) return null;
  let negative = false;
  if (/^\(.*\)$/.test(raw)) {
    negative = true;
    raw = raw.slice(1, -1).trim();
  }
  raw = raw.replace(/[$,\s]/g, '');
  if (raw.startsWith('-')) negative = !negative;
  raw = raw.replace(/^-/, '');
  if (!/^(\d+(\.\d*)?|\.\d+)$/.test(raw)) return null;
  const value = Number(raw);
  return Number.isFinite(value) ? (negative ? -value : value) : null;
}

const currencyFormat = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Canonical readable currency: $1,234.50. Empty stays empty. */
export function formatCurrency(value: number | string | null | undefined): string {
  const parsed = parseAmount(value ?? '');
  return parsed === null ? '' : currencyFormat.format(parsed);
}

function groupInteger(intPart: string): string {
  const clean = intPart.replace(/^0+(?=\d)/, '');
  return clean.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/**
 * Mask an amount while typing, preserving a trailing decimal point or a
 * single decimal digit so $1,234.5 can still become $1,234.50.
 */
export function formatAmountInput(
  rawInput: unknown,
  options: { currency?: boolean; integer?: boolean; maxDecimals?: number } = {},
): string {
  const raw = String(rawInput ?? '').trim();
  if (!raw) return '';
  const negative = raw.startsWith('-') || raw.startsWith('(-');
  const digitsAndDot = raw.replace(/[^\d.]/g, '');
  if (!digitsAndDot) return options.currency ? (negative ? '-$' : '$') : negative ? '-' : '';
  const [intRaw = '', ...rest] = digitsAndDot.split('.');
  const hasDot = digitsAndDot.includes('.') && !options.integer;
  const maxDecimals = options.maxDecimals ?? (options.currency ? 2 : 4);
  const decimals = hasDot ? rest.join('').slice(0, maxDecimals) : '';
  const intPart = groupInteger(intRaw || '0');
  const body = hasDot ? `${intPart}.${decimals}` : intPart;
  const prefix = options.currency ? '$' : '';
  return `${negative ? '-' : ''}${prefix}${body}`;
}

export function formatCurrencyInput(rawInput: unknown): string {
  return formatAmountInput(rawInput, { currency: true });
}

export function formatNumberInput(
  rawInput: unknown,
  options: { integer?: boolean; maxDecimals?: number } = {},
): string {
  return formatAmountInput(rawInput, options);
}

/** Canonical grouped number: 5,000 / 2.5 / 120. Empty stays empty. */
export function formatGroupedNumber(
  value: number | string | null | undefined,
  options: { integer?: boolean } = {},
): string {
  const parsed = parseAmount(value ?? '');
  if (parsed === null) return '';
  const shown = options.integer ? Math.trunc(parsed) : parsed;
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: options.integer ? 0 : 4,
  }).format(shown);
}
