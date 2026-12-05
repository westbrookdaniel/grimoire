import sys, glob
from PIL import Image
files = sorted(glob.glob(sys.argv[1]))
ims = [Image.open(f).convert('RGB') for f in files]
scale = float(sys.argv[3]) if len(sys.argv) > 3 else 0.5
ims = [i.resize((int(i.width*scale), int(i.height*scale))) for i in ims]
cols = int(sys.argv[4]) if len(sys.argv) > 4 else 5
rows = (len(ims)+cols-1)//cols
w = max(i.width for i in ims); h = max(i.height for i in ims)
o = Image.new('RGB', (cols*(w+6), rows*(h+6)), (40,40,40))
for k, im in enumerate(ims): o.paste(im, ((k%cols)*(w+6), (k//cols)*(h+6)))
o.save(sys.argv[2]); print(o.size, len(ims))
