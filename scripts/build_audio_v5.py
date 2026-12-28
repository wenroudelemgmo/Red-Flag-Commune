"""Deterministic offline village sound bank. Run with Python, NumPy and SciPy."""
from pathlib import Path
import wave

import numpy as np
from scipy import signal
from scipy.ndimage import gaussian_filter1d

RATE = 44100
TAU = 2 * np.pi
OUT = Path(__file__).resolve().parents[1] / "public/assets/audio"
random = np.random.default_rng(195812)
uniform = random.uniform


def clock(seconds):
    return np.arange(round(seconds * RATE)) / RATE


def filtered(x, band, kind="bandpass", order=3):
    return signal.sosfilt(signal.butter(order, band, kind, fs=RATE, output="sos"), x, axis=0)


def noise(t, low, high):
    x = filtered(random.standard_normal(len(t)), (low, high))
    return x / np.std(x)


def motion(t, speed):
    knots = np.arange(int(t[-1] * speed) + 2)
    return np.interp(t * speed, knots, uniform(-1, 1, len(knots)))


def env(t, attack, decay):
    return -np.expm1(-t / attack) * np.exp(-t / decay)


def modes(t, bank, attack=.0007):
    """Impulse response of damped modes specified as Hz, amplitude, decay time."""
    return sum(a * np.sin(TAU * f * t) * env(t, attack, d) for f, a, d in bank)


def glide(t, end, excursion, decay):
    return np.sin(TAU * (end * t - excursion * decay * np.expm1(-t / decay)))


def add(x, at, y, pan=0):
    i = round(at * RATE)
    y = y[:len(x) - i]
    if x.ndim == 2:
        y = y[:, None] * np.sqrt([1 - pan, 1 + pan])
    x[i:i + len(y)] += y


def room(x, decay, wet):
    # Early timber reflections followed by a diffuse, increasingly dark field.
    t = clock(5 * decay)
    ir = noise(t, 110, 2300) * env(t, .019, decay)
    ir /= np.linalg.norm(ir)
    for delay, level in [(.009, .72), (.0163, -.5), (.027, .34)]:
        ir[round(delay * RATE)] += level
    return x + wet * signal.fftconvolve(x, ir)[:len(x)]


def abacus():
    t = clock(.16)
    x = .055 * noise(t, 430, 1450) * env(t, .002, .008)
    for at, scale, ratio in [(.006, .81, 1.024), (.022, 1, 1)]:
        bead = modes(t, [(380*ratio, .86, .018), (920*ratio, .67, .014),
                         (1650*ratio, .46, .009), (2530*ratio, .19, .004)], .00028)
        add(x, at, scale * (bead + .21 * noise(t, 800, 3200) * env(t, .0002, .002)))
    add(x, .023, modes(t, [(178, .42, .031), (270, .19, .022)]))
    return room(x, .024, .09)


def paper():
    t = clock(.28)
    center = np.interp(t, [0, .045, .119, .209, .28], [450, 590, 1300, 840, 700])
    # Interpolate between overlapping fibre bands as the sheet bends and lands.
    grain = sum(noise(t, f*.65, f*1.42) * np.exp(-4*np.log(center/f)**2)
                for f in (450, 750, 1300, 1950))
    shape = np.interp(t, [0, .036, .058, .116, .182, .219, .28], [0, .55, .26, 1, .3, .78, 0])
    x = grain * shape * (1 + .32*motion(t, 175))
    for at in uniform(.015, .244, 64):
        u = clock(.009)
        add(x, at, uniform(.15, .8)*noise(u, 900, 3100)*env(u, .0003, .002))
    add(x, .207, .58*noise(t, 150, 480)*env(t, .004, .032))
    return room(x, .026, .08)


def stamp():
    t = clock(.26)
    x = glide(t, 48, 62, .032)*env(t, .0018, .061)
    x += .34*noise(t, 350, 1850)*env(t, .0006, .004)
    add(x, .005, modes(t, [(136, .45, .054), (224, .28, .036), (474, .19, .019)]))
    add(x, .029, .13*noise(t, 120, 680)*env(t, .002, .019))
    return room(x, .042, .14)


def bell():
    t = clock(1.15)
    x = modes(t, [(520, 1, .37), (522.6, .22, .32), (779, .24, .25),
                  (1051, .35, .28), (1396, .18, .17), (2147, .11, .095),
                  (268, .18, .29)], .003)
    return room(x + .12*noise(t, 500, 2100)*env(t, .001, .009), .11, .16)


