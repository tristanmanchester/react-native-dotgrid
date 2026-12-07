import { useCallback, useEffect, useMemo, useRef } from 'react';
import {
  Easing,
  cancelAnimation,
  useAnimatedReaction,
  useDerivedValue,
  useSharedValue,
  withRepeat,
  withTiming
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import type { MatrixAnimationDriverOptions } from './internalTypes';
import { getFrameDurationMs } from './math';
import { clampFrameIndex } from './workletUtils';

export const useMatrixAnimationDriver = ({
  autoplay,
  fps,
  frameCount,
  loop,
  mode,
  onFrame,
  paused
}: MatrixAnimationDriverOptions) => {
  const progress = useSharedValue(0);
  const duration = useMemo(() => getFrameDurationMs(fps, frameCount), [fps, frameCount]);
  const onFrameRef = useRef(onFrame);
  const lastReportedFrameRef = useRef<number | null>(null);
  // Every playback reset starts a new generation. The UI thread tags each frame
  // report with the generation it saw (a shared value, because worklets only
  // get a frozen copy of refs); reports from an earlier generation are dropped.
  const generationRef = useRef(0);
  const generation = useSharedValue(0);
  const reportsFrames = onFrame !== undefined;

  useEffect(() => {
    onFrameRef.current = onFrame;
  }, [onFrame]);

  const reportFrame = useCallback((index: number, frameGeneration: number) => {
    if (frameGeneration !== generationRef.current) {
      return;
    }

    if (!onFrameRef.current || lastReportedFrameRef.current === index) {
      return;
    }

    lastReportedFrameRef.current = index;
    onFrameRef.current(index);
  }, []);

  useEffect(() => {
    const shouldAnimate = autoplay && !paused && frameCount > 1 && duration > 0 && mode !== 'vu';

    generationRef.current += 1;
    generation.value = generationRef.current;
    lastReportedFrameRef.current = null;

    cancelAnimation(progress);
    progress.value = 0;
    reportFrame(0, generationRef.current);

    if (shouldAnimate) {
      progress.value = withRepeat(
        withTiming(frameCount, { duration, easing: Easing.linear }),
        loop ? -1 : 1,
        false
      );
    }

    return () => {
      cancelAnimation(progress);
    };
  }, [autoplay, duration, frameCount, generation, loop, mode, paused, progress, reportFrame]);

  const frameIndex = useDerivedValue(() => {
    return clampFrameIndex(progress.value, frameCount);
  });

  useAnimatedReaction(
    () => frameIndex.value,
    (index, previous) => {
      if (reportsFrames && index !== previous) {
        scheduleOnRN(reportFrame, index, generation.value);
      }
    }
  );

  return {
    frameIndex
  };
};
