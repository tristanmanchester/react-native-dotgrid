import {
  clampForRender,
  clampFrameIndex,
  getDotColorIndex,
  getDotOpacity,
  getPackedFrameAt,
  getPackedFrameValue,
  resolveFrameIndex
} from '../workletUtils';

describe('workletUtils', () => {
  test('clampForRender enforces bounds', () => {
    expect(clampForRender(-1)).toBe(0);
    expect(clampForRender(0.25)).toBe(0.25);
    expect(clampForRender(2)).toBe(1);
  });

  test('resolveFrameIndex clamps to available frames', () => {
    expect(resolveFrameIndex(-1, 3)).toBe(0);
    expect(resolveFrameIndex(1, 3)).toBe(1);
    expect(resolveFrameIndex(99, 3)).toBe(2);
    expect(resolveFrameIndex(0, 0)).toBe(0);
  });

  test('clampFrameIndex freezes on the last frame when progress reaches frameCount', () => {
    expect(clampFrameIndex(5, 5)).toBe(4);
    expect(clampFrameIndex(5.9, 5)).toBe(4);
  });

  test('clampFrameIndex clamps invalid progress safely', () => {
    expect(clampFrameIndex(-1, 3)).toBe(0);
    expect(clampFrameIndex(99, 3)).toBe(2);
    expect(clampFrameIndex(Number.NaN, 3)).toBe(0);
  });

  test('getPackedFrameAt returns the nearest valid frame', () => {
    const frames = [[1, 0], [0, 1]];

    expect(getPackedFrameAt(frames, 0)).toEqual([1, 0]);
    expect(getPackedFrameAt(frames, 5)).toEqual([0, 1]);
    expect(getPackedFrameAt([], 0)).toEqual([]);
  });

  test('getPackedFrameValue falls back to 0', () => {
    expect(getPackedFrameValue([0.25, 0.5], 1)).toBe(0.5);
    expect(getPackedFrameValue([0.25, 0.5], 9)).toBe(0);
  });

  test('getDotOpacity fades a single colour by value and brightness', () => {
    expect(getDotOpacity(0.5, 0.5, false)).toBe(0.25);
    expect(getDotOpacity(2, 0.75, false)).toBe(1);
    expect(getDotOpacity(0.5, -1, false)).toBe(0);
  });

  test('getDotOpacity draws every lit ramp dot at full brightness', () => {
    expect(getDotOpacity(0.25, 1, true)).toBe(1);
    expect(getDotOpacity(0.25, 0.6, true)).toBe(0.6);
    expect(getDotOpacity(0, 1, true)).toBe(0);
  });

  test('getDotColorIndex splits 0..1 into one band per colour', () => {
    expect([0.1, 0.25, 0.26, 0.5, 0.75, 0.99, 1, 7].map((value) => getDotColorIndex(value, 4))).toEqual([
      0, 0, 1, 1, 2, 3, 3, 3
    ]);
    expect(getDotColorIndex(0.9, 1)).toBe(0);
  });
});
