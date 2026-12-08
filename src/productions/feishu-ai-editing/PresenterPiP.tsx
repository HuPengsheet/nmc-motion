import { StudioCamera } from '../../lib/StudioCamera';
import { MONITOR_INNER_RECT } from '../../templates/motion-desk/layout';
import { speakerFraming } from '../../templates/motion-desk/timeline';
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
const fullShots = new Set(['intro-camera', 'rough-cut-camera', 'rough-cut-result', 'motion-camera', 'explainer-camera']);

const poses = { full, monitor: MONITOR_INNER_RECT, dock };
const poseFor = (id: string) => id === 'motion-desk' ? 'monitor' : fullShots.has(id) ? 'full' : 'dock';

// An explicit alpha mask keeps Chromium's rounded video corners consistent when
// a rendering tab seeks directly to a docked frame or arrives there from fullscreen.
function roundedMask(width: number, height: number, radius: number) {
  if (radius === 0) return undefined;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" rx="${radius}" fill="${COLORS.paper}"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

function PresenterSurface({ rect, tag, monitor, useRealRecording }: { monitor: number; rect: SharedRect; tag: string; useRealRecording: boolean }) {
  const frame = useCurrentFrame();
  const docked = Math.max(0, (full.width - rect.width - monitor * (full.width - MONITOR_INNER_RECT.width)) / (full.width - dock.width));
  const framing = speakerFraming(frame - 1682);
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
        <div style={{ position: 'absolute', inset: 0, scale: 1 + monitor * (framing.scale - 1),
          translate: monitor ? `${framing.x * monitor}px 0` : undefined }}>
        {useRealRecording ? <OffthreadVideo src={RECORDING} muted style={{
          width: '100%', height: `calc(100% + ${CAPTION_HEIGHT * (1 - docked)}px)`, objectFit: 'cover',
          scale: 1 + 0.52 * docked, transformOrigin: '50% 49%',
        }} /> : <StudioCamera docked={docked} monitor={monitor} />}
        </div>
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
export function PresenterPiP({ useRealRecording }: { useRealRecording: boolean }) {
  const frame = useCurrentFrame();
  const index = SHOTS.findIndex(({ nextCut }) => frame < nextCut);
  const shot = SHOTS[index];
  const previous = SHOTS[index - 1];
  const toPose = poseFor(shot.id);
  const fromPose = previous ? poseFor(previous.id) : toPose;
  const length = previous?.transitionOut?.durationInFrames ?? 0;
  const age = frame - shot.startFrame;
  const shutter = previous?.transitionOut?.kind === 'chapter-shutter';
  const moving = fromPose !== toPose && age < length && !shutter;
  const settled = shutter && age < length / 2 ? fromPose : toPose;
  const tag = tags[CHAPTERS.filter(({ start }) => frame >= start + (start > 0 ? 6 : 0)).length - 1];
  const item: SharedBridgeItem = {
    fromId: 'presenter', toId: 'presenter',
    from: poses[moving ? fromPose : settled], to: poses[moving ? toPose : settled],
    render: (p, rect) => <PresenterSurface monitor={(moving ? Number(fromPose === 'monitor') * (1 - p) + Number(toPose === 'monitor') * p : Number(settled === 'monitor'))} rect={rect} tag={tag} useRealRecording={useRealRecording} />,
  };
  const phase = moving ? age / (length - 1) : 1;
  // Clear the screen early when docking. Let the outgoing panel move first when expanding.
  const travel = toPose === 'dock' ? 1 - Math.pow(1 - phase, 1.65) : Math.pow(phase, 1.5);
  return <MagicMoveBridgeLayer bridges={[item]} length={moving ? length : 1} age={travel * (length - 1)} />;
}
