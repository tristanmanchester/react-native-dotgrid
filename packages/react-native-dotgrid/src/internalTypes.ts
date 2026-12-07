import type { Frame, MatrixMode, VuStyle } from './types';

export type PackedFrame = number[];

export type FrameInputOptions = {
  pattern?: Frame;
  frames?: Frame[];
  rows: number;
  cols: number;
  mode: MatrixMode;
  levels?: number[];
  vuStyle?: VuStyle;
};

export type MatrixAnimationDriverOptions = {
  autoplay: boolean;
  fps: number;
  frameCount: number;
  loop: boolean;
  mode: MatrixMode;
  onFrame?: (index: number) => void;
  paused?: boolean;
};