def harvest():
    t = clock(1.35)
    x = np.zeros_like(t)
    for at, f, level in zip([0, .163, .344, .574], [293.665, 369.994, 440, 587.33],
                            [.9, .76, .83, 1]):
        bar = modes(t, [(f, 1, .168), (f*3.96, .25, .043), (f*2.02, .17, .08)], .0016)
        tube = modes(t, [(f*.998, .48, .208), (f*2, .14, .15)], .024)
        add(x, at, level*(bar + tube + .16*noise(t, 350, 2300)*env(t, .001, .008)))
    gong = modes(t, [(217, .26, .32), (327, .2, .29), (451, .14, .22),
                     (684, .11, .24), (691, .07, .19), (1017, .08, .17)], .035)
    add(x, .565, gong)
    return room(x, .085, .15)


def broadcast():
    t = clock(1.45)
    x = .23*noise(t, 430, 2300)*env(t, .0008, .008)*(t < .04)
    add(x, .021, modes(t, [(840, .2, .004), (1700, .11, .003)]))
    for at, f in [(.055, 659.25), (.529, 493.88)]:
        add(x, at, modes(t, [(f, 1, .296), (f*1.006, .17, .21),
                             (2.01*f, .29, .148), (2.68*f, .13, .116)], .007))
    horn = signal.lfilter(*signal.iirpeak(980, 2, fs=RATE), x)
    return filtered(room(x + .48*horn, .095, .19), (320, 2800), order=6)


def tractor():
    t, u = clock(1.5), clock(.28)
    x = .06*noise(t, 70, 280)
    at = .012
    while at < 1.5:
        pitch = uniform(.965, 1.035)
        fire = glide(u, 76*pitch, 42, .014)*env(u, .002, .049)
        fire += modes(u, [(154*pitch, .39, .032), (269*pitch, .28, .019)])
        fire += .24*noise(u, 90, 380)*env(u, .003, .037)
        add(x, at, uniform(.86, 1.1)*fire)
        if at + .043 < 1.5:
            add(x, at+.043, modes(u, [(673*pitch, .13, .013), (1180, .08, .009)]))
        at += 1 / (7.4 + 1.14*np.sin(np.pi*at/1.5) + uniform(-.19, .19))
    return x * np.minimum(1, t/.19) * np.minimum(1, (1.5-t)/.28)


def bed(t, low, high, width):
    mid = noise(t, low, high)
    return np.column_stack([mid + width*noise(t, low, high) for _ in range(2)])


def valley(t):
    wind = bed(t, 105, 485, .74) + .35*bed(t, 620, 1950, 1.1)
    pan = .42*motion(t, .55)
    x = wind * np.column_stack([1-pan, 1+pan]) * (.81+.38*motion(t, .83))[:, None]
    x += .33*bed(t, 310, 940, .65)
    u = clock(.074)
    for at in uniform(0, t[-1]-.08, 650):
        bubble = glide(u, uniform(620, 1420), -245, .012)*env(u, .003, .012)
        add(x, at, uniform(.18, 1.32)*bubble, uniform(-.76, .18))
    for start, side, notes in [(2.34, -.62, [1560, 1830, 1700]), (8.57, .53, [1390, 1620])]:
        for i, f in enumerate(notes):
            u = clock(uniform(.112, .21))
            a = u/u[-1]
            freq = f + 310*np.sin(np.pi*a) - 145*a + 35*np.sin(TAU*26*u)
            call = np.sin(TAU*np.cumsum(freq)/RATE)*np.sin(np.pi*a)**2
            add(x, start+i*.222, room(call, .079, .29)*.92, side)
    return x


def rain(t):
    x = .47*bed(t, 340, 1560, 1.2) + .22*bed(t, 1400, 2890, 1)
    x += bed(t, 78, 310, .58)*(.65+.23*motion(t, .42))[:, None]
    u = clock(.089)
    for at in sorted(uniform(0, t[-1]-.09, 1650)):
        f = uniform(435, 1280)
        drop = modes(u, [(f, 1, .012), (f*1.64, .46, .007)], .0005)
        if random.random() < .44:
            drop = noise(u, 600, 2350)*env(u, .0006, .006)
        add(x, at, uniform(.24, 1.94)*drop, uniform(-.91, .91))
    for at in np.arange(.34, t[-1]-.1, .68):
        add(x, at+uniform(-.052, .052), 1.8*modes(u, [(582, 1, .021), (904, .6, .013)]), .57)
    return filtered(x, 2800, "lowpass", 5)


