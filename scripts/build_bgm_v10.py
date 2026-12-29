"""Original V10 village suite. Run with Python, NumPy and SciPy, from any cwd."""
from pathlib import Path
from typing import NamedTuple

import numpy as np
from scipy.io import wavfile
from scipy import signal

OUT = Path(__file__).resolve().parents[1] / "public/assets/audio/v10"
SR = 32000
TAU = 2 * np.pi


class Score(NamedTuple):
    gong: int  # MIDI, centre of the pentatonic collection
    bpm: int
    lead: str
    bass: str
    melody: str
    picking: str


# One group per bar, one character per eighth. 5 = gong, 6 = shang,
# 7 = jue, 8 = zhi, 9 = yu. Dashes sustain, dots breathe. Picking
# numbers are intervals in scale steps from the moving bass.
SCORES = {
    "spring_rain": Score(62, 73, "dizi", "034043130430",
        ".7-86--- 5--.67-6 4-56-7-. 5---..34 "
        "6-89--87 8--76-5. .46-7-65 6----.68 "
        "7--86-76 5-.46--7 8-76--4. 5----...",
        "0..3.7.. 0.3...5. 0..5..73 .03.5..."),
    "summer_rush": Score(60, 99, "dizi", "3031430341303033",
        "3.56-8.7 6-53..56 8.87-65. 6---.356 "
        "7-9.87.6 8-65-3.. 5.67.865 3---..33 "
        "4-67-9.8 7.67-54. 6-8.9865 6--.8.76 "
        "5.35-6.7 8--76.53 6.58-76. 8---.65.",
        "0..35.3. 0.5..37. 0..30.53 .03..53."),
    "autumn_harvest": Score(60, 70, "erhu", "004310430430",
        "5---7-89 8----.75 4-57--65 3----... "
        "6--78-6. 5-79---8 7--65-4. 6----.38 "
        "7-58--97 9---8-76 8-76--3. 5-----..",
        "0357..53 0.357.85 03.5.73. 0..35..."),
    "winter_hearth": Score(65, 55, "xiao", "430401434034",
        ".4--53 3---.. 1-34-- 4----. "
        "..57-6 5--.34 6-5-3. 3---.. "
        "4--754 5--.31 3-54-- 4---..",
        "0...5. ..3... 0..7.. 0....."),
    "festival_joy": Score(62, 104, "dizi", "0304033014304300",
        "58.8756. 3.56-53. 5-78.987 9---.78. "
        "5.53.456 8-67-8.. 6.83.653 5---..35 "
        "6-68.989 7.54-57. 8-98.765 6---.356 "
        "9.87-54. 6.58.876 5-35.786 5---..3.",
        "0.3.53.5 0..53.75 0.5.3..7 03.53.5."),
    "storm_debate": Score(60, 96, "dizi", "4414341144131414",
        "..4.74.. 4-..54.3 .16-5.41 4---.... "
        ".38.68.6 7-.974.. 6.61..46 5-4.1-.. "
        "4.479-.. 9.87..47 6-16.54. 8-6..31. "
        "1.46-71. 4-.574.. 6.51.34. 4--.....",
        "0..30.3. 0.03..30 0..30..5 0.3.03.."),
    "famine_dusk": Score(62, 51, "xiao", "114131041431",
        "1---.. .4-31- 4--.53 1----. "
        "..36-- 5-4-1. 3---.5 4----. "
        ".16-54 4--.31 3-1-.. 1---..",
        "0..... ...5.. 0...3. ......"),
    "reform_dawn": Score(65, 76, "dizi", "013041304130",
        ".35-6-78 6--.56-3 5-68--76 5----.57 "
        "9--79-8. 6-7-5.46 8---6-35 5--.3.56 "
        "7-49--87 6-57-6.5 3-68--76 5----...",
        "0.35..73 0..537.. 03..57.8 0.3..5.."),
}


def pitch(base, degree):
    octave, i = divmod(degree - 5, 5)
    return 440 * 2 ** ((base + 12*octave + (0, 2, 4, 7, 9)[i] - 69) / 12)


def rise(t, seconds):
    return np.sin(np.clip(t / seconds, 0, 1) * np.pi / 2)**2


