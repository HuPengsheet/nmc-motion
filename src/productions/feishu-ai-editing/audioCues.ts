import { VIDEO } from '../../theme';
import { FEISHU_VIDEO_FRAMES, SHOTS } from './timeline';

export const audioFps = VIDEO.fps;
export const ambient = { file: 'ambient-bed.m4a', db: -29, from: 0, frames: FEISHU_VIDEO_FRAMES };
const whoosh = { file: 'whoosh.wav', db: -21, frames: 11 };
const shutter = { file: 'shutter.wav', db: -20, frames: 9 };
const seams = SHOTS.flatMap(({ transitionOut, nextCut }) => {
  if (!transitionOut || transitionOut.kind === 'none') return [];
  return [{ from: nextCut, ...(transitionOut.kind === 'chapter-shutter' ? shutter : whoosh) }];
});
const pops = [6, 1506, 1682, 1861, 1949, 2004, 2104, 2267, 2330].map(from => ({ from, file: 'pop.wav', db: -22, frames: 4 }));
export const audioCues = [ambient, ...seams, ...pops];
