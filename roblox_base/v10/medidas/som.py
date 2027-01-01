# efeitos por minuto + fala: ataques fora da faixa da voz + energia
import sys,subprocess,numpy as np,glob,os
for f in sys.argv[1:]:
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','2','-ar','22050','-f','s16le','-'],capture_output=True).stdout,np.int16).astype(np.float32).reshape(-1,2)/32768
    m=a.mean(1); s=(a[:,0]-a[:,1])/2
    n=1024;h=256;w=np.hanning(n); fr=np.lib.stride_tricks.sliding_window_view(m,n)[::h]*w; P=np.abs(np.fft.rfft(fr))**2; q=np.fft.rfftfreq(n,1/22050)
    def on(lo,hi,db):
        e=10*np.log10(P[:,(q>=lo)&(q<hi)].sum(1)+1e-7); d=e[4:]-e[:-4]; o=[];l=-99
        for i in np.where((d>db)&(e[4:]>e.max()-32))[0]:
            if i-l>8:o.append(i)
            l=i
        return len(o)
    T=len(m)/22050; rm=20*np.log10(np.sqrt((m**2).mean())); rs=20*np.log10(np.sqrt((s**2).mean())+1e-9)
    fb=20*np.log10(np.abs(np.lib.stride_tricks.sliding_window_view(m,1102)[::1102]).mean(1)+1e-6); 
    print(os.path.basename(f)[:22],'dur%.0f rms%.1f lado%.1f grave/min %.0f agudo/min %.0f mudo%% %.1f'%(T,rm,rs,on(30,110,14)*60/T,on(6000,10500,14)*60/T,(fb<fb.max()-30).mean()*100))
