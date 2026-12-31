# repacks a GLB with textures <= 1024 (jpg when opaque)
import json,struct,io,sys; from PIL import Image
def pack(a,b,mx=1024):
    B=open(a,'rb').read(); n=struct.unpack('<I',B[12:16])[0]; j=json.loads(B[20:20+n]); bn=B[28+n:]; iv={im['bufferView']:k for k,im in enumerate(j.get('images',[])) if 'bufferView' in im}; out=bytearray()
    for k,v in enumerate(j['bufferViews']):
        d=bn[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]
        if k in iv:
            im=Image.open(io.BytesIO(d)); al=im.mode in('RGBA','LA','P') and im.convert('RGBA').getextrema()[3][0]<250; im=im.convert('RGBA' if al else 'RGB'); im.thumbnail((mx,mx),Image.LANCZOS); o=io.BytesIO(); im.save(o,'PNG',optimize=True) if al else im.save(o,'JPEG',quality=88); d=o.getvalue(); j['images'][iv[k]]['mimeType']='image/png' if al else 'image/jpeg'
        while len(out)%4: out.append(0)
        v['byteOffset']=len(out); v['byteLength']=len(d); out+=d
    while len(out)%4: out.append(0)
    j['buffers']=[{'byteLength':len(out)}]; J=json.dumps(j,separators=(',',':')).encode(); J+=b' '*(-len(J)%4)
    open(b,'wb').write(struct.pack('<III',0x46546C67,2,28+len(J)+len(out))+struct.pack('<II',len(J),0x4E4F534A)+J+struct.pack('<II',len(out),0x004E4942)+bytes(out)); return len(out)/1e6
