"""EP05 'Nesta cidade' — SFX timeline with the Roblox library (roblox_base/rsfx.py; nothing from the FNAF kit).
Each sound marks one moment, low under the voice. Max 3 strong bells: the 4 becomes 5 (5.25), Tomás lived one day (112.6),
"Tomás, o jantar tá pronto" (145.3). Magic shimmer = golden numbers / Tomás' light; page flips = calendar; plate clinks = dinner."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'roblox_base'))
from rsfx import *
import numpy as np
R = np.random.default_rng(55)
def clink(f=2400, d=0.25):  # ceramic plate touching the table
    t = tt(d); y = (osc(f, d) + 0.6 * osc(f * 1.47, d) + 0.3 * osc(f * 2.3, d)) * np.exp(-t / 0.05) + 0.3 * hp(R.standard_normal(len(t)), 3000) * np.exp(-t / 0.01)
    return norm(fade(y, 0.0005, 0.05), 0.6)
def snip(d=0.12):  # scissors
    t = tt(d); return norm(fade(bp(R.standard_normal(len(t)), 2500, 7500) * np.exp(-t / 0.02) + 0.4 * osc(3200, d) * np.exp(-t / 0.015), 0.0005, 0.03), 0.6)
def drip(f=1300, d=0.15):  # water drop
    t = tt(d); return norm(fade(osc(f * (1 + 1.2 * t / d), d) * np.exp(-t / 0.03), 0.001, 0.04), 0.5)
def meow(d=0.6):  # soft cartoon cat
    t = tt(d); f = 520 + 260 * np.sin(np.pi * t / d) - 120 * t / d; y = osc(f, d) + 0.4 * osc(2 * f, d) + 0.2 * osc(3 * f, d)
    y = bp(y, 400, 3000) * np.sin(np.pi * t / d) ** 0.6; return norm(fade(y, 0.02, 0.08), 0.5)
def switch(d=0.1):  # light switch click
    t = tt(d); return norm(fade(hp(R.standard_normal(len(t)), 1800) * np.exp(-t / 0.006) + 0.5 * osc(1500, d) * np.exp(-t / 0.01), 0.0003, 0.02), 0.8)
def glitch(n=6, gap=0.11):  # digital counter flickering (soft blips)
    out = np.zeros(int((n * gap + 0.2) * SR))
    for k in range(n):
        b = blip((int(R.integers(500, 1400)),), 0.04); i = int(k * gap * SR); out[i:i + len(b)] += b[:len(out) - i]
    return norm(out, 0.5)
def crickets(d=3.0):  # night ambience (very low)
    t = tt(d); y = osc(4300, d) * (np.sin(2 * np.pi * 28 * t) > 0.6) * (np.sin(2 * np.pi * 0.9 * t) > 0); return norm(fade(lp(y, 6000), 0.3, 0.4), 0.3)
D = 157.0; T = Timeline(D); A = T.add
# ---- ambiences (very low)
A(birds(14.0, 1), 0.0, 0.035, 0.3); A(room_tone(3.8), 16.57, 0.035); A(birds(3.8, 2), 16.57, 0.025); A(birds(5.7, 3), 20.41, 0.03); A(birds(9.0, 4), 26.13, 0.03)
A(room_tone(6.2), 35.13, 0.04); A(room_tone(5.0), 41.37, 0.035); A(room_tone(8.4), 47.47, 0.035); A(room_tone(7.2), 56.82, 0.035); A(room_tone(16.0), 64.13, 0.035)
A(room_tone(14.0), 76.64, 0.035); A(crickets(19.5), 91.47, 0.05); A(room_tone(6.9), 111.02, 0.03); A(crickets(9.2), 120.40, 0.05); A(room_tone(8.0), 122.49, 0.03)
A(birds(4.3, 5), 124.84, 0.025); A(room_tone(17.4), 129.13, 0.035); A(crickets(8.8), 146.24, 0.05); A(room_tone(2.1), 154.94, 0.035)
# 1 opening: airy whoosh + sneakers on the stone sidewalk ; the street's golden numbers shimmer
A(whoosh(0.6), 0.0, 0.16); A(run_steps(4, 0.42, 'stone', 1), 0.35, 0.08, -0.1); A(sparkle(0.9, 1568, 7, seed=1), 0.25, 0.05, 0.3)
# 2 "toda casa conta": the neighbour's number flips 2 -> 3
A(pop(420, 1100), 1.5, 0.08, 0.2); A(sparkle(0.5, 1760, 5, seed=2), 1.55, 0.05)
# 3 the family of three waves ; 4 our door opens, he steps out
A(blip((880, 1175)), 2.6, 0.05); A(door_open(0.8), 3.7, 0.07); A(run_steps(2, 0.4, 'stone', 3), 3.9, 0.06)
# 5 "contou cinco": rise + BELL 1 when the 4 becomes 5 ; 6 the four of us (startle pop)
A(magic_rise(0.6), 4.75, 0.08); A(twinkle(2093), 5.22, 0.1); A(pop(300, 800), 6.0, 0.06)
# 7-8 glowing gold
A(sparkle(1.2, 1318, 8, seed=3), 7.6, 0.05); A(magic_rise(0.9), 9.9, 0.04)
# 9-10 the neighbour + his proud cat
A(meow(0.6), 12.7, 0.06, 0.3); A(sparkle(0.6, 1568, 5, seed=4), 14.5, 0.05); A(meow(0.45), 15.2, 0.04, 0.2)
# 11-12 school counter ticking for every kid ; 13-15 the mayor's sign going crazy -> "MUITOS"
A(school_bell(0.6), 16.6, 0.03)
for k in range(7): A(tick(k % 2 == 0), 17.95 + k * 0.33, 0.05, -0.2 + 0.07 * k)
A(run_steps(6, 0.3, 'stone', 5), 18.0, 0.05); A(glitch(10, 0.1), 20.5, 0.05); A(fail(0.55), 22.0, 0.06); A(glitch(8, 0.09), 23.85, 0.04); A(whoosh(0.3), 25.0, 0.08); A(pop(260, 700), 25.18, 0.08)
# 16-21 our simple family: one pop per person, then "Quatro" plop
A(birds(1.0, 9), 26.2, 0.02)
for k, tk in enumerate([27.6, 28.7, 29.42, 29.9]): A(pop(380 + 90 * k, 950 + 150 * k, 0.08), tk, 0.07, -0.3 + 0.2 * k)
A(plop(0.25), 32.0, 0.07)
# 22 every day the same number (time-lapse) ; 23 the 4 trembles and becomes 5 (no bell)
A(clock_fast(1.8, 12), 32.55, 0.05); A(magic_rise(0.5), 34.4, 0.06); A(pop(320, 900), 34.6, 0.07)
# 24 running to mum ; 25 she turns (whoosh) ; 26 "defeito" (blip down) ; 27 changes the subject (swish)
A(run_steps(5, 0.24, 'wood', 7), 35.15, 0.07); A(whoosh(0.35), 36.6, 0.06); A(blip((784, 587)), 38.9, 0.05); A(swish(0.25), 40.3, 0.06)
# 28 Monday ; 29 an extra toothbrush pops into the cup ; 30 small, blue, already wet (drips)
A(page_flip(0.3, 2), 41.4, 0.1); A(pop(520, 1300), 42.78, 0.07); A(sparkle(0.5, 1975, 5, seed=6), 42.8, 0.04)
for k in range(3): A(drip(1300 + 150 * k), 44.9 + k * 0.55, 0.06, 0.1)
# 31 Tuesday ; 32-36 Lia's drawing, the teacher's question, "o Tomás", he told me his name (soft shimmer)
A(page_flip(0.3, 3), 46.75, 0.1); A(run_steps(3, 0.35, 'wood', 9), 47.6, 0.05); A(page_flip(0.25, 4), 49.95, 0.05); A(pop(400, 900), 51.85, 0.06)
A(magic_rise(0.7), 54.0, 0.05); A(sparkle(0.8, 1568, 6, seed=7), 55.1, 0.04)
# 37 Wednesday ; 38 the guest-room door ; 39 the imprint (low hum) ; 40 the warm pillow -> he pulls back
A(page_flip(0.3, 5), 55.9, 0.1); A(door_open(0.8), 56.85, 0.06); A(run_steps(3, 0.4, 'wood', 11), 57.1, 0.05); A(hum(1.4, 62), 59.6, 0.03)
A(magic_rise(0.6), 61.3, 0.03); A(pop(300, 750), 62.0, 0.06); A(whoosh(0.3, up=False), 62.05, 0.05)
# 41 Friday ; 42 five plates (clinks counting) ; 43 "?" ; 44 mum hides it fast ; 45 dad looks down (silence)
A(page_flip(0.3, 6), 63.4, 0.1)
for k in range(5): A(clink(2300 + 120 * k), 64.4 + k * 0.32, 0.05, -0.3 + 0.15 * k)
A(pop(420, 1000), 66.9, 0.06); A(swish(0.2), 68.3, 0.08); A(clink(2100), 68.75, 0.04)
# 46 he starts noticing ("?") ; 47 the closet + mum blocking (her steps) ; 48 scissors ; 49 the missing piece
A(pop(450, 1050), 71.9, 0.06); A(run_steps(4, 0.36, 'wood', 13), 73.8, 0.05); A(whoosh(0.3), 75.0, 0.05)
for k in range(4): A(snip(), 77.0 + k * 0.55, 0.06, 0.2)
A(whoosh(0.5, up=False), 79.9, 0.04)
# 50 March 14 ; 51 birthday (soft party pops + laugh) ; 52 silence at the candle (only a low hum) ; 53 "growing" (boing)
A(page_flip(0.3, 7), 81.35, 0.1); A(pop(500, 1200), 84.2, 0.05); A(pop(600, 1400), 84.4, 0.05); A(crowd_laugh(1.2, 4, 3), 84.4, 0.025); A(hum(2.6, 55), 86.3, 0.025)
A(boing(260, 0.4), 90.2, 0.06)
# 54 night, tiptoe ; 55 the closet opens ; 56-59 the box: shimmer, bracelet, blanket, paper ; 60 "Tomás"
A(run_steps(3, 0.55, 'wood', 15), 92.1, 0.03); A(door_open(0.9), 94.25, 0.06); A(sparkle(0.7, 1318, 6, seed=8), 95.8, 0.04)
A(plop(0.2), 97.45, 0.05); A(plop(0.25), 98.85, 0.05); A(page_flip(0.3, 8), 100.0, 0.07); A(magic_rise(0.6), 101.6, 0.04)
# 61 the date ; 62 "A minha" (punch whoosh) ; 63 the light switches ON behind him ; 64-65 mum crying, tells everything
A(whoosh(0.25), 105.3, 0.08); A(switch(), 106.83, 0.12); A(hum(0.9, 60), 106.85, 0.03); A(whoosh(0.35), 106.9, 0.05)
# 66 flashback (reverse whoosh) ; 67 Tomás lived one day: BELL 2 (soft celesta) ; 68 doctors ; 69 ten years (pages flipping fast)
A(whoosh(0.7, up=False), 110.85, 0.07); A(magic_rise(1.0), 111.3, 0.04); A(celesta(1568, 1.2), 112.6, 0.08); A(sparkle(1.0, 1318, 7, seed=9), 112.9, 0.04)
for k in range(10): A(page_flip(0.12, 20 + k), 118.1 + k * 0.2, 0.05, -0.2 + 0.04 * k)
# 70 the house at night ; 71 "morar nunca foi só ter corpo" (the golden light at the chair) ; 72 the 5 fades to 4 ; 73 back to 5
A(breeze(2.0), 120.5, 0.04); A(magic_rise(1.2), 122.8, 0.05); A(whoosh(0.8, up=False), 125.4, 0.05); A(magic_rise(0.5), 128.0, 0.06); A(pop(320, 900), 128.4, 0.07); A(sparkle(0.6, 1760, 6, seed=10), 128.45, 0.05)
# 74 Lia says his name out loud (kids smiling, soft shimmer) ; 75-77 mum: steps, the plate, filled and placed
A(sparkle(0.8, 1568, 7, seed=11), 130.2, 0.04); A(crowd_laugh(1.0, 5, 6), 130.4, 0.02); A(run_steps(4, 0.36, 'wood', 17), 131.9, 0.05)
A(clink(2200), 133.6, 0.05); A(clink(2500), 135.0, 0.04); A(clink(2000), 136.6, 0.06)
# 78 dad sits ; 79 the empty chair (silence) ; 80 a deep breath ; 81-82 "Tomás, o jantar tá pronto": BELL 3 + golden light
A(run_steps(3, 0.3, 'wood', 19), 137.05, 0.05); A(plop(0.3), 137.95, 0.07); A(hum(1.8, 58), 138.7, 0.02); A(breeze(1.4), 140.6, 0.03)
A(magic_rise(1.0), 144.6, 0.05); A(chord_bell((784, 988, 1175, 1568)), 145.3, 0.08); A(sparkle(1.0, 1568, 8, seed=12), 145.6, 0.04)
# 83 outside the number flares ; 84 crane over the night street ; 85 we look up ; 86 the final dinner
A(magic_rise(1.2), 146.9, 0.05); A(sparkle(1.2, 1318, 8, seed=13), 147.5, 0.05); A(whoosh(1.0), 149.7, 0.05); A(sparkle(0.8, 1760, 6, seed=14), 153.6, 0.04); A(sparkle(1.4, 1318, 9, seed=15), 155.0, 0.04)
print('peak', T.save('out/sfx.wav'))
