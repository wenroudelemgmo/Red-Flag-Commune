"""Render the original 12-bar village loop offline with NumPy and SciPy."""
from pathlib import Path

import numpy as np
from scipy import signal
from scipy.io import wavfile

OUT = Path(__file__).resolve().parents[1] / "public/assets/audio/v6/bgm_guangxi_village.wav"
SR, BEAT = 44100, .875
N, OVERLAP = 42 * SR, 2 * SR
TAU = 2 * np.pi


def hz(note):
    return 440 * 2 ** ((note - 69) / 12)


def swell(t, length):
    return np.sin(np.clip(t / length, 0, 1) * np.pi / 2) ** 2


def pluck(f, t, rng):
    # Karplus–Strong string. Interpolate neighbouring delays for accurate tuning.
    period = SR / f
    delay = int(period) - 1
    frac = period - delay - 1
    feedback = np.convolve([.22, .56, .22], [1 - frac, frac])
    loss = np.exp(-1 / (.82 * f))
    seed = rng.standard_normal(delay)
    seed = np.cumsum(seed - seed.mean())
    seed -= seed.mean()
    seed /= np.max(np.abs(seed))
    # One delay line traversal at a time, with frequency-dependent damping.
    string = np.zeros(len(t) + delay + 4)
    string[:delay] = seed
    for i in range(0, len(t) - delay, delay):
        string[i+delay:i+2*delay+3] += loss * np.convolve(string[i:i+delay], feedback)
    body = .55 * np.sin(TAU * f * t) * np.exp(-1.5 * t)
    return (string[:len(t)] + body) * swell(t, .009) * swell(t[-1] - t, .32)


def flute(f, t, rng):
    vibrato = np.sin(TAU * rng.uniform(4.4, 5.1) * t) * swell(t, .52)
    pitch = 1 - .012 * np.exp(-t / .048) + .0028 * vibrato
    phase = TAU * f * np.cumsum(pitch) / SR
    air = signal.sosfilt(signal.butter(2, [650, 2300], 'bandpass', fs=SR, output='sos'),
                         rng.standard_normal(len(t)))
    tone = np.sin(phase) + .17 * np.sin(2 * phase + .3) + .065 * np.sin(3 * phase)
    breath = .93 + .05 * np.sin(TAU * .83 * t) + .02 * vibrato
    return (tone * breath + (.055 + .12 * np.exp(-12*t)) * air) * swell(t, .115) * swell(t[-1]-t, .23)


def bow(f, t):
    phase = TAU * f * t + .28 * np.sin(TAU * .57 * t)
    tone = np.sin(phase) + .30 * np.sin(2*phase) + .14 * np.sin(3*phase)
    return tone * swell(t, 1.24) * swell(t[-1]-t, 1.55)


# Beat, MIDI pitch, held beats, intensity. Four bars each of A, B and A'.
MELODY = [
    (1, 66, 1.42, .88), (2.5, 69, .65, .77), (3.2, 64, 2.1, .85),
    (6, 62, 1.65, .74), (9, 64, .78, .72), (9.8, 66, 1.8, .86),
    (12, 59, .88, .69), (13, 62, 1.94, .8),
    (16.6, 69, 1.24, .85), (18, 71, 1.83, .91), (20, 69, .68, .73),
    (20.75, 66, 1.58, .83), (24, 64, .84, .77), (25, 69, 1.53, .84),
    (26.6, 66, .62, .73), (27.3, 64, 2.72, .8),
    (32.5, 66, 1.41, .82), (34, 69, .7, .73), (34.75, 64, 1.63, .81),
    (36.5, 62, 1.8, .75), (40, 59, 1.16, .68), (41.25, 64, .75, .72),
    (42.1, 66, .85, .76), (43.1, 62, 2.88, .78),
]