def instrument(kind, f, t, rng):
    tail = t[-1] - t
    if kind in ("qin", "sanxian", "zheng"):
        # Stiff string modes. Pluck point and bridge pickup create spectral
        # notches, with faster losses in the upper partials of the string.
        decay, point = {"qin": (1.12, .28), "sanxian": (.32, .13),
                        "zheng": (.72, .19)}[kind]
        point += rng.uniform(-.03, .03)
        y = np.zeros_like(t)
        for k in range(1, min(15, int(5500/f)+1)):
            amp = np.sin(np.pi*k*point)*np.sin(.24*k)/k**2
            mode = f*k*np.sqrt(1+.000085*k*k)
            y += amp * np.cos(TAU*mode*t) * np.exp(-t*(1/decay+.16*k*k))
        return y / np.sin(np.pi*point) * 4 * rise(t, .005)*rise(tail, .095)
    if kind in ("drum", "block", "gong", "bell"):
        ratios, decay = {"block": ((1, 1.58, 2.22), .043),
                         "drum": ((1, 1.49, 1.92), .135),
                         "gong": ((1, 1.44, 2.31), .51),
                         "bell": ((1, 2.02, 2.76), .76)}[kind]
        bend = .005 if kind == "drum" else .00045
        phase = TAU*f*(t + bend*(1-np.exp(-32*t)))
        return sum(np.sin(r*phase)*np.exp(-t*r/decay)/r**2
                   for r in ratios)*rise(t, .003)*rise(tail, .04)
    bowed = kind in ("erhu", "bass")
    vib = np.sin(TAU*rng.uniform(4.3, 5.35)*t)*rise(t, .38)
    contour = 1 - (.038 if bowed else .015)*np.exp(-t/.046)
    phase = TAU*f*np.cumsum(contour + (.0048 if bowed else .0026)*vib)/SR
    weights = {"erhu": (.52,.30,.13,.08), "bass": (.39,.19,.075,.035),
               "dizi": (.21,.09,.038,.014), "xiao": (.11,.046,.012,.005)}
    tone = np.sin(phase) + sum(a*np.sin(i*phase+.32*i)
                               for i, a in enumerate(weights[kind], 2))
    air = signal.sosfilt(AIR, rng.standard_normal(len(t)))
    tone *= .94 + .05*np.sin(TAU*.81*t) + .03*vib
    tone += air*((.023 if bowed else .085)+.11*np.exp(-18*t))
    attack = {"bass": .55, "erhu": .115, "xiao": .145, "dizi": .068}[kind]
    return tone*rise(t, min(attack,t[-1]*.36))*rise(tail,min(attack*1.8,t[-1]*.42))


AIR = signal.butter(2, [620, 2470], 'bandpass', fs=SR, output='sos')


