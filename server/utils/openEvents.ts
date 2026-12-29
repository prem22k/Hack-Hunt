// Firestore returns Timestamps, scrapers return Dates, older documents hold ISO strings.
const toDate = (value: unknown): Date | undefined => {
  const date = (value as { toDate?: () => Date } | null)?.toDate?.() ?? new Date((value ?? NaN) as string);
  return isNaN(date.getTime()) ? undefined : date;
};

const DAY_MS = 24 * 60 * 60 * 1000;

// Some sources give the end as midnight at the start of the last day, so keep events for one day after it.
export const isOpen = (event: { startDate?: unknown; endDate?: unknown }, now = new Date()): boolean => {
  const end = toDate(event.endDate) ?? toDate(event.startDate);
  return !end || end.getTime() + DAY_MS > now.getTime();
};
