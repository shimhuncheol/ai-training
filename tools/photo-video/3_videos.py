import cv2,json,numpy as np,subprocess,math
from PIL import Image,ImageDraw,ImageFont
W,H,F=1280,720,30;cv2.setNumThreads(2)
T=json.load(open('titles.json'));B=json.load(open('beats.json'));bt=B['beats'];D=B['T']
im=[cv2.imread(f'ph/{i:02d}.png') for i in range(1,13)]
big=[cv2.resize(i,None,fx=1.25,fy=1.25,interpolation=cv2.INTER_CUBIC) for i in im]
fp=subprocess.check_output(['fc-match','-f','%{file}|%{index}','Noto Sans CJK KR:bold']).decode().split('|');ft=lambda s:ImageFont.truetype(fp[0],s,index=int(fp[1]))
def ov(draw):
    a=Image.new('RGBA',(W,H));draw(ImageDraw.Draw(a));x=np.array(a);return x[...,2::-1].astype(np.uint8),x[...,3]
def cap(t):
    f=ft(40)
    def d(g):
        w=g.textlength(t,font=f);g.rounded_rectangle((56,H-128,56+w+56,H-56),18,fill=(20,20,20,190));g.text((84,H-92),t,font=f,fill='white',anchor='lm')
    return ov(d)
def ttl(a,b):
    def d(g):
        g.rectangle((0,0,W,H),fill=(0,0,0,110));g.text((W/2,H/2-24),a,font=ft(104),fill='white',anchor='mm');g.text((W/2,H/2+74),b,font=ft(38),fill=(255,229,143),anchor='mm')
    return ov(d)
C=[cap(t) for t in T];TT=ttl('우리 반의 1년','사진 12장으로 만든 이야기')
def z(i,s,dx=0,dy=0):
    k=s/1.25;M=np.float32([[k,0,W/2-W*.625*k+dx],[0,k,H/2-H*.625*k+dy]]);return cv2.warpAffine(big[i],M,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
def lay(f,o,a=1,dy=0):
    c,al=o
    if dy:M=np.float32([[1,0,0],[0,1,dy]]);c=cv2.warpAffine(c,M,(W,H));al=cv2.warpAffine(al,M,(W,H))
    m=cv2.merge([cv2.convertScaleAbs(al,alpha=a)]*3);return cv2.add(cv2.multiply(f,255-m,scale=1/255),cv2.multiply(c,m,scale=1/255))
mix=lambda a,b,t:cv2.addWeighted(a,1-t,b,t,0)
es=lambda t:max(0,min(1,t))**2*(3-2*max(0,min(1,t)));eo=lambda t:1-(1-max(0,min(1,t)))**3
def v1(t):
    P=1.45;X=.45;t0=1.7
    def at(k,t):
        if k<0:return lay(cv2.GaussianBlur(z(0,1.05),(0,0),6),TT)
        u=t-(t0+k*P);return lay(z(k,1.02+.05*u/P),C[k],es((u-.1)/.4))
    k=min(11,math.floor((t-t0)/P));f=at(k,t);u=t-(t0+k*P) if k>=0 else t
    if k<11 or t<t0:
        rem=(t0+(k+1)*P)-t
        if rem<X/2:return mix(f,at(k+1,t),.5-rem/X)
    if k>=0 and u<X/2:return mix(at(k-1,t),f,.5+u/X)
    return f
bg=cv2.GaussianBlur(z(0,1.05),(0,0),6)
cuts=[bt[4+2*i] for i in range(11)]+[bt[26]];hs=[]
hs=[bt[i] for i in range(26,32)]
def v2(t):
    last=max([x for x in bt if x<=t+1e-6] or [0]);e=math.exp(-(t-last)*9)
    if t<bt[4]:
        k=sum(x<=t+1e-6 for x in bt[:4]);return lay(cv2.convertScaleAbs(z([0,3,5,9][k-1],1.04+.06*e),alpha=.82),TT,1)
    if t<bt[26]:
        i=max(j for j in range(11) if cuts[j]<=t+1e-6);u=t-cuts[i];p=eo(u/.22);d=[(1,0),(0,-1),(-1,0),(0,1)][i%4]
        f=z(i,1.03+.055*e+.02*u)
        if p<1:
            pv=z(i-1 if i else 9,1.05);M=lambda dx,dy:np.float32([[1,0,dx],[0,1,dy]])
            a=cv2.warpAffine(pv,M(-d[0]*W*p,-d[1]*H*p),(W,H));b=cv2.warpAffine(f,M(d[0]*W*(1-p),d[1]*H*(1-p)),(W,H));f=cv2.add(a,b)
        f=lay(f,C[i],es(u/.18),(1-eo(u/.25))*60)
        return cv2.add(f,np.full_like(f,int(26*max(0,1-u/.12)))) if u<.12 else f
    if t<bt[32]:
        j=max(q for q in range(6) if hs[q]<=t+1e-6);u=t-hs[j];return z(j*2,1.03+.09*math.exp(-u*10))
    u=t-bt[32];f=z(11,1.16-.14*eo(u/1.6));f=cv2.add(f,np.full_like(f,int(90*max(0,1-u/.35))));o=max(0,(t-(D-.5))/.45);return cv2.convertScaleAbs(f,alpha=1-min(1,o)) if o else f
def enc(fn,dur,out,au=None):
    c=['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(F),'-i','-']+(['-i',au,'-c:a','aac','-b:a','128k'] if au else [])+['-c:v','libx264','-crf','28','-preset','slow','-pix_fmt','yuv420p','-movflags','+faststart',out]
    p=subprocess.Popen(c,stdin=subprocess.PIPE)
    for i in range(int(dur*F)):p.stdin.write(fn(i/F).tobytes())
    p.stdin.close();p.wait()
enc(v1,1.7+12*1.45+.6,'photo-silent.mp4');enc(v2,D,'photo-music.mp4','music.wav')
row=[cv2.resize(v1(t),(426,240)) for t in(.5,1.6,3,4.55,8,17)]+[cv2.resize(v2(t),(426,240)) for t in(.05,bt[4]+.05,bt[6]+.3,bt[7]+.02,bt[8]+.06,bt[27]+.03,bt[32]+.05,bt[32]+1,D-.2,bt[12]+.4,bt[20]+.4,bt[30])]
cv2.imwrite('vs.png',np.vstack([np.hstack(row[i:i+6]) for i in(0,6,12)]))
print('컷 시각과 박자 차이(ms) 최대',round(max(min(abs(math.ceil(c*F-1e-6)/F-x) for x in bt) for c in cuts)*1000))
