import type { ViewProps } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';

export type Frame = number[][];

export type MatrixMode = 'default' | 'vu';

export type MatrixRenderer = 'skia' | 'svg';

/**
 * How `mode="vu"` draws each column.
 * - `bar`: lights the column from the bottom up to its level.
 * - `peak`: marks the top of the column as a peak. The peak dot is brightest
 *   (1), the dot under it 0.75, the rest of the column 0.5 and the dots above
 *   it 0.25. Every column with a level shows at least its peak dot; columns
 *   past the end of `levels` stay off. Pair it with a four-colour `palette.on`.
 */
export type VuStyle = 'bar' | 'peak';

export interface Palette {
  /**
   * Colour of lit dots.
   * - A single colour: a dot's value (0..1) sets its opacity.
   * - A list of colours, dimmest first: a dot's value picks the colour. The
   *   range 0..1 is split into equal bands, one per colour, and the dot is
   *   drawn at full `brightness`. With four colours, 0.25 picks the first and
   *   1 picks the last.
   */
  on: string | readonly string[];
  off: string;
  background?: string;
}

export interface PeakHalo {
  /** Colour of the ring drawn around the newest peak. */
  color: string;
  /**
   * Width of the ring beyond the dot's edge, in logical pixels.
   * @default size / 3
   */
  width?: number;
}

export interface MatrixProps extends ViewProps {
  rows: number;
  cols: number;
  /**
   * Rendering backend. Defaults to the Skia renderer.
   * Set to `svg` to force the fallback path.
   */
  renderer?: MatrixRenderer;
  /**
   * Static pattern to render when animation is not required.
   * Takes priority over `frames`.
   */
  pattern?: Frame;
  /**
   * Animated frame sequence rendered at the specified FPS.
   */
  frames?: Frame[];
  /**
   * Frames per second for the animation loop.
   * @default 12
   */
  fps?: number;
  /**
   * Gap between dots (in logical pixels).
   * @default 2
   */
  gap?: number;
  /**
   * Dot diameter in logical pixels.
   * @default 10
   */
  size?: number;
  /**
   * Palette colors for active/inactive dots.
   */
  palette?: Palette;
  /**
   * Global brightness multiplier (0..1).
   * @default 1
   */
  brightness?: number;
  /**
   * Whether to start the animation automatically.
   * @default true
   */
  autoplay?: boolean;
  /**
   * Whether to loop animated frames.
   * @default true
   */
  loop?: boolean;
  /**
   * Rendering mode. Defaults to `default`.
   */
  mode?: MatrixMode;
  /**
   * Live levels for VU meter mode, one per column. Values are clamped to 0..1.
   * Pass a Reanimated shared value to update the meter on the UI thread
   * without re-rendering React.
   */
  levels?: number[] | SharedValue<number[]>;
  /**
   * How VU mode draws each column.
   * @default 'bar'
   */
  vuStyle?: VuStyle;
  /**
   * VU mode only: rings the top lit dot of the newest column (the last entry
   * in `levels`) and makes it breathe. Breathing stops while `paused` is set
   * or the system Reduce Motion setting is on; the ring stays.
   */
  peakHalo?: PeakHalo;
  /**
   * Invoked when the current frame index updates.
   */
  onFrame?: (index: number) => void;
  /**
   * Provide custom accessibility label for assistive technologies.
   */
  accessibilityLabel?: string;
  /**
   * Alias for accessibilityLabel for parity with web docs.
   */
  ariaLabel?: string;
  /**
   * Additional label describing the dot-grid preset.
   */
  presetLabel?: string;
  /**
   * Render the matrix paused; useful for controlled playback.
   */
  paused?: boolean;
}

export const DEFAULT_FPS = 12;
export const DEFAULT_SIZE = 10;
export const DEFAULT_GAP = 2;
export const DEFAULT_BRIGHTNESS = 1;
export const DEFAULT_RENDERER: MatrixRenderer = 'skia';
export const DEFAULT_VU_STYLE: VuStyle = 'bar';

export const DEFAULT_ON_COLOR = '#12f45a';

export const DEFAULT_PALETTE: Palette = {
  on: DEFAULT_ON_COLOR,
  off: '#0d1a12',
  background: 'transparent'
};
