# Alarga la portada por los lados con su propio cielo, bosque y cementerio, para pantallas anchas
import numpy as np,os
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__));a=np.asarray(Image.open(D+'/portada-gemini.png').convert('RGB')).astype(float);h,w=a.shape[:2]
f=w/667;p=lambda v:int(round(v*f));IZQ,DER=960,560;rng=np.random.default_rng(4)
fila=np.median(a[:,:p(14)],axis=1)                                  # color del cielo en cada fila
L=a[:,:p(88)];R=a[:,p(494):].copy();y0,y1,ys=p(480),p(765),p(745)
bosque=np.median(L,axis=1)                                          # fondo del bosque, sin árboles
bosque[:p(520)]=bosque[p(505):p(520)].mean(0)
k=np.ones(121)/121;bosque[y0:h-20]=np.stack([np.convolve(np.pad(bosque[:,c],60,'edge'),k,'valid') for c in range(3)],1)[y0:h-20]
pies=R[:958];pies[:,:48]=bosque[:958,None];pies[:,126:]=bosque[:958,None]   # quita las patas del dragón
arbol=L[p(500):p(760)];masc=(arbol.mean(2)<bosque[p(500):p(760)].mean(1)[:,None]-13)
def lado(n,izq):
    b=np.repeat(fila[:,None],n,1).copy();X=np.arange(n)
    alt=(y0+p(9)*(1-np.sin((X+(40 if izq else 90))*.013))+p(3)*np.sin(X*.05)).astype(int)//4*4
    if izq: alt[-60:]=(alt[-60:]*np.linspace(1,0,60)+p(488)*np.linspace(0,1,60)).astype(int)//4*4
    for x in range(n): b[alt[x]:,x]=bosque[alt[x]:]
    x=-20
    while x<n:                                                      # árboles sueltos, a distintas alturas
        fl=rng.random()<.5;d=rng.integers(-2,7)*4;A=arbol[:,::-1] if fl else arbol;M=masc[:,::-1] if fl else masc
        s=max(0,-x);e=min(A.shape[1],n-x);yy=p(500)+d;m=M[:,s:e].copy();m[p(130):]=False;z=b[yy:yy+A.shape[0],x+s:x+e];z[m]=A[:,s:e][m]
        c0=np.where(M[p(126):p(130)].mean(0)>.5)[0]
        if len(c0):                                                 # el tronco baja hasta el suelo y se ensancha
            c1,c2=int(np.median(c0))-14,int(np.median(c0))+14
            for y in range(yy+p(130),p(790)):
                g=max(0,(y-p(735))//8*4);u,v=max(0,x+c1-g),min(n,x+c2+g)
                if v>u: b[y,u:v]=(37,51,65)
        x+=int(rng.integers(130,250))
    t=[];q=0;i=0
    while q<n+300: t.append(R if i%2==0 else R[:,::-1]);q+=R.shape[1];i+=1
    s=np.concatenate(t,1)[:,:n] if not izq else np.concatenate(t[::-1],1)[:,-n:]
    al=np.clip((np.arange(h)-ys)/(p(785)-ys),0,1)[:,None,None];cruz=(np.abs(s-bosque[:,None]).max(2)>26)&(np.arange(h)[:,None]>p(742))&~((s[...,0]>s[...,2]+22)|(s[...,1]>s[...,2]+14))
    al=np.maximum(al*np.ones((1,n,1)),cruz[...,None]);b=b*(1-al)+s*al
    return b
i,d=lado(IZQ,1),lado(DER,0)
c=56;r=np.linspace(0,1,c)[None,:,None]                              # fundido corto en las uniones, solo por debajo del horizonte
i[y0:,-c:]=i[y0:,-c:]*(1-r)+a[y0:,:c][:,::-1]*r
d[p(700):,:c]=a[p(700):,-c:][:,::-1]*(1-r)+d[p(700):,:c]*r
o=np.concatenate([i,a,d],1).clip(0,255).astype('uint8')
Image.fromarray(o).save(D+'/lamina.webp',quality=84,method=6);print(o.shape,os.path.getsize(D+'/lamina.webp'))
