import json,sys
from PIL import Image, ImageDraw
L=json.load(open('/tmp/claude-0/s/810331919108/scratchpad/strip/list.json')); n=len(L); cols=8; rows=(n+cols-1)//cols
o=Image.new('RGB',(cols*360,rows*360)); d=ImageDraw.Draw(o)
for i,(f,t) in enumerate(L): x=(i%cols)*360; y=(i//cols)*360; o.paste(Image.open(f),(x,y)); d.text((x+4,y+4),f'{t:.1f}',fill='white')
o.save(sys.argv[1])
