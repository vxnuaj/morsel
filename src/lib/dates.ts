const DAY = 86_400_000;

/** YYYY-MM-DD in the phone's local time zone. */
export function localISO(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function fromISO(s: string): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
}

export function daysAgo(n: number): string {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  return localISO(new Date(d.getTime() - n * DAY));
}

export function daysBetween(a: string, b: string): number {
  return Math.round((fromISO(b).getTime() - fromISO(a).getTime()) / DAY);
}

export function isValidISO(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = fromISO(s);
  return localISO(d) === s;
}

export function shortDate(s: string): string {
  return fromISO(s).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function relDay(s: string): string {
  const n = daysBetween(s, localISO());
  if (n === 0) return 'Today';
  if (n === 1) return 'Yesterday';
  return shortDate(s);
}

/** "7 mo" or "1 yr 2 mo" */
export function ageLabel(dob: string): string {
  const b = fromISO(dob);
  const now = new Date();
  let months = (now.getFullYear() - b.getFullYear()) * 12 + now.getMonth() - b.getMonth();
  if (now.getDate() < b.getDate()) months -= 1;
  if (months < 0) return '';
  if (months < 12) return `${months} mo`;
  const y = Math.floor(months / 12);
  const m = months % 12;
  return m ? `${y} yr ${m} mo` : `${y} yr`;
}
