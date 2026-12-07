import {
  Canvas,
  Picture,
  Skia,
  createPicture,
  type SkCanvas,
  type SkPaint
} from '@shopify/react-native-skia';
import React, { useMemo } from 'react';
import { useDerivedValue } from 'react-native-reanimated';

import type { PackedFrame } from '../internalTypes';
import { resolveLitColors } from '../paletteColors';
import {
  getDotColorIndex,
  getDotOpacity,
  getPackedFrameValue
} from '../workletUtils';

import type { RendererCommonProps } from './types';
import { useRendererFrameState } from './useRendererFrameState';

type PeakStyle = {
  index: number;
  scale: number;
  haloColor: string;
  haloWidth: number;
};

const drawPackedFrame = (
  canvas: SkCanvas,
  dots: RendererCommonProps['dots'],
  frame: PackedFrame,
  brightness: number,
  colors: readonly string[],
  isRamp: boolean,
  peak: PeakStyle | null
) => {
  'worklet';

  const paint: SkPaint = Skia.Paint();
  paint.setAntiAlias(true);
  const skColors = colors.map((color) => Skia.Color(color));

  if (peak && peak.index >= 0 && peak.index < dots.length) {
    const dot = dots[peak.index];
    paint.setColor(Skia.Color(peak.haloColor));
    canvas.drawCircle(dot.cx, dot.cy, dot.r + peak.haloWidth, paint);
  }

  for (const dot of dots) {
    const value = getPackedFrameValue(frame, dot.index);
    const opacity = getDotOpacity(value, brightness, isRamp);

    if (opacity <= 0) {
      continue;
    }

    const color = skColors[getDotColorIndex(value, skColors.length)];
    paint.setColor(color);
    paint.setAlphaf(color[3] * opacity);

    const radius = peak && dot.index === peak.index ? dot.r * peak.scale : dot.r;
    canvas.drawCircle(dot.cx, dot.cy, radius, paint);
  }
};

export const SkiaMatrixRenderer: React.FC<RendererCommonProps> = (props) => {
  const { width, height, dots, palette, brightness, frames, isStatic, peakHalo, size } = props;
  const { activeFrame, brightnessSV, peakIndex, peakScale } = useRendererFrameState(props);
  const { colors, isRamp } = useMemo(() => resolveLitColors(palette.on), [palette.on]);
  const haloColor = peakHalo?.color;
  const haloWidth = peakHalo?.width ?? size / 3;

  const backgroundPicture = useMemo(
    () =>
      createPicture((canvas) => {
        'worklet';

        const paint = Skia.Paint();
        paint.setAntiAlias(true);
        paint.setColor(Skia.Color(palette.off));

        for (const dot of dots) {
          canvas.drawCircle(dot.cx, dot.cy, dot.r, paint);
        }
      }, { width, height }),
    [dots, height, palette.off, width]
  );

  const staticPicture = useMemo(
    () =>
      createPicture((canvas) => {
        'worklet';

        drawPackedFrame(canvas, dots, frames[0] ?? [], brightness, colors, isRamp, null);
      }, { width, height }),
    [brightness, colors, dots, frames, height, isRamp, width]
  );

  const activePicture = useDerivedValue(() => {
    const frame = activeFrame.value;
    const currentBrightness = brightnessSV.value;
    const peak =
      haloColor !== undefined
        ? { index: peakIndex.value, scale: peakScale.value, haloColor, haloWidth }
        : null;

    return createPicture((canvas) => {
      'worklet';

      drawPackedFrame(canvas, dots, frame, currentBrightness, colors, isRamp, peak);
    }, { width, height });
  });

  return (
    <Canvas style={{ width, height }}>
      <Picture picture={backgroundPicture} />
      <Picture picture={isStatic ? staticPicture : activePicture} />
    </Canvas>
  );
};
