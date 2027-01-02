import {
  computeBoardLayout,
  computePourPose,
  rowSizes,
} from '../src/screens/game/utils/boardLayout';
import { starsFor } from '../src/game';

describe('board layout', () => {
  it('splits tubes evenly over the rows', () => {
    expect(rowSizes(5, 1)).toEqual([5]);
    expect(rowSizes(9, 2)).toEqual([5, 4]);
    expect(rowSizes(17, 3)).toEqual([6, 6, 5]);
  });

  it('keeps bottles big enough to tap on a full board', () => {
    const layout = computeBoardLayout(17, 328, 500);
    expect(layout.tubeWidth).toBeGreaterThan(34);
    expect(layout.height).toBeLessThanOrEqual(500.01);
  });

  it.each([5, 8, 14, 17])('fits %i tubes inside a 360pt board without overlap', count => {
    const layout = computeBoardLayout(count, 360);
    expect(layout.frames).toHaveLength(count);
    layout.frames.forEach(f => {
      expect(f.x).toBeGreaterThanOrEqual(0);
      expect(f.x + layout.tubeWidth).toBeLessThanOrEqual(360);
    });
    const firstRow = layout.frames.filter(f => f.y === layout.frames[0].y);
    for (let i = 1; i < firstRow.length; i++) {
      expect(firstRow[i].x - firstRow[i - 1].x).toBeGreaterThan(layout.tubeWidth);
    }
  });

  it('clamps tube size vertically when availableHeight is tight', () => {
    const layout = computeBoardLayout(14, 420, 320);
    expect(layout.height).toBeLessThanOrEqual(320.01);
    expect(layout.frames).toHaveLength(14);
  });

  it('puts the source mouth right above the target and tilts toward it', () => {
    const w = 40;
    const h = 140;
    const left = computePourPose({ x: 0, y: 100 }, { x: 200, y: 100 }, w, h);
    expect(left.angle).toBeGreaterThan(0);
    expect(left.mouth.x).toBe(220);
    expect(left.mouth.y).toBeCloseTo(100 - 140 * 0.14);
    const right = computePourPose({ x: 200, y: 100 }, { x: 0, y: 100 }, w, h);
    expect(right.angle).toBeLessThan(0);
  });
});

describe('stars', () => {
  it('gives 3, 2 or 1 star from the move count', () => {
    expect(starsFor(10, 10)).toBe(3);
    expect(starsFor(15, 10)).toBe(2);
    expect(starsFor(16, 10)).toBe(1);
  });
});

describe('pour pose near the edge', () => {
  it('comes from the other side when there is no room', () => {
    // target at the far left, source on its left would go off screen
    const pose = computePourPose({ x: 0, y: 100 }, { x: 10, y: 100 }, 40, 140, 360);
    expect(pose.angle).toBeLessThan(0);
  });
});
