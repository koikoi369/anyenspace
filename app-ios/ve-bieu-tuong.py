from PIL import Image, ImageFilter, ImageDraw
import sys, math
src=Image.open(sys.argv[1]).convert('RGB'); out=sys.argv[2]
W,H=src.size
BG=(1,47,46)
def nen(n):
    # nền xanh rừng, tâm hơi sáng như logo gốc
    im=Image.new('RGB',(n,n),BG); px=im.load()
    small=64; g=Image.new('RGB',(small,small))
    for y in range(small):
        for x in range(small):
            d=min(1,math.hypot(x-small/2,y-small*0.55)/(small*0.7))
            c0=(6,58,50); c1=(0,38,39)
            g.putpixel((x,y),tuple(int(c0[i]*(1-d)+c1[i]*d) for i in range(3)))
    return g.resize((n,n),Image.BICUBIC)
X0,Y0,X1,Y1=360,50,1160,560
em=src.crop((X0,Y0,X1,Y1))
m=Image.new('L',em.size,0); d=ImageDraw.Draw(m)
d.rectangle((0,0,em.size[0],478-Y0),fill=255); d.rectangle((600-X0,0,em.size[0],492-Y0),fill=255)  # trăng, sao, đồi, nhà, cây
d.rectangle((640-X0,0,845-X0,548-Y0),fill=255)       # mặt nước phản chiếu, bỏ chữ
m=m.filter(ImageFilter.GaussianBlur(6))
# viền ngoài mềm
e=Image.new('L',em.size,0); ImageDraw.Draw(e).rectangle((24,24,em.size[0]-24,em.size[1]-24),fill=255)
e=e.filter(ImageFilter.GaussianBlur(14))
from PIL import ImageChops
m=ImageChops.multiply(m,e)
N=1024; ic=nen(N)
s=960/em.size[0]
em2=em.resize((int(em.size[0]*s),int(em.size[1]*s)),Image.LANCZOS); m2=m.resize(em2.size,Image.LANCZOS)
# phần hình cao ~ (548-50)*s; căn giữa theo chiều dọc
h=int((548-Y0)*s)
ic.paste(em2,((N-em2.size[0])//2,(N-h)//2+10),m2)
ic.save(out+'/icon-1024.png')
# màn chờ: logo đầy đủ
S=2732; sp=nen(S)
lg=src.crop((180,30,W-180,H-60))
lm=Image.new('L',lg.size,0); ImageDraw.Draw(lm).rectangle((40,40,lg.size[0]-40,lg.size[1]-40),fill=255)
lm=lm.filter(ImageFilter.GaussianBlur(25))
k=1000/lg.size[0]; lg=lg.resize((int(lg.size[0]*k),int(lg.size[1]*k)),Image.LANCZOS); lm=lm.resize(lg.size)
sp.paste(lg,((S-lg.size[0])//2,(S-lg.size[1])//2),lm)
sp.save(out+'/splash.png')
