import { DEFAULT_ON_COLOR, type Palette } from './types';

export type LitColors = {
  /** Colours for lit dots, dimmest first. */
  colors: readonly string[];
  /** True when the colour encodes the dot's value (a ramp) instead of opacity. */
  isRamp: boolean;
};

export const resolveLitColors = (on: Palette['on']): LitColors => {
  if (typeof on === 'string') {
    return { colors: [on], isRamp: false };
  }

  return on.length > 0 ? { colors: on, isRamp: true } : { colors: [DEFAULT_ON_COLOR], isRamp: false };
};
