import { fillVuColumns, createEmptyFrame, mapFrameInputs } from './frameInternals';
import type { FrameInputOptions, PackedFrame } from './internalTypes';
import { clamp } from './math';
import type { Frame, VuStyle } from './types';

type CompiledFrames = {
  frames: PackedFrame[];
  frameCount: number;
  isStatic: boolean;
};

export const packFrame = (frame: Frame, rows: number, cols: number): PackedFrame => {
  const packed = new Array<number>(rows * cols).fill(0);

  for (let row = 0; row < rows; row += 1) {
    const sourceRow = frame[row] ?? [];
    for (let col = 0; col < cols; col += 1) {
      packed[row * cols + col] = clamp(sourceRow[col] ?? 0);
    }
  }

  return packed;
};

/** Runs on the UI thread for live meters, and on JS for tests and presets. */
export const createVuPackedFrame = (
  rows: number,
  cols: number,
  levels: readonly number[] | undefined,
  style: VuStyle
): PackedFrame => {
  'worklet';

  const packed: number[] = [];
  for (let index = 0; index < rows * cols; index += 1) {
    packed.push(0);
  }

  fillVuColumns(rows, cols, levels, style, (row, col, value) => {
    packed[row * cols + col] = value;
  });

  return packed;
};

/**
 * Packs pattern/frames input for the renderers. VU frames are built from
 * `levels` on the UI thread instead (see useRendererFrameState), so VU mode
 * compiles to a single placeholder frame.
 */
export const compileFrames = (options: Omit<FrameInputOptions, 'levels' | 'vuStyle'>): CompiledFrames => {
  const { rows, cols, mode } = options;

  if (mode === 'vu') {
    return { frames: [], frameCount: 1, isStatic: false };
  }

  const compiledFrames = mapFrameInputs(options, createEmptyFrame(rows, cols), {
    mapFrame: packFrame,
    mapVuFrame: createVuPackedFrame
  });

  return {
    frames: compiledFrames,
    frameCount: compiledFrames.length,
    isStatic: compiledFrames.length <= 1
  };
};
