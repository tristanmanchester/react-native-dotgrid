import type { PackedFrame } from './internalTypes';

const clampValue = (value: number, min = 0, max = 1): number => {
  'worklet';

  if (Number.isNaN(value)) {
    return min;
  }

  return Math.min(max, Math.max(min, value));
};

export const clampForRender = clampValue;

export const clampFrameIndex = (
  progress: number,
  frameCount: number
): number => {
  'worklet';

  if (!Number.isFinite(progress) || frameCount <= 1) {
    return 0;
  }

  const index = Math.floor(progress);

  if (index < 0) {
    return 0;
  }

  if (index >= frameCount) {
    return frameCount - 1;
  }

  return index;
};

export const resolveFrameIndex = (
  index: number,
  frameCount: number
): number => {
  'worklet';

  if (!Number.isFinite(index) || frameCount <= 1) {
    return 0;
  }

  if (index < 0) {
    return 0;
  }

  if (index >= frameCount) {
    return frameCount - 1;
  }

  return index;
};

export const getPackedFrameAt = (
  frames: PackedFrame[],
  index: number
): PackedFrame => {
  'worklet';

  if (frames.length === 0) {
    return [];
  }

  return frames[resolveFrameIndex(index, frames.length)] ?? frames[0];
};

export const getPackedFrameValue = (
  frame: PackedFrame,
  index: number
): number => {
  'worklet';

  return frame[index] ?? 0;
};

/**
 * Index into the palette's lit colours for a dot's value. With one colour it is
 * always 0; with a ramp, 0..1 is split into equal bands, dimmest first.
 */
export const getDotColorIndex = (value: number, colorCount: number): number => {
  'worklet';

  if (colorCount <= 1) {
    return 0;
  }

  const band = Math.ceil(clampValue(value) * colorCount) - 1;

  return Math.min(colorCount - 1, Math.max(0, band));
};

/**
 * Opacity of a lit dot. A single colour fades with the dot's value; a colour
 * ramp already encodes the value, so lit dots draw at full brightness.
 */
export const getDotOpacity = (value: number, brightness: number, isRamp: boolean): number => {
  'worklet';

  if (isRamp) {
    return value > 0 ? clampValue(brightness) : 0;
  }

  return clampValue(value * brightness);
};
