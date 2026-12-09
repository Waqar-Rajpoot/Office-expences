import type { ReactNode } from 'react';

interface FormFieldProps {
  label: string;
  htmlFor: string;
  /** Validation message; shown under the field. */
  error?: string;
  /** Optional helper text shown when there is no error. */
  hint?: string;
  children: ReactNode;
}

/** Label, input slot, and message line shared by every form field. */
export function FormField({ label, htmlFor, error, hint, children }: FormFieldProps) {
  return (
    <div className="field">
      <label htmlFor={htmlFor}>{label}</label>
      {children}
      {error ? (
        <p className="fieldError" role="alert">{error}</p>
      ) : hint ? (
        <p className="fieldHint">{hint}</p>
      ) : null}
    </div>
  );
}
