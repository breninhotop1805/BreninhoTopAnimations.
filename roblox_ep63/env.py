# loudness of the voice per frame (30 fps) -> assets/env.json, used by fala(): mouth opening = real voice
import wave, numpy as np, json
w = wave.open('assets/voz_final.wav'); sr = w.getframerate(); n = w.getnchannels(); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, n).mean(1) / 32768
h = sr // 30; r = np.array([np.sqrt(np.mean(a[max(0, i * h - h // 3): (i + 1) * h + h // 3] ** 2)) for i in range(len(a) // h)])
db = 20 * np.log10(r + 1e-5); hi = np.percentile(db, 92); k = np.clip((db - (hi - 13)) / 13, 0, 1) ** 1.3
json.dump([round(float(x), 2) for x in k], open('assets/env.json', 'w')); print(len(k), 'quadros; media', k.mean().round(2))