def render():
    rng = np.random.default_rng(195709)
    mix = np.zeros((N + OVERLAP, 2))

    def place(beat, voice, level, pan):
        start = round(beat * BEAT * SR)
        count = min(len(voice), len(mix) - start)
        mix[start:start+count] += level * voice[:count, None] * np.sqrt([1-pan, 1+pan])

    for beat, note, duration, level in MELODY:
        t = np.arange(round(duration * BEAT * SR)) / SR
        place(beat, flute(hz(note), t, rng), level, .11)

    chords = [(50,57,66), (45,52,62), (47,54,64), (50,57,66),
              (47,54,62), (42,54,62), (45,52,59), (45,57,64),
              (50,57,66), (47,54,62), (45,52,64), (50,57,62)]
    for bar, (root, middle, top) in enumerate(chords):
        t = np.arange(round(5.6 * BEAT * SR)) / SR
        place(4*bar, bow(hz(root-12), t), .28, -.05)
        place(4*bar+.12, bow(hz(middle-12), t), .125, .24)
        offsets = [(0, .73, 2.53), (0, 1.48, 3.04), (0, .52, 1.45)][bar % 3]
        for j, note in enumerate((root, middle, top)):
            if j == 2 and bar in (1, 5, 11):
                continue
            t = np.arange(3 * SR) / SR
            beat = 4*bar + offsets[j] + rng.uniform(.01, .045)
            place(beat, pluck(hz(note), t, rng), (.69-.09*j)*rng.uniform(.88, 1.08), -.32+.09*j)

    # Diffuse stereo reflections, then roll off the top before joining the tails.
    dry = mix.copy()
    t = np.arange(2 * SR) / SR
    for channel in range(2):
        ir = rng.standard_normal(len(t)) * np.exp(-4.2*t) * swell(t-.024, .06)
        ir *= .17 / np.linalg.norm(ir)
        mix[:, channel] += signal.fftconvolve(dry.mean(axis=1), ir)[:len(mix)]
    for cutoff, mode in [(45, 'highpass'), (2550, 'lowpass')]:
        sos = signal.butter(6, cutoff, mode, fs=SR, output='sos')
        mix = signal.sosfiltfilt(sos, mix, axis=0)
    angle = np.linspace(0, np.pi/2, OVERLAP)[:, None]
    mix[:OVERLAP] = mix[N:] * np.cos(angle) + mix[:OVERLAP] * np.sin(angle)
    loop = mix[:N]
    loop *= 10**(-25/20) / np.sqrt(np.mean(loop**2))
    if np.max(np.abs(loop)) > .35:
        raise ValueError("Peak exceeds delivery limit")
    pcm = np.rint(loop * 32768).astype('<i2')
    # Cut at a naturally stationary stereo sample inside the overlap.
    delta = np.abs(np.diff(pcm[:OVERLAP].astype(int), axis=0)).max(axis=1)
    return np.roll(pcm, -int(delta.argmin()+1), axis=0)


def verify():
    rate, pcm = wavfile.read(OUT)
    assert rate == SR and pcm.shape == (N, 2) and pcm.dtype == np.int16
    x = pcm.astype(float) / 32768
    rms = 10*np.log10(np.mean(x*x))
    peak = np.abs(x).max()
    power = np.abs(np.fft.rfft(x, axis=0))**2
    power[1:-1] *= 2
    hf = 10*np.log10(power[np.fft.rfftfreq(N, 1/SR) >= 4000].sum()/power.sum())
    seam = np.abs(x[0]-x[-1])
    print(f"{len(x)/rate:.6f} s, {rate} Hz, {pcm.shape[1]} channels, {pcm.dtype}")
    print(f"RMS {rms:.8f} dBFS, peak {peak:.10f}, >=4 kHz {hf:.8f} dB")
    print("Seam L/R (LSB):", seam*32768)
    assert -26 <= rms <= -24 and peak <= .35 and hf <= -35 and seam.max() <= 2/32768


if __name__ == '__main__':
    wavfile.write(OUT, SR, render())
    verify()
