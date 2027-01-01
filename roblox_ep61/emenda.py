# The narration repeats "caiu no meu quintal, e ela nao quer me devolver" (his request: cut it). Shots, words and sfx stay in the OLD time base;
# this step removes 55 frames: 33..62 (end of 'cai'), 102..126 (end of 'nao_devolve') and 2.41..4.2433 s of the voice -> final 4680 frames, 156.00 s
import subprocess, numpy as np, wave
SEL = "select='not(between(n,33,62)+between(n,102,126))',setpts=N/30/TB"
def rd(p, ch): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac',str(ch),'-ar','48000','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,ch).copy()
def wr(p, y): subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ac',str(y.shape[1]),'-ar','48000','-i','-','-c:a','pcm_f32le',p],input=y.astype(np.float32).tobytes(),check=True)
def cola(y, seg, x):  # joins the segments with a crossfade of x samples that uses sound from after each cut: total length does not change
    out = None
    for a, b in seg:
        p = y[a:min(len(y), b + x)].copy(); r = np.linspace(0, 1, x)[:, None]
        if out is None: out = p; continue
        p[:x] *= r; k = len(out) - x; out[k:] *= 1 - r; out[k:] += p[:x]; out = np.concatenate([out, p[x:]])
    return out
if __name__ == '__main__':
    F = 1600
    v = rd('assets/voz_final.wav', 1); a = int(2.41 * 48000); wr('out/voz_cort.wav', cola(v, [(0, a), (a + 55 * F, len(v))], 240))
    s = rd('out/sfx.wav', 2); wr('out/sfx_cort.wav', cola(s, [(0, 33 * F), (63 * F, 102 * F), (127 * F, len(s))], 2400))
    subprocess.run(['ffmpeg','-y','-v','error','-i','out/video.mp4','-vf',SEL,'-r','30','-c:v','libx264','-preset','veryfast','-crf','8','-pix_fmt','yuv420p','out/video_cort.mp4'],check=True)
    print('emenda ok')
