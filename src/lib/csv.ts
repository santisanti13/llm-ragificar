// Quotes a value for a CSV cell and stops spreadsheets from running it as a formula.
export function csvCell(value: string | null | undefined): string {
  const text = value ?? "";
  const safe = /^\s*[=+\-@]|^[\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
}
