export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

export const pad2 = (n: number): string => String(n).padStart(2, "0");