/** 3 stars at or under the solver's move count, 2 stars within 50% more, else 1. */
export const starsFor = (moves: number, parMoves: number): 1 | 2 | 3 => {
  if (moves <= parMoves) {
    return 3;
  }
  return moves <= Math.ceil(parMoves * 1.5) ? 2 : 1;
};