def render(name, score):
    rng = np.random.default_rng(1957 + score.bpm)
    bars, patterns = score.melody.split(), score.picking.split()
    width = len(bars[0])
    assert len(bars) == len(score.bass) and all(len(b) == width for b in bars+patterns)
    step = 30/score.bpm
    n = round(len(bars)*width*step*SR)
    mix = np.zeros((n, 2))

    def play(at, voice, frequency, seconds, level, pan):
        start = round((at*step+rng.uniform(.002,.014))*SR) % n
        y = instrument(voice, frequency, np.arange(round(seconds*SR))/SR, rng)
        stereo = y[:, None] * (level*rng.uniform(.93,1.06)*np.sqrt([1-pan,1+pan]))
        # Fold complete releases across the bar line, including bow swells.
        first = min(len(y), n-start)
        mix[start:start+first] += stereo[:first]
        mix[:len(y)-first] += stereo[first:]

    def note(at, voice, degree, *args):
        play(at, voice, pitch(score.gong, degree), *args)

    storm = name == "storm_debate"
    lively = name in ("summer_rush", "festival_joy", "storm_debate")
    for i, bar in enumerate(bars):
        start = i*width
        root = int(score.bass[i])
        dynamic = (1, .94, 1.09, .88)[i%4] * (1.09 if 4 <= i < 8 else 1)
        note(start, "bass", root-5, (width+2)*step, .44 if storm else .31, -.09)
        note(start+.24, "bass", root-2, (width+1.5)*step, .19, .28)
        for j, digit in enumerate(bar):
            if not digit.isdigit():
                continue
            length = 1
            while j+length < width and bar[j+length] == "-":
                length += 1
            degree = int(digit)
            gain = dynamic*(.68 if length == 1 else .78)
            if length >= 3 and i%3 == 1 and score.lead != "xiao":
                note(start+j-.27, score.lead, degree-1, .31*step, .48, .09)
            note(start+j, score.lead, degree, (length-(.23 if storm else .04))*step,
                 gain, .09)
        string = "sanxian" if lively else "qin" if width == 6 else "zheng"
        for j, digit in enumerate(patterns[i%len(patterns)]):
            if digit.isdigit():
                note(start+j, string, root+int(digit)-(5 if storm else 0),
                     1.2 if lively else 3, (.42 if j else .55)*dynamic, -.36+.06*(j%3))
        # Answer the soloist in the gaps, moving the response across the valley.
        if i%4 == 3:
            answer = "xiao" if score.lead == "erhu" else "erhu"
            note(start+width-3, answer, int(score.bass[(i+1)%len(bars)])+3,
                 3.7*step, .31 if not storm else .45, .39)
        if lively:
            for j in ([0,3,6] if storm else [0,4]):
                play(start+j, "drum", 94 if storm else 126, .67, .47 if storm else .3, -.07)
            for j in ([2,5,7] if i%2 else [2,6]):
                play(start+j, "block", 530 if storm else 735+28*j, .24, .18, .35)
            if name == "festival_joy" and i%4 == 0:
                play(start, "gong", 412, 2, .21, -.33)
        if name in ("spring_rain", "reform_dawn") and i%4 in (0,2):
            note(start+5.5, "bell", root+8, 2.6, .126, .48)

    # Circular room response and zero-phase filtering preserve the full decay
    # at the loop boundary. No silence or synthetic fade at the repeat.
    t = np.arange(2*SR)/SR
    mono = mix.mean(axis=1)
    for ch in range(2):
        ir = rng.standard_normal(len(t))*np.exp(-3.7*t)*rise(t-.025,.058)
        wet = signal.fftconvolve(mono, ir*(.20/np.linalg.norm(ir)))
        mix[:,ch] += wet[:n]
        mix[:len(wet)-n,ch] += wet[n:]
    sos = signal.butter(6, [46, 2650], 'bandpass', fs=SR, output='sos')
    loop = signal.sosfiltfilt(sos, np.pad(mix, ((SR,SR),(0,0)), mode="wrap"), axis=0)[SR:-SR]
    loop *= 10**(-24.9/20)/np.sqrt(np.mean(loop**2))
    if not np.isfinite(loop).all() or np.abs(loop).max() > .42:
        raise ValueError(f"{name}: invalid mix or excessive peak")
    pcm = np.rint(loop*32768).astype("<i2")
    delta = np.abs(np.diff(pcm.astype(int), axis=0)).max(axis=1)
    cut = np.flatnonzero(delta <= 2)
    if not len(cut):
        raise ValueError(f"{name}: no stationary stereo cut")
    return np.roll(pcm, -int(cut[0]+1), axis=0)


def verify(path):
    rate, pcm = wavfile.read(path)
    assert rate == SR and pcm.dtype == np.int16 and pcm.shape[1:] == (2,)
    duration = len(pcm)/rate
    x = pcm.astype(float)/32768
    rms = 10*np.log10(np.mean(x*x))
    peak = np.max(np.abs(x))
    power = np.abs(np.fft.rfft(x, axis=0))**2
    power[1:(len(x)+1)//2] *= 2
    hf = 10*np.log10(power[np.fft.rfftfreq(len(x), 1/rate) >= 4000].sum()/power.sum())
    seam = np.abs(pcm[0].astype(int)-pcm[-1])
    print(f"{path.stem}: {duration:.3f}s {rate}Hz stereo PCM16 RMS {rms:.3f} dBFS "
          f"peak {peak:.5f} >=4kHz {hf:.2f} dB seam {seam[0]}/{seam[1]} LSB", flush=True)
    assert 36 <= duration <= 44 and -26 <= rms <= -23.5 and peak <= .42
    assert hf <= -35 and seam.max() <= 2


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for name, score in SCORES.items():
        path = OUT / f"bgm_{name}.wav"
        wavfile.write(path, SR, render(name, score))
        verify(path)
