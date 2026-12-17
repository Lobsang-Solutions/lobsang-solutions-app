import { useState, type InputHTMLAttributes, type Ref } from 'react';
import {
  formatAmountInput,
  formatCurrency,
  formatGroupedNumber,
  formatPhoneInput,
  parseAmount,
} from './format';

type BaseProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'value' | 'onChange' | 'type' | 'inputMode'
>;

/**
 * Phone field: US +1 (xxx) xxx-xxxx masking by default, international
 * numbers typed with a leading + keep their own grouping. Always the
 * telephone keypad on mobile.
 */
export function PhoneInput({
  ref,
  value,
  onValueChange,
  placeholder = '+1 (512) 555-0100',
  autoComplete = 'tel',
  ...rest
}: BaseProps & {
  ref?: Ref<HTMLInputElement>;
  value: string;
  onValueChange: (value: string) => void;
}) {
  const display = formatPhoneInput(value);
  return (
    <input
      {...rest}
      ref={ref}
      type="tel"
      inputMode="tel"
      autoComplete={autoComplete}
      placeholder={placeholder}
      value={display}
      onChange={(e) => onValueChange(formatPhoneInput(e.target.value, display))}
    />
  );
}

interface AmountProps extends BaseProps {
  ref?: Ref<HTMLInputElement>;
  /** Numeric value, or formatted/plain amount text (ads spend, years). */
  value: number | string;
  /** Parsed number (null when empty) plus the displayed text. */
  onValueChange: (value: number | null, text: string) => void;
  /** Keep an empty field empty instead of showing $0.00 / 0. */
  allowEmpty?: boolean;
  integer?: boolean;
}

function AmountInput({
  ref,
  value,
  onValueChange,
  allowEmpty = false,
  integer = false,
  currency,
  onBlur,
  onFocus,
  ...rest
}: AmountProps & { currency: boolean }) {
  const [draft, setDraft] = useState<string | null>(null);
  const external = parseAmount(value);
  const canonical =
    external === null || (allowEmpty && value === '')
      ? ''
      : currency
        ? formatCurrency(external)
        : formatGroupedNumber(external, { integer });
  // If the parent clamps or replaces the value while editing (missed
  // calls capped at calls/day, slider, prefill), follow the parent.
  // Incomplete drafts ("", "$", "1,234.") are left alone so clearing
  // and typing decimals still work.
  const draftIncomplete =
    draft === '' || draft === '$' || draft === '-$' || draft?.endsWith('.');
  const display =
    draft !== null && (draftIncomplete || parseAmount(draft) === external)
      ? draft
      : canonical;

  return (
    <input
      {...rest}
      ref={ref}
      type="text"
      inputMode={integer ? 'numeric' : 'decimal'}
      autoComplete="off"
      value={display}
      onFocus={(e) => {
        setDraft(display);
        onFocus?.(e);
      }}
      onChange={(e) => {
        const text = formatAmountInput(e.target.value, { currency, integer });
        setDraft(text);
        onValueChange(parseAmount(text), text);
      }}
      onBlur={(e) => {
        const parsed = parseAmount(display);
        const text =
          parsed === null
            ? allowEmpty
              ? ''
              : currency
                ? formatCurrency(0)
                : '0'
            : currency
              ? formatCurrency(parsed)
              : formatGroupedNumber(parsed, { integer });
        setDraft(null);
        onValueChange(parsed, text);
        onBlur?.(e);
      }}
    />
  );
}

/** Currency amount: $1,234.50, decimal keypad, parses back exactly. */
export function CurrencyInput(props: AmountProps) {
  return <AmountInput {...props} currency />;
}

/** Plain amount/count: 5,000 or 2.5, numeric/decimal keypad. */
export function NumberInput(props: AmountProps) {
  return <AmountInput {...props} currency={false} />;
}
