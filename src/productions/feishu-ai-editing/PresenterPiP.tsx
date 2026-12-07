import { OffthreadVideo, useCurrentFrame } from 'remotion';
import { MagicMoveBridgeLayer, type SharedBridgeItem, type SharedRect } from '../../lib/SharedElements';
import { SHADOW_TILE } from '../../lib/tactile';
import { alpha, COLORS, FONT_STACK, VIDEO } from '../../theme';
import { CAPTION_HEIGHT } from './CaptionBand';
import { RECORDING } from './RealTalkingHead';
import { CHAPTERS, SHOTS } from './timeline';

const full: SharedRect = { x: 0, y: 0, width: VIDEO.width, height: VIDEO.height - CAPTION_HEIGHT, borderRadius: 0 };
const dock: SharedRect = { x: 1612, y: 796, width: 276, height: 162, borderRadius: 24 };
const tags = ['开场', '01 粗剪', '02 动效', '03 讲解动画', '收尾'];
const cameraShots = new Set(['intro-camera', 'rough-cut-camera', 'rough-cut-result', 'motion-camera', 'motion-overlays', 'explainer-camera']);

// An explicit alpha mask keeps Chromium's rounded video corners consistent when
// a rendering tab seeks directly to a docked frame or arrives there from fullscreen.
function roundedMask(width: number, height: number, radius: number) {
  if (radius === 0) return undefined;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" rx="${radius}" fill="${COLORS.paper}"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

function PresenterSurface({ rect, tag }: { rect: SharedRect; tag: string }) {
  const docked = (full.width - rect.width) / (full.width - dock.width);
  const border = 6 * docked;
  const radius = rect.borderRadius ?? 0;
  return <>
    <div style={{ position: 'absolute', inset: 0, borderRadius: radius, boxShadow: docked > 0 ? SHADOW_TILE : undefined }} />
    <div data-presenter-pip={docked > 0 ? '' : undefined} style={{
      position: 'absolute', inset: 0, overflow: 'hidden', background: COLORS.paper,
      maskImage: roundedMask(rect.width, rect.height, radius), maskSize: '100% 100%',
    }}>
      <div style={{
        position: 'absolute', inset: border, overflow: 'hidden',
        maskImage: roundedMask(rect.width - 2 * border, rect.height - 2 * border, Math.max(0, radius - border)),
        maskSize: '100% 100%', background: COLORS.ink,
      }}>
        <OffthreadVideo src={RECORDING} muted style={{
          width: '100%', height: `calc(100% + ${CAPTION_HEIGHT * (1 - docked)}px)`, objectFit: 'cover',
          scale: 1 + 0.52 * docked, transformOrigin: '50% 49%',
        }} />
        <div style={{
          position: 'absolute', bottom: 7, left: 8, display: 'flex', alignItems: 'center', gap: 6,
          padding: '3px 9px', borderRadius: 16, font: `700 15px/20px ${FONT_STACK}`,
          color: COLORS.paper, background: alpha(COLORS.ink, 0.9), opacity: Math.max(0, (docked - 0.72) / 0.28),
        }}>
          <i style={{ width: 7, height: 7, borderRadius: '50%', background: COLORS.accent }} />
          {tag}
        </div>
      </div>
    </div>
  </>;
}

/** One untrimmed, muted decoder on the global clock, including the flight frames. */
export function PresenterPiP() {
  const frame = useCurrentFrame();
  const index = SHOTS.findIndex(({ nextCut }) => frame < nextCut);
  const shot = SHOTS[index];
  const previous = SHOTS[index - 1];
  const toDock = !cameraShots.has(shot.id);
  const fromDock = previous ? !cameraShots.has(previous.id) : toDock;
  const length = previous?.transitionOut?.durationInFrames ?? 0;
  const age = frame - shot.startFrame;
  const shutter = previous?.transitionOut?.kind === 'chapter-shutter';
  const moving = fromDock !== toDock && age < length && !shutter;
  const settled = shutter && age < length / 2 ? fromDock : toDock;
  const tag = tags[CHAPTERS.filter(({ start }) => frame >= start + (start > 0 ? 6 : 0)).length - 1];
  const item: SharedBridgeItem = {
    fromId: 'presenter', toId: 'presenter',
    from: (moving ? fromDock : settled) ? dock : full, to: (moving ? toDock : settled) ? dock : full,
    render: (_, rect) => <PresenterSurface rect={rect} tag={tag} />,
  };
  const phase = moving ? age / (length - 1) : 1;
  // Clear the screen early when docking. Let the outgoing panel move first when expanding.
  const travel = toDock ? 1 - Math.pow(1 - phase, 1.65) : Math.pow(phase, 1.5);
  return <MagicMoveBridgeLayer bridges={[item]} length={moving ? length : 1} age={travel * (length - 1)} />;
}
