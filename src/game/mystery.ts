import { pour, topRunLength } from './rules';
import { GameSession } from './session';
import { Tube } from './types';

const covered = (tube: Tube): number => tube.length - topRunLength(tube);

/**
 * For a mystery level: how many segments at the bottom of each tube are still
 * hidden. A colour shows once it has been on top, so this replays the moves.
 */
export const hiddenCounts = (session: GameSession): number[] => {
  let board = session.initial;
  const hidden = board.tubes.map(covered);
  for (const { from, to } of session.history) {
    const result = pour(board, from, to);
    if (!result) {
      break;
    }
    board = result.board;
    hidden[from] = Math.min(hidden[from], covered(board.tubes[from]));
  }
  return hidden;
};
