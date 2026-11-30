import type { LogicalHint } from '../engine';
import { columnOf, rowOf, SIZE } from '../engine/board';
import type { Language } from './types';

const techniqueLabels = {
  'naked-single': 'Naked single', 'hidden-single': 'Hidden single',
  'locked-candidates': 'Locked candidates', 'naked-pair': 'Naked pair',
  'hidden-pair': 'Hidden pair', 'x-wing': 'X-Wing',
};

// Translate presentation only; the engine's deduction stays independent of UI state.
export function localizeHint(hint: LogicalHint, language: Language): { technique: string; explanation: string } {
  if (language !== 'en') return { technique: hint.technique, explanation: hint.explanation };
  const [digit, otherDigit] = hint.digits;
  const index = hint.unit;
  const unit = index === undefined ? '' : index < SIZE ? `row ${index + 1}`
    : index < SIZE * 2 ? `column ${index - SIZE + 1}` : `box ${index - SIZE * 2 + 1}`;
  let explanation: string;
  switch (hint.kind) {
    case 'naked-single':
      explanation = `The cell in row ${rowOf(hint.pattern[0]) + 1}, column ${columnOf(hint.pattern[0]) + 1} can only contain ${digit}.`;
      break;
    case 'hidden-single':
      explanation = `In ${unit}, ${digit} can go in only one cell.`;
      break;
    case 'locked-candidates':
      explanation = `In ${unit}, all possible positions for ${digit} lie at the intersection with another group. Remove ${digit} from the other cells in that group.`;
      break;
    case 'naked-pair':
      explanation = `Two cells in ${unit} can only contain ${digit} and ${otherDigit}. Remove these numbers from the other cells in that group.`;
      break;
    case 'hidden-pair':
      explanation = `In ${unit}, ${digit} and ${otherDigit} can only go in the two highlighted cells. Remove all other candidates from those cells.`;
      break;
    case 'x-wing':
      explanation = `In two parallel lines, ${digit} has only two possible positions in each, forming a rectangle. Remove ${digit} from the other cells in the two crossing lines.`;
      break;
  }
  return { technique: techniqueLabels[hint.kind], explanation };
}