def meeting(t):
    x = .34*bed(t, 86, 310, .54)
    for _ in range(15):
        # Glottal harmonics, moving pitch, vowel resonances and irregular phrases.
        f = uniform(94, 211)*(1 + .105*motion(t, 3.8) + .014*motion(t, 34))
        phase = TAU*np.cumsum(f)/RATE
        throat = sum(np.sin(h*phase)/h for h in range(1, 10)) + .14*noise(t, 140, 1100)
        voice = .17*throat
        for center, level in [(uniform(345, 690), 1.5), (uniform(890, 1450), .74)]:
            voice += level*signal.lfilter(*signal.iirpeak(center, 4, fs=RATE), throat)
        phrases = np.maximum(0, .38+motion(t, 1.33))*(.72+.46*motion(t, 7))
        add(x, 0, voice*phrases, uniform(-.86, .86))
    u = clock(.26)
    for at, level in [(3.21, 1.5), (3.405, .89)]:
        add(x, at, level*noise(u, 215, 735)*env(u, .014, .061), -.5)
    u = clock(.43)
    creak = glide(u, 279, 174, .15)*(.6+.32*motion(u, 47))*np.sin(np.pi*u/.43)**2
    add(x, 7.52, creak, .68)
    return filtered(np.column_stack([room(c, .108, .38) for c in x.T]), 1250, "lowpass")


def loop(scene, seconds):
    n = round(seconds*RATE)
    x = scene(clock(seconds+1))
    angle = np.linspace(0, np.pi/2, RATE)[:, None]
    x[:RATE] = x[n:]*np.cos(angle) + x[:RATE]*np.sin(angle)
    x = x[:n]
    # Rotate the continuous loop to a quiet crossing. Ease both sides to the
    # same local level for the 16-frame seam test, without fading to silence.
    cost = np.sum(np.diff(x, axis=0)**2, axis=1)
    i = np.argmin(np.convolve(cost, np.ones(96), "valid")) + 48
    x = np.roll(x, -i, axis=0)
    edge = np.sin(np.clip((np.arange(80)-15)/64, 0, 1)*np.pi/2)**2
    middle = (x[0]+x[-1])/2
    for part in [x[:80], x[:-81:-1]]:
        part[:] = middle + (part-middle)*edge[:, None]
    return x


def rms(x):
    if x.ndim == 2:
        return np.sqrt(np.mean(x*x))
    # 10 ms blocks within 15 dB of the strongest block, excluding quiet tails.
    power = np.mean(x.reshape(-1, RATE//100)**2, axis=1)
    return np.sqrt(np.mean(power[power >= power.max()*10**(-15/10)]))


def finish(x):
    if x.ndim == 2:
        return x * (10**(-25.5/20)/rms(x))
    x = filtered(x, 3450, "lowpass", 6)
    x *= np.minimum(1, clock(len(x)/RATE)[::-1]/min(.08, len(x)/RATE*.22))
    # Smooth offline envelope levelling keeps impact detail and crest headroom.
    power = gaussian_filter1d(x*x, 122)
    for exponent in np.arange(0, .51, .05):
        y = x / (power + power.max()*.014)**exponent
        y *= 10**(-14.6/20)/rms(y)
        if np.max(abs(y)) <= .579:
            return y
    # Round only the tops of exceptional transients with a continuous knee.
    excess = np.maximum(abs(y)-.36, 0)
    return np.sign(y)*(np.minimum(abs(y), .36) + .215*np.tanh(excess/.215))


def write(name, data):
    path = OUT / (name + ".wav")
    x = finish(data)
    assert np.isfinite(x).all() and np.max(abs(x)) < 1
    with wave.open(str(path), "wb") as w:
        w.setparams((x.ndim, 2, RATE, len(x), "NONE", "PCM"))
        w.writeframes(np.rint(x*32768).astype("<i2").tobytes())
    with wave.open(str(path), "rb") as w:
        channels, width, rate, frames = w.getparams()[:4]
        assert (channels, width, rate, frames) == (x.ndim, 2, RATE, len(x))
        y = np.frombuffer(w.readframes(frames), "<i2").reshape(-1, channels).squeeze()/32768.
    db, peak = 20*np.log10(rms(y)), np.max(abs(y))
    seam = np.max(abs(y[:16]-y[-16:])) if channels == 2 else None
    print(f"{path.name:31} {rate} Hz {channels}ch {frames/rate:.3f}s RMS={db:.6f} dBFS "
          f"peak={peak:.8f} seam16={seam if seam is not None else '-'}", flush=True)
    if channels == 2:
        assert -26.5 <= db <= -24.5 and seam == 0 and np.std(y[:, 0]-y[:, 1]) > .001
    else:
        assert -15.5 <= db <= -13.5 and peak <= .58


if __name__ == "__main__":
    for clip, render in [("wood_click_v3", abacus), ("paper_flip_v3", paper),
                         ("stamp_thud_v3", stamp), ("bell_soft_v3", bell),
                         ("harvest_chime_v4", harvest), ("loudspeaker_bell_v4", broadcast),
                         ("tractor_soft_v4", tractor)]:
        write("sfx_" + clip, render())
    for clip, scene, seconds in [("village_breeze", valley, 12), ("rain_soft", rain, 10),
                                 ("meeting_soft", meeting, 10)]:
        write("amb_" + clip + "_v3", loop(scene, seconds))
