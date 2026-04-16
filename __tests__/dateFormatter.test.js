import { formatEventDate, getRelativeDate } from '../src/utils/dateFormatter';

describe('dateFormatter', () => {
  it('formatEventDate returns a non-empty string', () => {
    const result = formatEventDate('2025-11-15T19:00:00Z');
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(5);
    expect(result).toContain('•');
  });

  it('getRelativeDate returns "Today" for today', () => {
    const today = new Date().toISOString();
    expect(getRelativeDate(today)).toBe('Today');
  });

  it('getRelativeDate returns "Tomorrow" for tomorrow', () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    expect(getRelativeDate(tomorrow.toISOString())).toBe('Tomorrow');
  });

  it('getRelativeDate returns short date for other dates', () => {
    const future = '2025-11-15T19:00:00Z';
    const result = getRelativeDate(future);
    expect(result).not.toBe('Today');
    expect(result).not.toBe('Tomorrow');
    expect(typeof result).toBe('string');
  });
});
