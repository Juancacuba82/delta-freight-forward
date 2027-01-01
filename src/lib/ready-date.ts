export const READY_LEAD_DAYS = 14;

export function minReadyDate(from = new Date()) {
  const d = new Date(from);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + READY_LEAD_DAYS);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function isReadyDateValid(value: string, from = new Date()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  return value >= minReadyDate(from);
}
