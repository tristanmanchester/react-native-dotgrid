import type { FrameInputOptions } from './internalTypes';
import { clamp } from './math';
import type { Frame, VuStyle } from './types';

type FrameMapper<T> = {
  mapFrame: (frame: Frame, rows: number, cols: number) => T;
  mapVuFrame: (rows: number, cols: number, levels: number[] | undefined, style: VuStyle) => T;
};

export const createEmptyFrame = (rows: number, cols: number, fill = 0): Frame =>
  Array.from({ length: rows }, () => Array.from({ length: cols }, () => fill));

export const normaliseFrame = (frame: Frame, rows: number, cols: number): Frame => {
  const normalised = createEmptyFrame(rows, cols);

  for (let row = 0; row < rows; row += 1) {
    const sourceRow = frame[row] ?? [];
    for (let col = 0; col < cols; col += 1) {
      normalised[row][col] = clamp(sourceRow[col] ?? 0);
    }
  }

  return normalised;
};

const PEAK_STYLE_VALUES = {
  peak: 1,
  underPeak: 0.75,
  body: 0.5,
  above: 0.25
} as const;

/**
 * Top lit row of a VU column, or `rows` when the column is dark. A `peak`
 * column always shows its peak, so even a zero level lights the bottom row.
 */
export const getVuColumnTop = (level: number, rows: number, style: VuStyle): number => {
  'worklet';

  const height = Math.round(clamp(level) * rows);

  if (style === 'peak') {
    return rows - Math.max(1, height);
  }

  return rows - height;
};

/**
 * Lights each column that has a level. Columns past the end of `levels` stay
 * dark, so a meter that fills left to right shows only what it has heard.
 */
export const fillVuColumns = (
  rows: number,
  cols: number,
  levels: readonly number[] | undefined,
  style: VuStyle,
  setCell: (row: number, col: number, value: number) => void
): void => {
  'worklet';

  if (!levels || rows <= 0) {
    return;
  }

  const columnCount = Math.min(cols, levels.length);

  for (let col = 0; col < columnCount; col += 1) {
    const level = clamp(levels[col] ?? 0);
    const top = getVuColumnTop(level, rows, style);

    if (style === 'peak') {
      for (let row = 0; row < rows; row += 1) {
        let value: number = PEAK_STYLE_VALUES.body;
        if (row < top) value = PEAK_STYLE_VALUES.above;
        else if (row === top) value = PEAK_STYLE_VALUES.peak;
        else if (row === top + 1) value = PEAK_STYLE_VALUES.underPeak;
        setCell(row, col, value);
      }
      continue;
    }

    const brightness = clamp(0.5 + level * 0.5);
    for (let row = top; row < rows; row += 1) {
      setCell(row, col, brightness);
    }
  }
};

/**
 * Packed index of the newest column's top lit dot, or -1 when there is none.
 * The newest column is the last level that fits on the grid.
 */
export const getNewestPeakIndex = (
  rows: number,
  cols: number,
  levels: readonly number[] | undefined,
  style: VuStyle
): number => {
  'worklet';

  if (!levels || rows <= 0 || cols <= 0) {
    return -1;
  }

  const col = Math.min(cols, levels.length) - 1;

  if (col < 0) {
    return -1;
  }

  const top = getVuColumnTop(levels[col] ?? 0, rows, style);

  return top < rows ? top * cols + col : -1;
};

export const createVuFrame = (
  rows: number,
  cols: number,
  levels?: readonly number[],
  style: VuStyle = 'bar'
): Frame => {
  const frame = createEmptyFrame(rows, cols);

  fillVuColumns(rows, cols, levels, style, (row, col, value) => {
    frame[row][col] = value;
  });

  return frame;
};

export const mapFrameInputs = <T>(
  options: FrameInputOptions,
  fallbackFrame: Frame,
  { mapFrame, mapVuFrame }: FrameMapper<T>
): T[] => {
  const { pattern, frames, rows, cols, mode, levels, vuStyle = 'bar' } = options;

  if (mode === 'vu') {
    return [mapVuFrame(rows, cols, levels, vuStyle)];
  }

  if (pattern) {
    return [mapFrame(pattern, rows, cols)];
  }

  if (frames && frames.length > 0) {
    return frames.map((frame) => mapFrame(frame, rows, cols));
  }

  return [mapFrame(fallbackFrame, rows, cols)];
};
