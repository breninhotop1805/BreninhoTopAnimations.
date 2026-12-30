# folha.py video out.jpg t0 t1 fps cols w : contact sheet with timestamps
import sys,subprocess; from PIL import Image,ImageDraw
f,o,a,b,r,c,w=sys.argv[1:]; a,b,r=float(a),float(b),float(r); c,w=int(c),int(w); h=int(w*854/480)
raw=subprocess.run(['ffmpeg','-v','error','-ss',str(a),'-t',str(b-a),'-i',f,'-vf',f'fps={r},scale={w}:{h}','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
n=len(raw)//(w*h*3); I=Image.new('RGB',(c*w,-(-n//c)*h))
for i in range(n):
    q=Image.frombytes('RGB',(w,h),raw[i*w*h*3:(i+1)*w*h*3]); ImageDraw.Draw(q).text((3,2),f'{a+i/r:.2f}',fill='yellow',stroke_width=1,stroke_fill='black'); I.paste(q,(i%c*w,i//c*h))
I.save(o,quality=82)
