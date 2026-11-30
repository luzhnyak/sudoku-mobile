import { localizeHint } from '../../src/localization/hints';
import type { LogicalHint } from '../../src/engine';

const hint: LogicalHint = {
  kind: 'naked-single', digits: [4], pattern: [10], eliminations: [],
  placement: { cell: 10, digit: 4 }, cells: [10], technique: 'Єдиний кандидат',
  explanation: 'Українське пояснення',
};

test('formats hint coordinates and digits in the selected language without changing the deduction', () => {
  expect(localizeHint(hint, 'en')).toEqual({
    technique: 'Naked single',
    explanation: 'The cell in row 2, column 2 can only contain 4.',
  });
  expect(localizeHint(hint, 'uk')).toEqual({ technique: hint.technique, explanation: hint.explanation });
  expect(hint.placement).toEqual({ cell: 10, digit: 4 });
});
