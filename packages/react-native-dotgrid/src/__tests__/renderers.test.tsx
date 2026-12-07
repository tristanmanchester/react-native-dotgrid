import { render } from '@testing-library/react';
import React from 'react';
import type { SharedValue } from 'react-native-reanimated';

import { Matrix } from '../Matrix';

// The Skia mock (test-utils/skia-mock.js) records every picture it draws.
const { __pictures: pictures } = require('@shopify/react-native-skia') as {
  __pictures: Array<{ circles: Array<{ cx: number; cy: number; r: number; color: string; alpha: number }> }>;
};

const RAMP = ['#111111', '#222222', '#333333', '#444444'];
// size 10 + gap 2: dot (row, col) is centred at (col * 12 + 5, row * 12 + 5).
const center = (row: number, col: number) => ({ cx: col * 12 + 5, cy: row * 12 + 5 });

// 4 x 3 peak meter: peaks on rows 0, 2 and 3 (see frameCompiler tests).
const peakMeter = {
  rows: 4,
  cols: 3,
  size: 10,
  gap: 2,
  mode: 'vu' as const,
  vuStyle: 'peak' as const,
  palette: { on: RAMP, off: '#000000' },
  peakHalo: { color: '#ff0000', width: 2 }
};

const sharedLevels = (value: number[]) =>
  ({ value, __isSharedValue: true }) as unknown as SharedValue<number[]>;

describe('Skia renderer', () => {
  beforeEach(() => {
    pictures.length = 0;
  });

  test('draws the halo under the newest peak, then lit dots coloured by value', () => {
    render(<Matrix {...peakMeter} levels={sharedLevels([1, 0.5, 0])} />);

    const active = pictures[pictures.length - 1].circles;
    const [halo, ...dots] = active;

    expect(halo).toEqual({ ...center(3, 2), r: 7, color: '#ff0000', alpha: 1 });
    expect(dots).toHaveLength(12);
    expect(dots.find((dot) => dot.cx === center(0, 0).cx && dot.cy === center(0, 0).cy)?.color).toBe('#444444');
    expect(dots.find((dot) => dot.cx === center(0, 1).cx && dot.cy === center(0, 1).cy)?.color).toBe('#111111');
    expect(dots.find((dot) => dot.cx === center(3, 1).cx && dot.cy === center(3, 1).cy)?.color).toBe('#333333');
    expect(dots.every((dot) => dot.alpha === 1)).toBe(true);
  });

  test('fades a single colour by value', () => {
    render(<Matrix rows={1} cols={2} palette={{ on: '#ffffff', off: '#000000' }} pattern={[[0.5, 0]]} />);

    const lit = pictures[pictures.length - 1].circles;

    expect(lit).toEqual([{ ...center(0, 0), r: 5, color: '#ffffff', alpha: 0.5 }]);
  });
});

describe('SVG renderer', () => {
  const circles = (container: HTMLElement) =>
    Array.from(container.querySelectorAll('circle')).map((circle) => ({
      cx: Number(circle.getAttribute('cx')),
      cy: Number(circle.getAttribute('cy')),
      r: Number(circle.getAttribute('r')),
      fill: circle.getAttribute('fill'),
      opacity: Number(circle.getAttribute('opacity') ?? 1)
    }));

  test('matches the Skia output for a peak meter driven by plain levels', () => {
    const { container } = render(<Matrix {...peakMeter} renderer="svg" levels={[1, 0.5, 0]} />);
    const all = circles(container);
    const off = all.slice(0, 12);
    const halo = all[12];
    const lit = all.slice(13);
    const litAt = (row: number, col: number) => lit[row * 3 + col];

    expect(off.every((circle) => circle.fill === '#000000')).toBe(true);
    expect(halo).toEqual({ ...center(3, 2), r: 7, fill: '#ff0000', opacity: 1 });
    expect(litAt(0, 0)).toMatchObject({ fill: '#444444', opacity: 1 });
    expect(litAt(0, 1)).toMatchObject({ fill: '#111111', opacity: 1 });
    expect(litAt(3, 1)).toMatchObject({ fill: '#333333', opacity: 1 });
  });

  test('hides the halo when there is no level yet', () => {
    const { container } = render(<Matrix {...peakMeter} renderer="svg" levels={[]} />);

    expect(circles(container)[12]).toMatchObject({ r: 0, opacity: 0 });
  });
});
