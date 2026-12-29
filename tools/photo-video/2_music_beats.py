import numpy as np,json
from scipy.io import wavfile
from scipy.signal import butter,sosfilt,stft
sr=44100;BPM=112;b=60/BPM;T=36*b+1.6;n=int(T*sr);L=np.zeros(n);R_=np.zeros(n);rng=np.random.default_rng(3)
def add(t,x,g=1,p=0):
    i=int(t*sr);x=x[:max(0,n-i)];L[i:i+len(x)]+=x*g*(1-max(0,p));R_[i:i+len(x)]+=x*g*(1+min(0,p))
f=lambda m:440*2**((m-69)/12)
def pluck(m,d=.7):
    t=np.arange(int(d*sr))/sr;w=f(m);return (np.sin(2*np.pi*w*t)+.5*np.sin(4*np.pi*w*t)*np.exp(-t*6)+.22*np.sin(8*np.pi*w*t)*np.exp(-t*14))*np.exp(-t*5)*np.minimum(1,t*300)
def pad(m,d):
    t=np.arange(int(d*sr))/sr;x=sum(np.sin(2*np.pi*f(m)*k*t+q)/k**1.6 for k,q in((1,0),(2,1),(3,2)))+np.sin(2*np.pi*f(m)*1.004*t);e=np.minimum(1,t/.15)*np.minimum(1,(d-t)/.2);return x*e
def bass(m,d):
    t=np.arange(int(d*sr))/sr;return (np.sin(2*np.pi*f(m)*t)+.3*np.sin(4*np.pi*f(m)*t))*np.minimum(1,t*120)*np.exp(-t*2.6)
def kick():
    t=np.arange(int(.3*sr))/sr;return np.sin(2*np.pi*(48*t+26*(1-np.exp(-t*32))/6))*np.exp(-t*13)
def nz(d,lo,hi,k):
    t=np.arange(int(d*sr))/sr;return sosfilt(butter(2,[lo,hi],'band',fs=sr,output='sos'),rng.standard_normal(len(t)))*np.exp(-t*k)
ch=[(60,64,67,72),(67,71,74,79),(69,72,76,81),(65,69,72,77)];mel=[79,76,72,76,79,81,79,76,74,79,83,79,74,71,74,79,76,81,84,81,76,72,76,81,77,81,84,81,77,72,77,79]
for bar in range(9):
    t0=bar*4*b;c=ch[bar%4] if bar<8 else ch[0];last=bar==8
    for m in c[:3]:add(t0,pad(m-12 if m>66 else m,4*b if not last else 4*b+1.4),.045)
    if last:
        for m in c+(84,):add(t0,pluck(m,2.4),.18)
        add(t0,bass(36,2),.5);add(t0,kick(),.9);add(t0,nz(1.6,3000,12000,3),.12);continue
    for k in range(4):
        t=t0+k*b
        if bar>=1:add(t,kick(),.85)
        if bar>=1 and k%2:add(t,nz(.2,900,6000,24),.42)
        if bar>=1:add(t+b/2,nz(.06,6000,14000,60),.2,.3);add(t,nz(.05,6000,14000,80),.12,-.3)
        add(t,bass(c[0]-24,b*.95),.34)
        if k%2==0:add(t+b*1.5,bass(c[0]-12,b*.4),.2)
    for k in range(8):add(t0+k*b/2,pluck(c[[0,2,1,3,2,1,3,2][k]]),.11,.4 if k%2 else -.4)
    if bar>=2:
        for k in range(4):add(t0+k*b,pluck(mel[(bar-2)*4%32+k],.9),.17)
x=np.stack([L,R_],1);fo=int(1.3*sr);x[-fo:]*=np.linspace(1,0,fo)[:,None]**1.5;x=np.tanh(x*1.25);x/=abs(x).max()/.86
wavfile.write('music.wav',sr,(x*32767).astype(np.int16))
# --- 박자 분석: 만든 정보는 쓰지 않고 음악 파일만 듣고 찾는다
sr,y=wavfile.read('music.wav');y=y.mean(1)/32768;hop=256
fq,tt,Z=stft(y,sr,nperseg=1024,noverlap=1024-hop);M=np.log1p(80*abs(Z));o=np.maximum(0,np.diff(M,axis=1)).sum(0);o=o-np.convolve(o,np.ones(43)/43,'same');o=np.maximum(o,0);fr=sr/hop
best=max(((sum(np.interp(np.arange(ph,len(o)-1,fr*60/q),np.arange(len(o)),o).sum() for _ in(0,))/len(np.arange(ph,len(o)-1,fr*60/q))**.5,q,ph) for q in np.arange(80,150,.5) for ph in np.arange(0,fr*60/q,1)),key=lambda v:v[0])
q,ph=best[1],best[2];q,ph=max(((np.interp(np.arange(p,len(o)-1,fr*60/z),np.arange(len(o)),o).sum(),z,p) for z in np.arange(q-.6,q+.6,.05) for p in np.arange(max(0,ph-4),ph+4,.25)),key=lambda v:v[0])[1:]
bt=tt[0]+(np.arange(ph,len(o),fr*60/q)+1)*hop/sr
if bt[0]>30/q:bt=np.r_[bt[0]-60/q,bt]
bt=bt[bt<36*b+.05];true=np.arange(len(bt))*b
print('찾은 빠르기',round(q,2),'실제',BPM,'박자 수',len(bt),'최대 오차(ms)',round(max(abs(t-true[np.argmin(abs(true-t))]) for t in bt)*1000),'길이',round(T,2))
json.dump({'beats':[max(0,float(t)) for t in bt],'T':T},open('beats.json','w'))
