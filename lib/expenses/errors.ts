/** Thrown when submitted data fails validation. `issues` holds user-readable messages. */
export class EntryValidationError extends Error {
  readonly issues: string[];

  constructor(issues: string[]) {
    super(issues.join('; '));
    this.name = 'EntryValidationError';
    this.issues = issues;
  }
}
