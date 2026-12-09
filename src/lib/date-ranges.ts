export interface DashboardDateRanges {
  now: Date;
  todayStart: Date;
  yesterdayStart: Date;
  thisWeekStart: Date;
  lastWeekStart: Date;
  lastWeekEnd: Date;
  sevenDaysAgoStart: Date;
}

/**
 * Computes consistent local-timezone boundaries for revenue queries.
 * Weeks start on Monday at 00:00:00.000.
 */
export function getDashboardDateRanges(referenceDate: Date = new Date()): DashboardDateRanges {
  const now = new Date(referenceDate);

  const todayStart = new Date(now);
  todayStart.setHours(0, 0, 0, 0);

  const yesterdayStart = new Date(todayStart);
  yesterdayStart.setDate(yesterdayStart.getDate() - 1);

  // JS getDay(): 0 = Sunday, 1 = Monday ... 6 = Saturday
  const dayOfWeek = todayStart.getDay();
  const daysSinceMonday = (dayOfWeek + 6) % 7;

  const thisWeekStart = new Date(todayStart);
  thisWeekStart.setDate(thisWeekStart.getDate() - daysSinceMonday);

  const lastWeekStart = new Date(thisWeekStart);
  lastWeekStart.setDate(lastWeekStart.getDate() - 7);

  const lastWeekEnd = new Date(thisWeekStart);

  const sevenDaysAgoStart = new Date(todayStart);
  sevenDaysAgoStart.setDate(sevenDaysAgoStart.getDate() - 6);

  return {
    now,
    todayStart,
    yesterdayStart,
    thisWeekStart,
    lastWeekStart,
    lastWeekEnd,
    sevenDaysAgoStart,
  };
}
