"""Render and check the four original V7 one-shots. Requires NumPy and SciPy."""
from pathlib import Path

import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 44100
OUT = Path(__file__).resolve().parents[1] / "public/assets/audio/v7"


class Clip:
    def __init__(self, seconds, seed):
        self.mix = np.zeros(round(seconds * SR))
        self.rng = np.random.default_rng(seed)

    def hit(self, at, hz, decay, level, attack=.001, bend=0, width=0):
        """Excite a damped mode with a brief pitch bend, or a band of contact noise."""
        tail = self.mix[round(at * SR):]
        t = np.arange(len(tail)) / SR
        env = -np.expm1(-t / attack) * np.exp(-t / decay)
        if width:
            band = signal.butter(2, [hz, hz + width], 'bandpass', fs=SR, output='sos')
            wave = signal.sosfilt(band, self.rng.normal(size=len(t)))
            wave /= wave.std()
        else:
            phase = t - bend * .026 * np.expm1(-t / .026)
            wave = np.sin(2 * np.pi * hz * phase)
        tail += level * env * wave

    def wood(self, at, hz, level, decay):
        self.hit(at, hz, decay, level, bend=.13)
        self.hit(at, hz * 1.81, decay * .46, level * .35)
        self.hit(at, 240, .007, level * .31, width=1500)

    def save(self, name, limit, cutoff, release):
        high = signal.butter(2, 65, 'highpass', fs=SR, output='sos')
        low = signal.butter(8, cutoff, fs=SR, output='sos')
        x = signal.sosfilt(low, signal.sosfilt(high, self.mix))
        x[:32] *= np.linspace(0, 1, 32)
        n = round(release * SR)
        x[-n:] *= .5 + .5 * np.cos(np.linspace(0, np.pi, n))
        x *= .96 * limit / np.max(np.abs(x))
        path = OUT / (name + '.wav')
        wavfile.write(path, SR, np.round(x * 32767).astype('<i2'))

        rate, pcm = wavfile.read(path)
        y = pcm.astype(float) / 32768
        power = abs(np.fft.rfft(y)) ** 2
        freq = np.fft.rfftfreq(len(y), 1 / SR)
        peak = np.max(abs(y))
        upper = power[freq >= 2400].sum() / power.sum()
        if not (rate == SR and pcm.dtype == np.int16 and y.shape == x.shape
                and 0 < peak <= limit and y[0] == y[-1] == 0 and upper < .001):
            raise ValueError(f'Invalid render: {path}')
        print(f'{name}: {len(y)/SR:.5f}s peak={peak:.5f} '
              f'dominant={freq[power.argmax()]:.1f}Hz >=2400Hz={upper:.3%}')


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    # Desk body, short rebound, then a D-A-D bamboo and mellow brass response.
    c = Clip(.75, 701)
    c.wood(0, 126, 1, .075)
    c.hit(.004, 88, .094, .61, bend=.36)
    c.wood(.031, 348, .35, .023)
    for at, hz, level in [(.104, 293.66, .47), (.162, 440, .35), (.215, 587.33, .25)]:
        c.wood(at, hz, level, .032)
        for k, weight in [(1, 1), (2, .38), (3, .14)]:
            c.hit(at, hz * k, .145 / k, level * weight, attack=.012, bend=-.024)
    c.save('objection_slam', .45, 1950, .105)

    c = Clip(1.6, 702)
    c.wood(0, 152, .78, .065)
    c.wood(.132, 127, 1, .092)
    # Paired modes beat gently as the gong blooms behind the drum.
    c.hit(.23, 320, .054, .18, width=1230)
    for hz, level in [(196, .51), (198.2, .32), (296, .28), (468, .22),
                      (473, .13), (692, .13), (1007, .075)]:
        c.hit(.23, hz, .58, level, attack=.063, bend=-.085)
    for at, hz in [(.37, 392), (.52, 493.88), (.68, 587.33), (.94, 783.99)]:
        c.wood(at, hz, .32, .038)
        c.hit(at, hz, .21, .27, attack=.004)
        c.hit(at, hz * 2.12, .095, .08)
    c.save('festival_gong', .42, 2060, .31)

    c = Clip(2.6, 703)
    c.hit(0, 155, .04, .095, attack=.005, width=570)
    for hz, decay, level in [(165, 1.09, 1), (165.85, .96, .34), (330, .76, .31),
                             (395, .57, .19), (617, .41, .11), (892, .29, .046)]:
        c.hit(0, hz, decay, level, attack=.019)
    c.save('mourning_bell', .36, 1320, .57)

    c = Clip(.045, 704)
    c.hit(0, 528, .009, 1, bend=.055)
    c.hit(0, 675, .005, .26)
    c.hit(0, 370, .004, .23, width=710)
    c.save('dialogue_tick', .18, 1450, .012)


if __name__ == '__main__':
    main()
