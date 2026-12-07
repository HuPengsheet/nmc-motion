"""Regenerate the four 48 kHz production assets with NumPy, SciPy and FFmpeg."""
from pathlib import Path
import subprocess

import numpy as np
from scipy.io.wavfile import write
from scipy.signal import butter, sosfilt

ROOT = Path(__file__).resolve().parents[3]
OUT = ROOT / "public/feishu-ai-editing/audio"
RATE = 48000
RNG = np.random.default_rng(1839)
VOICE_RMS = 10 ** (-19.6 / 20)


def time(seconds):
    return np.arange(round(RATE * seconds)) / RATE


def air(t, low, high):
    noise = RNG.standard_normal(len(t))
    return sosfilt(butter(3, [low, high], btype="bandpass", fs=RATE, output="sos"), noise)


def pcm(stereo):
    stereo = np.column_stack(stereo)
    gain = VOICE_RMS / np.sqrt(np.mean(stereo ** 2))
    return np.round(stereo * gain * 32767).astype("<i2")


def sweep(t, side):
    phase = t / t[-1]
    envelope = np.sin(np.pi * phase) ** 2
    warm = air(t, 330, 1050)
    bright = air(t, 1050, 2800)
    return envelope * ((1 - phase) * warm + phase * bright) * (0.95 + side * (phase - 0.5))


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    t = time(0.35)
    write(OUT / "whoosh.wav", RATE, pcm([sweep(t, -0.18), sweep(t, 0.18)]))
    t = time(0.30)
    env = (1 - np.exp(-t / 0.006)) * np.exp(-t / 0.044) * np.sin(np.pi * (1 - t / t[-1]) / 2) ** 2
    tap = env * (np.sin(2*np.pi*248*t) + 0.26*np.sin(2*np.pi*496*t))
    write(OUT / "shutter.wav", RATE, pcm([tap + 0.32*sweep(t, side) for side in [-0.1, 0.1]]))
    t = time(0.12)
    env = np.sin(np.pi * t / t[-1]) ** 1.6 * np.exp(-t / 0.027)
    pop = env * np.sin(2*np.pi*(670*t - 1280*t*t))
    write(OUT / "pop.wav", RATE, pcm([pop, pop]))

    t = time(127)
    phase = np.mod(t, 1.6)
    pulse = (1 - np.exp(-phase / 0.1)) * np.exp(-phase / 0.32)
    fade = np.sin(np.pi / 2 * np.clip(t / 1.5, 0, 1)) ** 2
    fade *= np.sin(np.pi / 2 * np.clip((127 - t) / 2.5, 0, 1)) ** 2
    channels = []
    for side in [-1, 1]:
        pad = (0.56 + 0.07*np.sin(2*np.pi*t/17)) * np.sin(2*np.pi*220*t)
        pad += 0.30 * np.sin(2*np.pi*329.63*t + side*0.25)
        pad += (0.13 + 0.06*np.cos(2*np.pi*t/23)) * np.sin(2*np.pi*440*t + side*0.33)
        channels.append(fade * (pad + 0.26*pulse*np.sin(2*np.pi*164.81*t)))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(RATE),
                    "-ac", "2", "-i", "-", "-c:a", "aac", "-b:a", "160k",
                    str(OUT / "ambient-bed.m4a")], input=pcm(channels).tobytes(), check=True)


if __name__ == "__main__":
    main()
