import type { SharedValue } from 'react-native-reanimated';

import type { MatrixAnimationDriverOptions, PackedFrame } from '../internalTypes';
import type { LayoutDot } from '../layout';
import type { Palette, PeakHalo, VuStyle } from '../types';

type RendererLayoutProps = {
  rows: number;
  cols: number;
  width: number;
  height: number;
  size: number;
  gap: number;
  dots: LayoutDot[];
  palette: Palette;
  brightness: number;
};

export type RendererCommonProps = RendererLayoutProps &
  MatrixAnimationDriverOptions & {
    isStatic: boolean;
    frames: PackedFrame[];
    levels?: number[] | SharedValue<number[]>;
    vuStyle: VuStyle;
    peakHalo?: PeakHalo;
  };

export type AnimatedFrameState = {
  /** The frame on screen right now. */
  activeFrame: SharedValue<PackedFrame>;
  brightnessSV: SharedValue<number>;
  /** Packed index of the dot wearing the peak halo, or -1. */
  peakIndex: SharedValue<number>;
  /** Radius multiplier for the peak dot while it breathes. */
  peakScale: SharedValue<number>;
};
