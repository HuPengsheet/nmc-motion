import {useCurrentFrame} from 'remotion';
import {alpha, COLORS} from '../../theme';
import {StudioCamera} from '../../lib/StudioCamera';
import {box, mono, motion} from './motion';

export function TalkingHeadCard() {
  const f = useCurrentFrame();
  const enter = motion(f, 0, 18, true);
  const dock = motion(f, 90, 22);
  const descend = motion(f, 95, 17);
  const raise = motion(f, 630, 20);
  const center = motion(f, 634, 21);
  const width = 760 - 472 * dock + 232 * center;
  const height = 428 - 266 * dock + 130 * center;
  const clock = [Math.floor(f / 1800), Math.floor(f / 30) % 60, f % 30]
    .map(n => String(n).padStart(2, '0')).join(':');
  return <div style={{...box(1064 + 516 * dock - 880 * center, 204 + 664 * descend - 614 * raise, 760, 428),
    scale: `${width / 760 * (0.88 + 0.12 * enter)} ${height / 428 * (0.88 + 0.12 * enter)}`,
    transformOrigin: 'top left', opacity: Math.min(1, enter), overflow: 'hidden', borderRadius: 24,
    border: `2px solid ${alpha(COLORS.paper, .16)}`, boxShadow: `0 24px 62px ${alpha(COLORS.ink, .8)}`,
    boxSizing: 'border-box', background: COLORS.ink, fontFamily: mono}}>
    <StudioCamera docked={0.55} />
    <div style={{...box(28,24), fontSize: 24, fontWeight: 700, color: COLORS.accent}}>
      <span style={{opacity: .65 + .35 * Math.cos(f / 7)}}>●</span> REC
    </div>
    <div style={{position:'absolute', right:28, top:24,fontSize:24}}>{clock}</div>
    <div style={{position:'absolute', right:28, bottom:24, display:'flex', alignItems:'center', gap:4,height:42}}>
      {Array.from({length:18}, (_,i) => <i key={i} style={{width:5, borderRadius:4,
        height: 5 + (14 + 16 * Math.sin(Math.PI * i / 17)) * (.5 + .5 * Math.sin(f * .18 + i * 1.1)),
        background: [5,12,13].includes(i) ? COLORS.accent : COLORS.paper}}/>)}
    </div>
  </div>;
}
