# Dò nét logo PNG thành SVG gọn (pip install potracer). Đã dùng để làm img/dong-hanh/nho/*.svg ngày 29/11.
import sys,numpy as np,potrace
from PIL import Image
def layer(a,mask):
    bm=potrace.Bitmap(~mask);pl=bm.trace(turdsize=4,alphamax=1.0,opticurve=True,opttolerance=0.3)
    d=[]
    f=lambda p:f"{p.x:.1f} {p.y:.1f}"
    for c in pl:
        d.append("M"+f(c.start_point))
        for s in c.segments:
            if s.is_corner:d.append("L"+f(s.c)+"L"+f(s.end_point))
            else:d.append("C"+f(s.c1)+" "+f(s.c2)+" "+f(s.end_point))
        d.append("Z")
    return "".join(d)
def run(src,out,layers,scale=1):
    im=Image.open(src).convert('RGBA')
    if scale!=1: im=im.resize((round(im.width*scale),round(im.height*scale)),Image.LANCZOS)
    a=np.asarray(im).astype(int);W,H=im.width,im.height
    paths=[]
    for color,fn in layers:
        m=fn(a)
        paths.append(f'<path fill="{color}" d="{layer(a,m)}"/>')
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">'+"".join(paths)+'</svg>'
    open(out,'w').write(svg);print(out,len(svg))
op=lambda a:a[...,3]>128
D='img/dong-hanh/'
run(D+'logo-halan-cham.png','img/dong-hanh/nho/logo-halan-cham.svg',[('#782a2c',op)])
run(D+'logo-pines-icon.png','img/dong-hanh/nho/logo-pines-icon.svg',[('#fff',op)],.5)
run(D+'logo-pines-chu.png','img/dong-hanh/nho/logo-pines-chu.svg',[('#fff',op)],.5)
orange=lambda a:(a[...,3]>128)&(a[...,0]>a[...,2]+40)
purple=lambda a:(a[...,3]>128)&~((a[...,0]>a[...,2]+40))
run(D+'logo-msslim.png','img/dong-hanh/nho/logo-msslim.svg',[('#5a3184',purple),('#f08a24',orange)])
