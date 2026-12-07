import { vu } from '../presets';
import { getNewestPeakIndex, getVuColumnTop } from '../frameInternals';
import { createVuFrame, normaliseFrames } from '../utils';

describe('vu mode and frames', () => {
  test('createVuFrame lights bottom rows instead of top rows', () => {
    const frame = createVuFrame(7, 1, [0.5]);

    expect(frame[0][0]).toBe(0);
    expect(frame[1][0]).toBe(0);
    expect(frame[2][0]).toBe(0);
    expect(frame[3][0]).toBeGreaterThan(0);
    expect(frame[4][0]).toBeGreaterThan(0);
    expect(frame[5][0]).toBeGreaterThan(0);
    expect(frame[6][0]).toBeGreaterThan(0);
  });

  test('peak columns always show a peak; bar columns can be empty', () => {
    expect(getVuColumnTop(0, 6, 'peak')).toBe(5);
    expect(getVuColumnTop(0, 6, 'bar')).toBe(6);
    expect(getVuColumnTop(0.5, 6, 'peak')).toBe(3);
    expect(getVuColumnTop(1, 6, 'bar')).toBe(0);
    expect(getVuColumnTop(Number.NaN, 6, 'bar')).toBe(6);
  });

  test('getNewestPeakIndex finds the top lit dot of the last column on the grid', () => {
    expect(getNewestPeakIndex(4, 4, [1, 0.5, 0], 'peak')).toBe(3 * 4 + 2);
    // More levels than columns: the last column on the grid is the newest.
    expect(getNewestPeakIndex(4, 2, [0, 1, 0.5], 'peak')).toBe(1);
    expect(getNewestPeakIndex(4, 4, [0.5, 0], 'bar')).toBe(-1);
    expect(getNewestPeakIndex(4, 4, [], 'peak')).toBe(-1);
  });

  test('vu preset draws the peak style', () => {
    const frame = vu(1, [0.5], 'peak');

    expect(frame.map((row) => row[0])).toEqual([0.25, 0.25, 0.25, 1, 0.75, 0.5, 0.5]);
  });

  test('vu preset uses the same bottom-up fill logic', () => {
    const frame = vu(1, [0.5]);

    expect(frame[0][0]).toBe(0);
    expect(frame[1][0]).toBe(0);
    expect(frame[2][0]).toBe(0);
    expect(frame[3][0]).toBeGreaterThan(0);
    expect(frame[4][0]).toBeGreaterThan(0);
    expect(frame[5][0]).toBeGreaterThan(0);
    expect(frame[6][0]).toBeGreaterThan(0);
  });

  test('normaliseFrames prefers pattern over frames in default mode', () => {
    const pattern = [
      [1, 0],
      [0, 1]
    ];
    const frames = [
      [
        [0, 0],
        [0, 0]
      ]
    ];
    const result = normaliseFrames(
      { pattern, frames, rows: 2, cols: 2, mode: 'default' },
      [
        [0, 0],
        [0, 0]
      ]
    );
    expect(result).toHaveLength(1);
    expect(result[0][0][0]).toBe(1);
    expect(result[0][1][1]).toBe(1);
  });

  test('normaliseFrames in vu mode ignores pattern/frames and uses levels', () => {
    const result = normaliseFrames(
      { pattern: [[1]], frames: [[[0]]], rows: 3, cols: 2, mode: 'vu', levels: [0.5, 0] },
      [[0]]
    );
    expect(result).toHaveLength(1);
    const lit = result[0].map((r) => r[0]).filter((v) => v > 0).length;
    expect(lit).toBeGreaterThan(0);
  });
});
