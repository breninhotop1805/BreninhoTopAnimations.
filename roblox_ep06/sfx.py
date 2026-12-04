"""EP06 'Bicho na cidade' — SFX timeline (Roblox library roblox_base/rsfx.py; nothing from the FNAF kit).
Each sound marks one moment, low under the voice. Max 3 strong bells: the pup pops out (2.86), golden dust (105.4), "Cumprida" (107.7).
Custom cartoon sounds: dog sigh, puppy yip/whimper, lapping water, elephant toot, dragon chirps, pigeon coo + wings, fence crack,
roof tiles, knock, old phone ring, post fall, rubber bone squeak."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'roblox_base'))
from rsfx import *
import numpy as np
R = np.random.default_rng(66)
def noise(d): return R.standard_normal(int(d * SR))
def sigh(d=1.1, big=1.0):  # soft breathy dog sigh: in (rising) then long out (falling), low-passed
    t = tt(d); y = bp(noise(d), 200, 1400 if big > 1 else 2200) * (np.sin(np.pi * t / d) ** 1.5) + 0.25 * osc(90 * big ** -0.3, d) * np.sin(np.pi * t / d)
    return norm(fade(lp(y, 1600), 0.08, 0.3), 0.6)
def yip(f=900, d=0.18):  # little puppy bark
    t = tt(d); fr = f * (1 + 0.5 * np.sin(np.pi * t / d)); y = (osc(fr, d) + 0.5 * osc(2 * fr, d)) * np.exp(-t / 0.07); return norm(fade(bp(y, 400, 4000), 0.005, 0.04), 0.5)
def whimper(d=0.7):
    t = tt(d); fr = 1100 - 350 * t / d + 40 * np.sin(2 * np.pi * 7 * t); y = osc(fr, d) * np.sin(np.pi * t / d); return norm(fade(bp(y, 600, 3000), 0.04, 0.1), 0.35)
def lap(n=5, gap=0.17):  # tongue lapping water
    out = np.zeros(int((n * gap + 0.2) * SR))
    for k in range(n):
        d = 0.08; t = tt(d); b = bp(noise(d), 900, 4000) * np.exp(-t / 0.02) + 0.3 * osc(700 + 300 * t / d, d) * np.exp(-t / 0.03); i = int(k * gap * SR); out[i:i + len(b)] += b
    return norm(out, 0.5)
def toot(f=180, d=0.8):  # friendly elephant trumpet (muted brass)
    t = tt(d); fr = f * (1 + 0.25 * np.sin(np.pi * t / d)); y = sum(osc(fr * k, d) / k for k in range(1, 7)) * np.sin(np.pi * t / d) ** 0.5; return norm(fade(lp(y, 2500), 0.05, 0.2), 0.5)
def chirps(n=6):  # dragon chirps (tiny squeaks)
    out = np.zeros(int(1.2 * SR))
    for k in range(n):
        d = 0.09; t = tt(d); f = R.uniform(1400, 2600); b = osc(f * (1 + 0.4 * t / d), d) * np.sin(np.pi * t / d); i = int(R.uniform(0, 1.0) * SR); out[i:i + len(b)] += b
    return norm(out, 0.4)
def coo(d=0.6):
    t = tt(d); fr = 420 + 60 * np.sin(np.pi * t / d); y = osc(fr, d) * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * t)) * np.sin(np.pi * t / d); return norm(fade(lp(y, 1500), 0.03, 0.1), 0.45)
def flap(n=5, gap=0.07):
    out = np.zeros(int((n * gap + 0.15) * SR))
    for k in range(n):
        d = 0.06; t = tt(d); b = bp(noise(d), 300, 2500) * np.sin(np.pi * t / d); i = int(k * gap * SR); out[i:i + len(b)] += b
    return norm(out, 0.5)
def crack(d=0.5):  # wooden planks snapping (soft)
    out = np.zeros(int(d * SR))
    for k in range(4):
        dd = 0.07; t = tt(dd); b = bp(noise(dd), 600, 5000) * np.exp(-t / 0.015) + 0.4 * osc(220, dd) * np.exp(-t / 0.03); i = int((0.03 + k * 0.09) * SR); out[i:i + len(b)] += b * (1 - k * 0.15)
    return norm(out, 0.55)
def clatter(n=9, d=1.6):  # roof tiles clattering
    out = np.zeros(int(d * SR))
    for k in range(n):
        dd = 0.06; t = tt(dd); f = R.uniform(1500, 3000); b = (osc(f, dd) + 0.5 * bp(noise(dd), 2000, 6000)) * np.exp(-t / 0.012); i = int(R.uniform(0.1, d - 0.1) * SR); out[i:i + len(b)] += b
    return norm(out, 0.5)
def knock(n=3, gap=0.22):
    out = np.zeros(int((n * gap + 0.2) * SR))
    for k in range(n):
        d = 0.09; t = tt(d); b = (osc(160, d) + 0.6 * osc(310, d)) * np.exp(-t / 0.025) + 0.3 * bp(noise(d), 500, 3000) * np.exp(-t / 0.01); i = int(k * gap * SR); out[i:i + len(b)] += b
    return norm(out, 0.7)
def ring(d=1.0):  # old phone bell (soft)
    t = tt(d); y = (osc(1250, d) + osc(1320, d)) * (np.sin(2 * np.pi * 20 * t) > 0) * (t % 0.5 < 0.35); return norm(fade(lp(y, 4000), 0.01, 0.1), 0.3)
def thud(d=0.6):
    t = tt(d); y = osc(70 * (1 - 0.3 * t / d), d) * np.exp(-t / 0.15) + 0.3 * lp(noise(d), 600) * np.exp(-t / 0.1); return norm(fade(y, 0.002, 0.1), 0.6)
def squeak(d=0.35):
    t = tt(d); fr = 1400 + 500 * np.sin(np.pi * t / d); y = osc(fr, d) * np.sin(np.pi * t / d); return norm(fade(bp(y, 800, 4000), 0.02, 0.05), 0.35)
def murmur(d=2.4):  # crowd complaining (stereo-free mono murmur)
    t = tt(d); y = sum(bp(noise(d), 250 + 80 * k, 900 + 100 * k) * (0.5 + 0.5 * np.sin(2 * np.pi * (2 + k * 0.7) * t + k)) for k in range(5)); return norm(fade(y, 0.2, 0.4), 0.4)
D = 114.6; T = Timeline(D); A = T.add
# ---- ambiences (very low)
A(birds(10.5, 1), 0.0, 0.035, 0.3); A(birds(5.0, 2), 19.7, 0.03); A(birds(6.4, 3), 25.5, 0.03); A(birds(10.2, 4), 31.9, 0.03); A(birds(9.7, 5), 42.5, 0.03); A(breeze(8.0), 52.7, 0.03)
A(birds(14.0, 6), 56.7, 0.03); A(room_tone(6.5), 72.3, 0.035); A(room_tone(5.0), 76.1, 0.03); A(birds(1.5, 7), 79.0, 0.03); A(room_tone(1.3), 80.5, 0.035); A(room_tone(6.8), 81.7, 0.03)
A(birds(15.0, 8), 86.6, 0.03); A(room_tone(1.2), 101.3, 0.03); A(birds(6.5, 9), 101.9, 0.03); A(room_tone(3.6), 111.0, 0.03)
# opening: airy whoosh + sneakers + the pup's tags ; the promise ; POP! (bell 1) ; trotting
A(whoosh(0.6), 0.0, 0.16); A(run_steps(5, 0.4, 'stone', 1), 0.3, 0.07, -0.1); A(yip(1100), 0.75, 0.05, -0.4)
A(swish(), 1.0, 0.07); A(pop(420, 1100), 2.84, 0.1, 0.2); A(twinkle(2093), 2.9, 0.07); A(yip(1300), 3.2, 0.05, 0.3); A(run_steps(4, 0.32, 'stone', 2), 3.4, 0.05)
# morning door, the GIANT dog reveal (low sigh) ; townspeople + critters
A(door_open(0.8), 5.1, 0.06); A(swish(), 6.08, 0.07); A(sigh(1.3, 2), 6.6, 0.13); A(whoosh(0.5, False), 7.55, 0.06); A(run_steps(5, 0.45, 'stone', 4), 8.5, 0.05); A(chirps(3), 9.4, 0.04, 0.3)
# mayor + elephants ; liar + dragons ; baker, sign, calendar, pigeon
A(blip((880, 1175)), 10.75, 0.05); A(toot(170), 12.0, 0.08, -0.2); A(toot(210, 0.6), 12.9, 0.05, 0.3); A(swish(), 13.45, 0.06)
A(chirps(5), 15.4, 0.05, 0.3); A(boing(220), 16.6, 0.06); A(chirps(8), 18.7, 0.07); A(blip((660, 990)), 19.75, 0.04); A(tick(True), 20.3, 0.06); A(tick(False), 20.6, 0.05)
A(page_flip(0.25, 2), 21.85, 0.07); A(page_flip(0.25, 3), 22.1, 0.06); A(run_steps(5, 0.4, 'stone', 5), 22.9, 0.05); A(coo(), 24.3, 0.08, 0.2); A(flap(), 24.7, 0.06, 0.2)
# "nunca tive bicho" (nope) ; proud sparkle ; 14 Sundays flipping
A(fail(), 26.4, 0.05); A(sparkle(0.7, 1568, 6, seed=2), 27.3, 0.04)
for k in range(7): A(page_flip(0.2, 10 + k), 28.65 + k * 0.32, 0.05)
A(page_flip(0.3, 20), 31.12, 0.07)
# the pup appears at the gate ; small & thin (whimper) ; looks at grandma's ; "fofo" ; water + lapping
A(run_steps(4, 0.2, 'stone', 6), 31.95, 0.03); A(yip(950), 33.0, 0.05); A(whimper(), 34.4, 0.06); A(breeze(1.4), 35.7, 0.03); A(pop(500, 1300), 37.2, 0.05); A(plop(0.25), 38.3, 0.05); A(lap(6), 38.5, 0.06)
# Tuesday sofa / Wednesday car ; scared then calm ; lying ; SIGH ; eyes ; window
A(page_flip(0.3, 21), 39.2, 0.07); A(sigh(1.0, 1.3), 40.2, 0.08); A(page_flip(0.3, 22), 41.88, 0.07); A(swish(), 42.6, 0.05); A(sigh(1.1, 1.6), 43.3, 0.07)
A(boing(260, 0.3), 44.1, 0.04); A(breeze(1.6), 45.2, 0.03); A(sigh(1.0, 1.8), 47.05, 0.12); A(whimper(0.6), 48.0, 0.04); A(tick(True), 49.0, 0.03)
# Thursday fence CRACK ; Friday the street (low) ; the whole town complains
A(page_flip(0.3, 23), 50.0, 0.07); A(crack(), 50.9, 0.12); A(page_flip(0.3, 24), 52.0, 0.07); A(whoosh(1.0, False), 52.7, 0.06); A(sigh(1.4, 3), 53.4, 0.09); A(murmur(2.6), 54.2, 0.06)
# tried everything: fist ; food (clink) ; ball bounce ; bone squeak + sparkle ; nothing ; sighs ; tiles fly
A(swish(), 56.8, 0.06); A(plop(0.25), 57.9, 0.05); A(swish(), 58.95, 0.05); A(boing(300, 0.35), 59.25, 0.06); A(squeak(), 60.35, 0.07); A(sparkle(0.6, 1760, 5, seed=4), 60.4, 0.03)
A(fail(), 61.5, 0.05); A(sigh(1.2, 2.5), 62.65, 0.12); A(sigh(1.3, 3), 63.7, 0.09); A(clatter(10, 1.8), 64.0, 0.08)
# "o que você quer?" (?) ; the dog turns his head ; the window again ; "lembrei" (!)
A(blip((660, 880)), 68.2, 0.04); A(breeze(1.4), 68.9, 0.03); A(whimper(0.6), 70.6, 0.04); A(pop(300, 900), 71.6, 0.07); A(whoosh(0.5), 72.25, 0.06)
# FLASHBACK: kitchen (steam), the old phone rings, "domingo eu apareço" (blip) ; Sundays, game, exam, lazy
A(ring(1.0), 73.3, 0.06); A(blip((523, 659)), 77.0, 0.04); A(tick(True), 78.3, 0.04); A(tick(False), 78.8, 0.04)
A(run_steps(5, 0.24, 'stone', 7), 79.1, 0.04); A(boing(240, 0.3), 79.6, 0.04); A(scribble(0.6) if 'scribble' in dir() else tick(True), 80.6, 0.05); A(snore_cartoon(1.0), 81.9, 0.04)
for k in range(4): A(page_flip(0.2, 30 + k), 83.0 + k * 0.28, 0.05)
A(plop(0.25), 85.4, 0.05); A(tick(True), 86.1, 0.04); A(tick(False), 86.6, 0.04)
# "por saudade": whimper + soft rise ; drop everything ; RUN ; the giant dog bounding ; the post falls (thud low)
A(whimper(0.8), 87.0, 0.05); A(magic_rise(0.9), 89.2, 0.04); A(plop(0.3), 91.2, 0.05); A(boing(280, 0.3), 91.35, 0.04)
A(run_steps(7, 0.22, 'stone', 8), 91.75, 0.06); A(whoosh(0.6), 93.1, 0.06); A(run_steps(6, 0.3, 'stone', 9), 93.2, 0.04); A(thud(0.7), 95.25, 0.06)
# knock knock ; the door opens ; flour puff ; "almoço" ; he steps in
A(knock(3, 0.22), 96.05, 0.09); A(door_open(0.8), 97.0, 0.07); A(swish(), 98.6, 0.04); A(blip((784, 988)), 100.05, 0.03); A(run_steps(3, 0.3, 'wood', 10), 101.4, 0.05)
# the dog shrinks (descending sparkle) ; ball-size yip ; GOLD DUST (bell 2) ; writing ; CUMPRIDA (bell 3)
A(sparkle(1.4, 1760, 9, down=True, seed=5), 102.1, 0.05); A(yip(1500, 0.14), 104.0, 0.05); A(magic_rise(0.8), 105.2, 0.05); A(twinkle(1760), 105.5, 0.06)
A(sparkle(1.2, 1568, 8, seed=6), 106.5, 0.04); A(chord_bell((784, 988, 1175, 1568)), 107.66, 0.08); A(sparkle(1.0, 2093, 7, seed=7), 107.9, 0.04)
# the town again: steps + pup tags ; paws ; final warm table
A(run_steps(5, 0.4, 'stone', 11), 108.5, 0.05); A(yip(1200), 109.6, 0.04); A(run_steps(4, 0.18, 'stone', 12), 110.3, 0.03); A(sparkle(1.4, 1318, 7, seed=8), 111.2, 0.035)
print('peak', T.save('out/sfx.wav'))
