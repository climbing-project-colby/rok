// The same scene as SvgScene, drawn with Skia. Never import this from web code directly: on the
// web Skia must be loaded first (SkiaHost.web.tsx).
import {
  Canvas,
  DashPathEffect,
  Image,
  Path,
  RoundedRect,
  Text,
  useFont,
  useImage,
} from '@shopify/react-native-skia';
import { useDerivedValue } from 'react-native-reanimated';

import { overlay, type } from '@/theme/tokens';

import { dots, figurePath, holds, lines, wallPhoto, type SceneProps } from './scene';

const DOT = 24;
const FONT = require('../../../assets/fonts/BricolageGrotesque-Bold.ttf');

export default function SkiaScene({ width, height, selected, time, figures }: SceneProps) {
  const photo = useImage(wallPhoto);
  // Skia on the web has no system fonts, so any text needs a font file shipped with it (SVG
  // doesn't). Worth remembering when choosing.
  const font = useFont(FONT, type.footnote.fontSize);
  const route = (points: { x: number; y: number }[]) =>
    points.map((p, i) => `${i ? 'L' : 'M'} ${p.x * width} ${p.y * height}`).join(' ');
  return (
    <Canvas style={{ width, height }}>
      {photo ? <Image image={photo} x={0} y={0} width={width} height={height} fit="fill" /> : null}
      {holds.map((h) => {
        const box = {
          x: h.x * width,
          y: h.y * height,
          width: h.w * width,
          height: h.h * height,
          r: (h.w * width) / 3,
        };
        const on = h.id === selected;
        return (
          <RoundedRect
            key={h.id}
            {...box}
            color={overlay.holdOutline.color}
            style="stroke"
            strokeWidth={on ? overlay.holdOutline.selectedWidth : overlay.holdOutline.width}
          />
        );
      })}
      {[lines.hands, lines.feet].map((points, i) =>
        [overlay.outline, overlay.sequenceLine.color].map((color, layer) => (
          <Path
            key={`${i}-${layer}`}
            path={route(points)}
            color={color}
            style="stroke"
            strokeWidth={overlay.sequenceLine.width + (layer ? 0 : 3)}
          >
            {i ? <DashPathEffect intervals={[8, 6]} /> : null}
          </Path>
        )),
      )}
      {dots.map((d) => (
        <RoundedRect
          key={d.n}
          x={d.x * width - DOT / 2}
          y={d.y * height - DOT / 2}
          width={DOT}
          height={DOT}
          r={d.foot ? DOT / 4 : DOT / 2}
          color={overlay.limb.LH}
        />
      ))}
      {dots.map((d) => (
        <RoundedRect
          key={d.n}
          x={d.x * width - DOT / 2}
          y={d.y * height - DOT / 2}
          width={DOT}
          height={DOT}
          r={d.foot ? DOT / 4 : DOT / 2}
          color={overlay.outline}
          style="stroke"
          strokeWidth={2}
        />
      ))}
      {font
        ? dots.map((d) => (
            <Text
              key={d.n}
              x={d.x * width - font.measureText(String(d.n)).width / 2}
              y={d.y * height + type.footnote.fontSize / 3}
              text={String(d.n)}
              font={font}
              color={overlay.label}
            />
          ))
        : null}
      {Array.from({ length: figures }, (_, i) => (
        <Figure key={i} width={width} height={height} time={time} offset={i} />
      ))}
    </Canvas>
  );
}

function Figure({
  width,
  height,
  time,
  offset,
}: Pick<SceneProps, 'width' | 'height' | 'time'> & { offset: number }) {
  const path = useDerivedValue(() => figurePath(time.get(), width, height, offset));
  return (
    <>
      <Path path={path} color={overlay.outline} style="stroke" strokeWidth={8} />
      <Path path={path} color={overlay.sequenceLine.color} style="stroke" strokeWidth={4} />
    </>
  );
}
