import React, { useMemo } from 'react';
import { createAnimatedComponent, useAnimatedProps } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { resolveLitColors } from '../paletteColors';
import { getDotColorIndex, getDotOpacity, getPackedFrameValue } from '../workletUtils';

import type { AnimatedFrameState, RendererCommonProps } from './types';
import { useRendererFrameState } from './useRendererFrameState';

const AnimatedCircle = createAnimatedComponent(Circle);

type AnimatedDotProps = {
  index: number;
  cx: number;
  cy: number;
  r: number;
  colors: readonly string[];
  isRamp: boolean;
  animatedState: AnimatedFrameState;
};

const AnimatedDot: React.FC<AnimatedDotProps> = ({ index, cx, cy, r, colors, isRamp, animatedState }) => {
  const { activeFrame, brightnessSV, peakIndex, peakScale } = animatedState;

  const animatedProps = useAnimatedProps(() => {
    const value = getPackedFrameValue(activeFrame.value, index);

    return {
      fill: colors[getDotColorIndex(value, colors.length)],
      opacity: getDotOpacity(value, brightnessSV.value, isRamp),
      r: peakIndex.value === index ? r * peakScale.value : r
    };
  });

  return <AnimatedCircle cx={cx} cy={cy} r={r} fill={colors[0]} opacity={0} animatedProps={animatedProps} />;
};

type PeakHaloRingProps = {
  dots: RendererCommonProps['dots'];
  color: string;
  width: number;
  peakIndex: AnimatedFrameState['peakIndex'];
};

const PeakHaloRing: React.FC<PeakHaloRingProps> = ({ dots, color, width, peakIndex }) => {
  const animatedProps = useAnimatedProps(() => {
    const dot = dots[peakIndex.value];

    return dot
      ? { cx: dot.cx, cy: dot.cy, r: dot.r + width, opacity: 1 }
      : { cx: 0, cy: 0, r: 0, opacity: 0 };
  });

  return <AnimatedCircle cx={0} cy={0} r={0} fill={color} opacity={0} animatedProps={animatedProps} />;
};

export const SvgMatrixRenderer: React.FC<RendererCommonProps> = (props) => {
  const { width, height, dots, palette, brightness, frames, isStatic, peakHalo, size } = props;
  const animatedState = useRendererFrameState(props);
  const { colors, isRamp } = useMemo(() => resolveLitColors(palette.on), [palette.on]);
  const firstFrame = frames[0] ?? [];

  return (
    <Svg width={width} height={height}>
      {dots.map((dot) => (
        <Circle key={`off-${dot.key}`} cx={dot.cx} cy={dot.cy} r={dot.r} fill={palette.off} />
      ))}
      {peakHalo && !isStatic ? (
        <PeakHaloRing
          dots={dots}
          color={peakHalo.color}
          width={peakHalo.width ?? size / 3}
          peakIndex={animatedState.peakIndex}
        />
      ) : null}
      {isStatic
        ? dots.map((dot) => {
            const value = getPackedFrameValue(firstFrame, dot.index);

            return (
              <Circle
                key={`on-${dot.key}`}
                cx={dot.cx}
                cy={dot.cy}
                r={dot.r}
                fill={colors[getDotColorIndex(value, colors.length)]}
                opacity={getDotOpacity(value, brightness, isRamp)}
              />
            );
          })
        : dots.map((dot) => (
            <AnimatedDot
              key={`on-${dot.key}`}
              index={dot.index}
              cx={dot.cx}
              cy={dot.cy}
              r={dot.r}
              colors={colors}
              isRamp={isRamp}
              animatedState={animatedState}
            />
          ))}
    </Svg>
  );
};
