/** Remove leading/trailing whitespace and collapse inner spaces */
export function sanitizeString(value: string): string {
  return value.trim().replace(/\s+/g, ' ');
}

/** Return initials from a full name, e.g. "Nguyen Van A" → "NVA" */
export function getInitials(name: string, maxLetters = 2): string {
  return name
    .split(' ')
    .map((word) => word[0]?.toUpperCase() ?? '')
    .slice(0, maxLetters)
    .join('');
}
