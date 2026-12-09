"""Tiny procedural music/SFX synthesizer (stdlib only).

All sounds are generated from sine waves -> 100% original audio, no samples.
Score JSON: {"events": [ {t, dur, kind, vol, midi | midis | freq, sweep_to} ]}
kinds: pad, pluck, bass, boing, pop, thud, chirp, sparkle, noise
Usage: python3 synth.py <score.json> <out.wav> <total_seconds>
"""
import json
import math
import struct
import sys
import wave

SR = 44100


def freq_of(midi):
    return 440.0 * (2.0 ** ((midi - 69) / 12.0))


def render(score_path, out_path, total):
    with open(score_path) as f:
        score = json.load(f)
    n = int(total * SR) + SR // 2
    buf = [0.0] * n

    def add(t0, dur, fn, vol):
        i0 = int(t0 * SR)
        i1 = min(n, int((t0 + dur) * SR))
        for i in range(i0, i1):
            t = (i - i0) / SR
            buf[i] += vol * fn(t, dur)

    for ev in score.get('events', []):
        t0 = float(ev.get('t', 0))
        dur = float(ev.get('dur', 0.5))
        vol = float(ev.get('vol', 0.3))
        kind = ev.get('kind', 'pluck')
        midis = ev.get('midis') or ([ev['midi']] if 'midi' in ev else [])
        base_freq = ev.get('freq')
        for mi in midis:
            f0 = freq_of(mi)
            if kind == 'pad':
                def fn(t, d, f=f0):
                    env = min(1.0, t * 3.0) * min(1.0, max(0.0, (d - t) * 2.0))
                    return env * (math.sin(2 * math.pi * f * t)
                                  + 0.4 * math.sin(2 * math.pi * f * 2 * t)
                                  + 0.15 * math.sin(2 * math.pi * f * 3 * t)) / 1.55
                add(t0, dur, fn, vol)
            elif kind == 'bass':
                def fn(t, d, f=f0):
                    env = math.exp(-1.2 * t)
                    return env * math.sin(2 * math.pi * f * t)
                add(t0, dur, fn, vol)
            elif kind == 'pluck':
                def fn(t, d, f=f0):
                    env = math.exp(-5.0 * t)
                    return env * (math.sin(2 * math.pi * f * t)
                                  + 0.35 * math.sin(2 * math.pi * f * 2 * t)) / 1.35
                add(t0, dur, fn, vol)
            elif kind == 'sparkle':
                def fn(t, d, f=f0):
                    env = math.exp(-9.0 * t)
                    return env * math.sin(2 * math.pi * f * t)
                add(t0, dur, fn, vol)
        if kind == 'boing' and base_freq:
            f0 = float(base_freq)
            def fn(t, d, f=f0):
                wob = 1.0 + 0.45 * math.sin(2 * math.pi * 7.0 * t) * math.exp(-2.5 * t)
                return math.exp(-2.2 * t) * math.sin(2 * math.pi * f * wob * t)
            add(t0, dur, fn, vol)
        elif kind == 'pop' and base_freq:
            f0 = float(base_freq)
            f1 = float(ev.get('sweep_to', f0 * 0.4))
            def fn(t, d, f=f0, g=f1):
                fr = f + (g - f) * (t / max(d, 0.01))
                return math.exp(-14.0 * t) * math.sin(2 * math.pi * fr * t)
            add(t0, dur, fn, vol)
        elif kind == 'chirp' and base_freq:
            f0 = float(base_freq)
            f1 = float(ev.get('sweep_to', f0 * 2.0))
            def fn(t, d, f=f0, g=f1):
                fr = f + (g - f) * (t / max(d, 0.01))
                ph = 2 * math.pi * (f * t + (g - f) * t * t / (2 * max(d, 0.01)))
                return min(1.0, t * 30.0) * math.sin(ph)
            add(t0, dur, fn, vol)
        elif kind == 'thud':
            def fn(t, d):
                import random
                rnd = random.Random(int(t * SR) + 7)
                noise = rnd.uniform(-1, 1) * math.exp(-22.0 * t)
                low = math.sin(2 * math.pi * 85 * t) * math.exp(-10.0 * t)
                return 0.6 * low + 0.4 * noise
            add(t0, dur, fn, vol)

    peak = max(0.001, max(abs(x) for x in buf))
    scale = min(1.0, 0.85 / peak)
    frames = bytearray()
    for x in buf:
        v = int(max(-1.0, min(1.0, x * scale)) * 32767)
        frames += struct.pack('<hh', v, v)
    with wave.open(out_path, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(bytes(frames))
    print('synth wrote %s (%.1fs, peak %.2f)' % (out_path, total, peak))


if __name__ == '__main__':
    render(sys.argv[1], sys.argv[2], float(sys.argv[3]))
