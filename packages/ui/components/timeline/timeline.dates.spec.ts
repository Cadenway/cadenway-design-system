import {
  dayMonth,
  isWeekend,
  monthShort,
  moveText,
  periodText,
  rangeText,
  weekdayShort,
  workingDaysBetween,
} from './timeline.dates';

describe('timeline date helpers', () => {
  it('counts weekdays across weekends, whole weeks and daylight-saving changes', () => {
    expect(isWeekend(new Date(2026, 2, 28))).toBe(true);
    expect(isWeekend(new Date(2026, 2, 30))).toBe(false);
    expect(workingDaysBetween(new Date(2026, 2, 27), new Date(2026, 3, 7))).toBe(7);
    expect(workingDaysBetween(new Date(2026, 2, 30), new Date(2026, 2, 30))).toBe(0);
    expect(workingDaysBetween(new Date(2026, 2, 31), new Date(2026, 2, 30))).toBe(0);
  });

  it('formats single days and ranges within or across months', () => {
    const first: Date = new Date(2026, 10, 12);
    const sameMonth: Date = new Date(2026, 10, 14);
    const nextMonth: Date = new Date(2026, 11, 1);
    expect(weekdayShort(first, 'en-GB')).toBe('Th');
    expect(periodText(first, first, 'en-GB')).toBe('12 Nov');
    expect(periodText(first, sameMonth, 'en-GB')).toBe('12 – 14 Nov');
    expect(periodText(first, nextMonth, 'en-GB')).toBe('12 Nov – 1 Dec');
    expect(rangeText(first, first, 'en-GB')).toBe('on 12 Nov');
    expect(rangeText(first, sameMonth, 'en-GB')).toBe('12 to 14 Nov');
    expect(rangeText(first, nextMonth, 'en-GB')).toBe('12 Nov to 1 Dec');
    expect(moveText(first, sameMonth, 'en-GB')).toBe('12 → 14 Nov · 3 d');
  });

  it('writes the dates of another locale, keeping both months when it writes the month first', () => {
    const first: Date = new Date(2026, 10, 12);
    const sameMonth: Date = new Date(2026, 10, 14);
    expect(weekdayShort(first, 'en-US')).toBe('Th');
    expect(monthShort(first, 'en-US')).toBe('Nov');
    expect(dayMonth(first, 'en-US')).toBe('Nov 12');
    expect(periodText(first, sameMonth, 'en-US')).toBe('Nov 12 – Nov 14');
    expect(rangeText(first, sameMonth, 'en-US')).toBe('Nov 12 to Nov 14');
    expect(moveText(first, sameMonth, 'en-US')).toBe('Nov 12 → Nov 14 · 3 d');
  });
});
