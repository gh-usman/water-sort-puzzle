#!/usr/bin/env python3
"""
Builds the game's sound effects and music loop from plain maths, so the app
ships with no third-party audio. Run:  python3 scripts/generate-sounds.py
Output: src/assets/sounds/*.wav (mono, 22.05 kHz, 16-bit)
"""
import math
import os
import random
import struct
import wave

RATE = 22050
OUT = os.path.join(os.path.dirname(__file__), '..', 'src', 'assets', 'sounds')
random.seed(7)


def write(name, samples, gain=0.9):
    peak = max(1e-9, max(abs(s) for s in samples))
    scale = gain / peak
    path = os.path.join(OUT, name)
    with wave.open(path, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(b''.join(struct.pack('<h', int(max(-1, min(1, s * scale)) * 32767)) for s in samples))
    print('wrote', name, f'{len(samples) / RATE:.2f}s')


def silence(sec):
    return [0.0] * int(sec * RATE)


def mix(base, add, at_sec, vol=1.0):
    start = int(at_sec * RATE)
    need = start + len(add)
    if need > len(base):
        base.extend([0.0] * (need - len(base)))
    for i, s in enumerate(add):
        base[start + i] += s * vol
    return base


def tone(freq_from, freq_to, sec, decay=8.0, harmonics=((1, 1.0),), attack=0.004):
    n = int(sec * RATE)
    out = []
    phase = 0.0
    for i in range(n):
        t = i / RATE
        f = freq_from + (freq_to - freq_from) * (i / n)
        phase += 2 * math.pi * f / RATE
        env = math.exp(-decay * t) * min(1.0, t / attack)
        out.append(env * sum(a * math.sin(phase * h) for h, a in harmonics))
    return out


def bell(freq, sec, decay=5.0):
    return tone(freq, freq, sec, decay, harmonics=((1, 1.0), (2, 0.35), (3, 0.12), (4.2, 0.05)))


def bubble(freq, sec=0.06):
    # A water bubble is a short sine whose pitch rises as it closes.
    return tone(freq, freq * 1.9, sec, decay=55.0)


def lowpass_noise(sec, smooth=0.04):
    n = int(sec * RATE)
    out, y = [], 0.0
    for _ in range(n):
        y += smooth * (random.uniform(-1, 1) - y)
        out.append(y)
    return out


def select_sfx():
    return tone(700, 1150, 0.09, decay=40.0, harmonics=((1, 1.0), (2, 0.2)))


def click_sfx():
    return tone(1400, 900, 0.045, decay=70.0)


def pour_sfx():
    out = silence(0.75)
    noise = lowpass_noise(0.7)
    for i, s in enumerate(noise):
        t = i / RATE
        env = min(1.0, t / 0.08) * max(0.0, 1 - t / 0.7)
        out[i] += s * env * 0.9
    t = 0.03
    while t < 0.62:
        mix(out, bubble(random.uniform(260, 520)), t, random.uniform(0.25, 0.5))
        t += random.uniform(0.045, 0.09)
    return out


def complete_sfx():
    out = silence(0.6)
    mix(out, tone(300, 900, 0.07, decay=35.0), 0.0, 0.8)  # pop
    mix(out, bell(1318.5, 0.5, 7), 0.05, 0.5)
    mix(out, bell(1760.0, 0.45, 7), 0.12, 0.4)
    return out


def error_sfx():
    return tone(190, 110, 0.18, decay=18.0, harmonics=((1, 1.0), (2, 0.5), (3, 0.2)))


def win_sfx():
    out = silence(1.6)
    notes = [523.25, 659.25, 783.99, 1046.5]
    for i, f in enumerate(notes):
        mix(out, bell(f, 0.9, 4.5), i * 0.11, 0.6)
    for f in (1046.5, 1318.5, 1568.0):  # final chord
        mix(out, bell(f, 1.1, 3.0), 0.5, 0.35)
    return out


def music_loop():
    """16-second calm loop: soft pad chords plus a light pluck melody."""
    bpm = 90
    beat = 60 / bpm
    bars = 6  # 6 bars of 4 beats at 90 bpm = 16 s
    total = bars * 4 * beat
    out = silence(total)
    chords = [  # C, Am, F, G, Em, F
        (261.63, 329.63, 392.0),
        (220.0, 261.63, 329.63),
        (174.61, 220.0, 261.63),
        (196.0, 246.94, 293.66),
        (164.81, 196.0, 246.94),
        (174.61, 220.0, 261.63),
    ]
    bar_len = 4 * beat
    n_bar = int(bar_len * RATE)
    for b, chord in enumerate(chords):
        for f in chord:
            pad = []
            for i in range(n_bar):
                t = i / RATE
                env = min(1.0, t / 0.6) * min(1.0, (bar_len - t) / 0.6)
                pad.append(env * (math.sin(2 * math.pi * f * t) + 0.3 * math.sin(2 * math.pi * f * 2 * t)))
            mix(out, pad, b * bar_len, 0.12)
    melody = [784, 659, 523, 659, 880, 784, 659, 523, 698, 659, 523, 587, 659, 587, 523, 494,
              587, 523, 494, 392, 523, 587, 659, 523]
    for i, f in enumerate(melody):
        mix(out, bell(f, 0.8, 6.0), i * beat, 0.22)
    # make the loop seamless
    fade = int(0.05 * RATE)
    for i in range(fade):
        out[i] *= i / fade
        out[-1 - i] *= i / fade
    return out


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    write('select.wav', select_sfx(), 0.6)
    write('click.wav', click_sfx(), 0.5)
    write('pour.wav', pour_sfx(), 0.7)
    write('complete.wav', complete_sfx(), 0.8)
    write('error.wav', error_sfx(), 0.6)
    write('win.wav', win_sfx(), 0.85)
    write('music.wav', music_loop(), 0.5)
