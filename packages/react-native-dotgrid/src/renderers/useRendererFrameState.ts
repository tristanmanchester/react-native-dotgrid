import { useEffect } from 'react';
import {
  Easing,
  cancelAnimation,
  isSharedValue,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue
} from 'react-native-reanimated';

import { getNewestPeakIndex } from '../frameInternals';
import { createVuPackedFrame } from '../frameCompiler';
import { useMatrixAnimationDriver } from '../useMatrixAnimationDriver';
import { clampForRender, getPackedFrameAt } from '../workletUtils';

import type { AnimatedFrameState, RendererCommonProps } from './types';

const BREATHE_MS = 1250;
const BREATHE_MIN_SCALE = 0.82;
const NO_LEVELS: number[] = [];

/** Levels as a shared value, whether the caller passed an array or a shared value. */
const useLevelsValue = (levels: RendererCommonProps['levels']): SharedValue<number[]> => {
  const shared = isSharedValue<number[]>(levels) ? levels : null;
  const plain = shared ? NO_LEVELS : (levels as number[] | undefined) ?? NO_LEVELS;
  const local = useSharedValue(plain);

  useEffect(() => {
    local.value = plain;
  }, [local, plain]);

  return shared ?? local;
};

export const useRendererFrameState = (props: RendererCommonProps): AnimatedFrameState => {
  const { frames, brightness, mode, rows, cols, vuStyle, peakHalo, paused } = props;
  const framesSV = useSharedValue(frames);
  const brightnessSV = useSharedValue(clampForRender(brightness));
  const levels = useLevelsValue(props.levels);
  const peakScale = useSharedValue(1);
  const reduceMotion = useReducedMotion();
  const isVu = mode === 'vu';
  const showsHalo = isVu && peakHalo !== undefined;
  const { frameIndex } = useMatrixAnimationDriver(props);

  useEffect(() => {
    framesSV.value = frames;
  }, [frames, framesSV]);

  useEffect(() => {
    brightnessSV.value = clampForRender(brightness);
  }, [brightness, brightnessSV]);

  useEffect(() => {
    cancelAnimation(peakScale);
    peakScale.value = 1;

    if (!showsHalo || paused || reduceMotion) {
      return undefined;
    }

    peakScale.value = BREATHE_MIN_SCALE;
    peakScale.value = withRepeat(
      withTiming(1, { duration: BREATHE_MS, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );

    return () => cancelAnimation(peakScale);
  }, [paused, peakScale, reduceMotion, showsHalo]);

  const activeFrame = useDerivedValue(() => {
    if (isVu) {
      return createVuPackedFrame(rows, cols, levels.value, vuStyle);
    }

    return getPackedFrameAt(framesSV.value, frameIndex.value);
  });

  const peakIndex = useDerivedValue(() => {
    return showsHalo ? getNewestPeakIndex(rows, cols, levels.value, vuStyle) : -1;
  });

  return {
    activeFrame,
    brightnessSV,
    peakIndex,
    peakScale
  };
};
