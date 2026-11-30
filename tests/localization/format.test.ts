import { formatDate, formatDays } from '../../src/utils/format';

test.each([[0, '0 days'], [1, '1 day'], [2, '2 days'], [21, '21 days']])(
  'formats an English streak of %i days', (days, expected) => {
    expect(formatDays(days, 'en')).toBe(expected);
  },
);

test('formats a daily puzzle date in English', () => {
  expect(formatDate('2026-11-26', 'en')).toBe('November 26, 2026');
});

test.each([
  [0, '0 днів'], [1, '1 день'], [2, '2 дні'], [5, '5 днів'], [11, '11 днів'],
  [12, '12 днів'], [14, '14 днів'], [21, '21 день'], [22, '22 дні'], [111, '111 днів'],
])('formats a Ukrainian streak of %i days', (days, expected) => {
  expect(formatDays(days)).toBe(expected);
});
