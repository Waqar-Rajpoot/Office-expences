// import type { ReactNode } from 'react';

// interface FormFieldProps {
//   label: string;
//   htmlFor: string;
//   /** Validation message; shown under the field. */
//   error?: string;
//   /** Optional helper text shown when there is no error. */
//   hint?: string;
//   children: ReactNode;
// }

// /** Label, input slot, and message line shared by every form field. */
// export function FormField({ label, htmlFor, error, hint, children }: FormFieldProps) {
//   return (
//     <div className="field">
//       <label htmlFor={htmlFor}>{label}</label>
//       {children}
//       {error ? (
//         <p className="fieldError" role="alert">{error}</p>
//       ) : hint ? (
//         <p className="fieldHint">{hint}</p>
//       ) : null}
//     </div>
//   );
// }








import type { ReactNode } from 'react';
import { Label } from '@/components/ui/label';

interface FormFieldProps {
  label: string;
  htmlFor: string;
  /** Validation message; shown under the field. */
  error?: string;
  /** Optional helper text shown when there is no error. */
  hint?: string;
  children: ReactNode;
}

/**
 * Accessibility props that link an input to its error message.
 * Spread them on the input: `<Input {...fieldAriaProps('amount', errors.amount?.message)} />`.
 */
export function fieldAriaProps(id: string, error?: string) {
  return { id, 'aria-invalid': Boolean(error), 'aria-describedby': error ? `${id}-error` : undefined };
}

/** Label, input slot, and message line shared by every form field. */
export function FormField({ label, htmlFor, error, hint, children }: FormFieldProps) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {error ? (
        <p id={`${htmlFor}-error`} role="alert" className="text-sm text-destructive">{error}</p>
      ) : hint ? (
        <p className="text-sm text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}