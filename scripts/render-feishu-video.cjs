const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { bundle } = require('@remotion/bundler');
const { renderFrames, selectComposition } = require('@remotion/renderer');
const esbuild = require('esbuild');

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'out');
const id = 'FeishuAiEditingVideo';
const inputProps = { useRealRecording: false };

async function main() {
  fs.mkdirSync(output, { recursive: true });
  const work = fs.mkdtempSync(path.join(output, '.feishu-'));
  try {
    // Use precisely the same edit and gain values as the Studio composition.
    const cueModule = path.join(work, 'cues.cjs');
    esbuild.buildSync({
      entryPoints: [path.join(root, 'src/productions/feishu-ai-editing/audioCues.ts')],
      platform: 'node', bundle: true, packages: 'external', outfile: cueModule,
    });
    const { audioFps, audioCues, ambient } = require(cueModule);
    const duration = ambient.frames / audioFps;
    const sampleRate = 48000;
    const samples = frames => Math.round(frames * sampleRate / audioFps);
    const filters = audioCues.map(({ from, frames, db }, i) =>
      `[${i}:a]aresample=${sampleRate},atrim=end_sample=${samples(frames)},asetpts=PTS-STARTPTS,` +
      `volume=${db}dB,adelay=${samples(from)}S|${samples(from)}S,apad[a${i}]`);
    const inputs = audioCues.map((_, i) => `[a${i}]`).join('');
    // All padded inputs stay active. Undo legacy amix averaging with a constant gain.
    filters.push(`${inputs}amix=inputs=${audioCues.length},volume=${audioCues.length},atrim=end_sample=${samples(ambient.frames)}[mix]`);
    const audio = path.join(work, 'mixed.m4a');
    const ffmpeg = args => execFileSync('ffmpeg', ['-nostdin', '-loglevel', 'error', ...args], { stdio: 'inherit' });
    ffmpeg([
      ...audioCues.flatMap(({ file }) => ['-i', path.join(root, 'public/feishu-ai-editing/audio', file)]),
      '-filter_complex', filters.join(';'), '-map', '[mix]', '-c:a', 'aac', '-b:a', '192k', audio,
    ]);
    console.log(`Mixed ${audioCues.length} tracks over ${duration.toFixed(3)} seconds.`);
    if (process.argv.includes('--check-audio-only')) return;

    const serveUrl = await bundle({ entryPoint: path.join(root, 'src/index.ts'), outDir: path.join(work, 'bundle') });
    const composition = await selectComposition({ id, serveUrl, inputProps });
    if (composition.durationInFrames !== ambient.frames || composition.fps !== audioFps) {
      throw new Error('Composition timing differs from the audio edit.');
    }
    const framesDir = path.join(work, 'frames');
    await renderFrames({
      serveUrl, composition, inputProps, outputDir: framesDir, imageFormat: 'jpeg', jpegQuality: 88,
      scale: 2 / 3, concurrency: 8, muted: true, onStart: () => {},
      onFrameUpdate: n => { if (n % 300 === 0) console.log(`Rendered ${n}/${ambient.frames}`); },
    });
    const frames = fs.readdirSync(framesDir).filter(file => file.endsWith('.jpeg'));
    if (frames.length !== ambient.frames) throw new Error(`Incomplete image sequence: ${frames.length} frames`);
    const video = path.join(work, id + '.mp4');
    ffmpeg(['-framerate', String(audioFps), '-pattern_type', 'glob', '-i', path.join(framesDir, '*.jpeg'),
      '-i', audio, '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-pix_fmt', 'yuv420p',
      '-crf', '19', '-c:a', 'copy', '-movflags', '+faststart', video]);
    fs.renameSync(video, path.join(output, id + '.mp4'));
  } finally {
    fs.rmSync(work, { recursive: true, force: true });
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
