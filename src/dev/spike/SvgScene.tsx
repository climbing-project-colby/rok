import { Image, StyleSheet } from 'react-native';
import Animated, { useAnimatedProps } from 'react-native-reanimated';
import Svg, { Path, Rect, Text as SvgText } from 'react-native-svg';

import { overlay, type } from '@/theme/tokens';

import { dots, figurePath, holds, lines, wallPhoto, type SceneProps } from './scene';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const DOT = 24; // marker size, px

export function SvgScene({ width, height, selected, time, figures }: SceneProps) {
  const route = (points: { x: number; y: number }[]) =>
    points.map((p, i) => `${i ? 'L' : 'M'} ${p.x * width} ${p.y * height}`).join(' ');
  return (
    <>
      {/* An explicit size: on the web a bundled image otherwise keeps its own pixel size. */}
      <Image source={wallPhoto} style={{ width, height }} resizeMode="stretch" alt="" />
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        {holds.map((h) => (
          <Rect
            key={h.id}
            x={h.x * width}
            y={h.y * height}
            width={h.w * width}
            height={h.h * height}
            rx={(h.w * width) / 3}
            stroke={overlay.holdOutline.color}
            strokeWidth={
              h.id === selected ? overlay.holdOutline.selectedWidth : overlay.holdOutline.width
            }
            fill={h.id === selected ? overlay.holdOutline.selectedFill : 'none'}
          />
        ))}
        {[lines.hands, lines.feet].map((points, i) =>
          // A wider ink line under a white one: the halo.
          [overlay.outline, overlay.sequenceLine.color].map((color, layer) => (
            <Path
              key={`${i}-${layer}`}
              d={route(points)}
              stroke={color}
              strokeWidth={overlay.sequenceLine.width + (layer ? 0 : 3)}
              strokeDasharray={i ? '8 6' : undefined}
              fill="none"
            />
          )),
        )}
        {dots.map((d) => (
          <Rect
            key={d.n}
            x={d.x * width - DOT / 2}
            y={d.y * height - DOT / 2}
            width={DOT}
            height={DOT}
            rx={d.foot ? DOT / 4 : DOT / 2}
            fill={overlay.limb.LH}
            stroke={overlay.outline}
            strokeWidth={2}
          />
        ))}
        {dots.map((d) => (
          <SvgText
            key={d.n}
            x={d.x * width}
            y={d.y * height + type.footnote.fontSize / 3}
            textAnchor="middle"
            fontSize={type.footnote.fontSize}
            fontWeight="bold"
            fill={overlay.label}
          >
            {d.n}
          </SvgText>
        ))}
        {Array.from({ length: figures }, (_, i) => (
          <Figure key={i} width={width} height={height} time={time} offset={i} />
        ))}
      </Svg>
    </>
  );
}

function Figure({
  width,
  height,
  time,
  offset,
}: Pick<SceneProps, 'width' | 'height' | 'time'> & { offset: number }) {
  const ink = useAnimatedProps(() => ({ d: figurePath(time.get(), width, height, offset) }));
  const white = useAnimatedProps(() => ({ d: figurePath(time.get(), width, height, offset) }));
  return (
    <>
      <AnimatedPath animatedProps={ink} stroke={overlay.outline} strokeWidth={8} fill="none" />
      <AnimatedPath
        animatedProps={white}
        stroke={overlay.sequenceLine.color}
        strokeWidth={4}
        fill="none"
      />
    </>
  );
}
