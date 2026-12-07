import { Html5Audio, Sequence, staticFile } from 'remotion';
import { FEISHU_VIDEO_FRAMES, SHOTS } from './timeline';

const asset = (name: string) => staticFile(`feishu-ai-editing/audio/${name}`);
const gain = (dB: number) => 10 ** (dB / 20);
const effects = {
  whoosh: { frames: 11, src: asset('whoosh.wav'), volume: gain(-21) },
  shutter: { frames: 9, src: asset('shutter.wav'), volume: gain(-20) },
  pop: { frames: 4, src: asset('pop.wav'), volume: gain(-22) },
};
const seams = SHOTS.flatMap(({ transitionOut, nextCut }) => {
  if (!transitionOut || transitionOut.kind === 'none') return [];
  const effect = transitionOut.kind === 'chapter-shutter' ? effects.shutter : effects.whoosh;
  return [{ from: nextCut, effect }];
});
const pops = [6, 1506, 1861, 1946, 2101, 2264].map((from) => ({ from, effect: effects.pop }));

export function ContinuityAudio() {
  return <>
    <Sequence from={0} durationInFrames={FEISHU_VIDEO_FRAMES} name="Ambient bed">
      <Html5Audio src={asset('ambient-bed.m4a')} volume={gain(-29)} />
    </Sequence>
    {[...seams, ...pops].map(({ from, effect }) => (
      <Sequence from={from} key={from + effect.src} durationInFrames={effect.frames} name={effect.src.split('/').pop()}>
        <Html5Audio src={effect.src} volume={effect.volume} />
      </Sequence>
    ))}
  </>;
}
