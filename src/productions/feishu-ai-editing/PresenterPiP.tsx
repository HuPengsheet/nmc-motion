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

function StudioCamera({ docked }: { docked: number }) {
  const frame = useCurrentFrame();
  const breath = Math.sin(frame / 22);
  const seconds = Math.floor(frame / VIDEO.fps);
  const timecode = [Math.floor(seconds / 60), seconds % 60, frame % VIDEO.fps]
    .map((n) => String(n).padStart(2, '0')).join(':');
  const chrome = Math.max(0, 1 - docked / 0.35);
  return <div style={{
    position: 'absolute', inset: 0, color: COLORS.paper, fontFamily: FONT_STACK,
    background: `radial-gradient(ellipse at 47% 40%, ${alpha(COLORS.paper, 0.08)}, ${COLORS.ink} 74%)`,
  }}>
    <svg viewBox="0 0 480 500" style={{
      position: 'absolute', left: '50%', bottom: `${14 - docked * 18}%`, height: `${68 + 18 * docked}%`,
      translate: '-50% 0', scale: 1 + 0.004 * breath, transformOrigin: '50% 100%',
    }}>
      <defs>
        <linearGradient id="camera-jacket" x2="0.85" y2="1">
          <stop stopColor={COLORS.paper} stopOpacity={0.36} />
          <stop offset="1" stopColor={COLORS.ink} />
        </linearGradient>
        <linearGradient id="camera-profile" x2="1" y2="0.65">
          <stop stopColor={COLORS.canvas} stopOpacity={0.77} />
          <stop offset="1" stopColor={COLORS.paper} stopOpacity={0.24} />
        </linearGradient>
      </defs>
      <path fill="url(#camera-profile)" d="M201 237 Q207 265 186 280 Q239 330 288 276 Q271 262 278 238 Q239 270 201 237Z" />
      <path fill="url(#camera-profile)" d="M155 139 C147 67 179 27 240 27 C302 27 329 76 320 142 Q339 131 328 165 Q326 178 315 176 C302 224 271 253 241 254 C205 253 177 226 164 177 Q151 179 147 155 Q141 133 155 139Z" />
      <path fill={COLORS.ink} stroke={alpha(COLORS.paper, 0.22)} strokeWidth="2" d="M154 145 C136 71 158 22 208 18 Q247 -1 284 21 C325 30 339 76 320 145 L310 126 Q305 88 285 76 Q247 106 197 91 Q169 106 164 146Z" />
      <path fill="url(#camera-jacket)" stroke={alpha(COLORS.paper, 0.17)} strokeWidth="2" d="M187 275 Q239 326 285 275 L357 301 Q416 321 436 394 L459 482 Q240 513 21 482 L43 393 Q57 327 116 303Z" />
      <path fill={alpha(COLORS.ink, 0.52)} d="M186 275 Q239 324 286 275 L275 295 Q239 326 199 298Z" />
    </svg>
    {chrome > 0 && <div style={{ position: 'absolute', inset: '16% 35% 14%', opacity: chrome }}>
      {[0, 1, 2, 3].map((corner) => <i key={corner} style={{
        position: 'absolute', [corner % 2 ? 'right' : 'left']: 0, [corner < 2 ? 'top' : 'bottom']: 0,
        width: 24, height: 24, borderColor: alpha(COLORS.paper, 0.36), borderStyle: 'solid',
        borderWidth: [corner < 2 ? 2 : 0, corner % 2 ? 2 : 0, corner >= 2 ? 2 : 0, corner % 2 ? 0 : 2].map(n => n + 'px').join(' '),
      }} />)}
      <span style={{ position: 'absolute', right: 14, top: 9, fontSize: 15, fontWeight: 650, fontVariantNumeric: 'tabular-nums' }}>
        <b style={{ color: COLORS.accent }}>●</b> REC {timecode}
      </span>
      <span style={{ position: 'absolute', bottom: 12, left: '50%', translate: '-50% 0', borderRadius: 22,
        padding: '6px 17px', background: COLORS.ink, border: `1px solid ${alpha(COLORS.paper, 0.25)}`, fontSize: 17, whiteSpace: 'nowrap' }}>
        真人出镜位 · CAM A
      </span>
    </div>}
  </div>;
}

function PresenterSurface({ rect, tag, useRealRecording }: { rect: SharedRect; tag: string; useRealRecording: boolean }) {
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
        {useRealRecording ? <OffthreadVideo src={RECORDING} muted style={{
          width: '100%', height: `calc(100% + ${CAPTION_HEIGHT * (1 - docked)}px)`, objectFit: 'cover',
          scale: 1 + 0.52 * docked, transformOrigin: '50% 49%',
        }} /> : <StudioCamera docked={docked} />}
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
    render: (_, rect) => <PresenterSurface rect={rect} tag={tag} useRealRecording={useRealRecording} />,
  };
  const phase = moving ? age / (length - 1) : 1;
  // Clear the screen early when docking. Let the outgoing panel move first when expanding.
  const travel = toDock ? 1 - Math.pow(1 - phase, 1.65) : Math.pow(phase, 1.5);
  return <MagicMoveBridgeLayer bridges={[item]} length={moving ? length : 1} age={travel * (length - 1)} />;
}
