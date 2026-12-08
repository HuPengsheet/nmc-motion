import { Html5Audio, Sequence, staticFile } from 'remotion';
import { audioCues } from './audioCues';

export function ContinuityAudio() {
  return <>{audioCues.map(({ from, frames, file, db }) => (
    <Sequence from={from} key={from + file} durationInFrames={frames} name={file}>
      <Html5Audio src={staticFile(`feishu-ai-editing/audio/${file}`)} volume={10 ** (db / 20)} />
    </Sequence>
  ))}</>;
}
