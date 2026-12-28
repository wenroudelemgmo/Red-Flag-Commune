"""Rebuild the effects and mix three original Sound recordings in work_audio6/{0,1,2}."""
from pathlib import Path
import numpy as np
from scipy import signal
from scipy.io import wavfile
root = Path(__file__).resolve().parents[1]
out = root / 'public/assets/audio/v6'
out.mkdir(exist_ok=True)
rng = np.random.default_rng(1957)
sr = 32000
def save(name,x,db=-19):
    x = signal.sosfilt(signal.butter(2,65,fs=sr,btype='highpass',output='sos'),x,axis=0)
    x = signal.sosfilt(signal.butter(4,4750,fs=sr,output='sos'),x,axis=0)
    x[:32] *= np.linspace(0,1,32).reshape((-1,)+(1,)*(x.ndim-1))
    x[-128:] *= np.linspace(1,0,128).reshape((-1,)+(1,)*(x.ndim-1))
    x *= min(.69/abs(x).max(),10**(db/20)/np.sqrt(np.mean(x*x)))
    wavfile.write(out/(name+'.wav'),sr,np.round(x*32767).astype('<i2'))
    print(name,round(len(x)/sr,2),round(20*np.log10(np.sqrt(np.mean(x*x))),2),round(abs(x).max(),3))
def start(sec):
    global t,mix
    t=np.arange(round(sec*sr))/sr
    mix=np.zeros_like(t)
def strike(at,f,decay,vol,noise=0,drop=0):
    u=np.maximum(0,t-at)
    env=(1-np.exp(-u*1400))*np.exp(-u/decay)
    if noise:
        wave=signal.sosfilt(signal.butter(2,[f,f+noise],fs=sr,btype='bandpass',output='sos'),rng.normal(size=len(t)))
        wave/=wave.std()
    else: wave=np.sin(2*np.pi*f*(u+drop*.013*(1-np.exp(-u/.013))))
    mix[:] += env*wave*vol
for name,hits in {
 'wood_click':[(0,580,.75)],
 'abacus':[(0,760,.65),(.034,1050,.42),(.083,650,.85),(.098,920,.35)],
 'stamp':[(0,195,1),(.028,112,.87),(.091,470,.15)],
 'desk_slam':[(0,104,1),(.01,168,.8),(.11,244,.25),(.149,310,.15)],
 'hammer':[(0,324,1),(.18,397,.73),(.39,320,.95)],
 'latch':[(0,480,.7),(.072,271,1)]
}.items():
    start(hits[-1][0]+(.32 if hits[0][1]<400 else .14))
    for a,f,v in hits:
        strike(a,f, .053 if f<400 else .021,v,drop=.21)
        strike(a,f*1.71,.024,.38*v)
        strike(a,190,.019,v*.64,1800)
        strike(a,110,.068,.22*v,210)
    save(name,mix,-20)
for name in ['paper_flip','chalk','folder']:
    start({'chalk':.23,'paper_flip':.43,'folder':.53}[name])
    for a in np.arange(.002,t[-1]*.78,.006):
        u=a/t[-1]
        f=1300+350*np.sin(19*u) if name=='chalk' else 280+1300*np.sin(u*4)**2
        strike(a,f,.013,(.4+.6*np.cos((u-.37)*7)**2)*rng.uniform(.2,1),320 if name=='chalk' else 1800)
    if name!='chalk': strike(t[-1]*.66,170,.035,1.8,370)
    if name=='folder':strike(.39,147,.032,2)
    save(name,mix,-22)
for name,hits in [('bell',[(0,458)]),('harvest_chime',[(0,306),(.19,462)]),('loudspeaker_bell',[(.06,552),(.48,552)])]:
    start(hits[-1][0]+1.52)
    for a,f in hits:
        for k,v in [(1,1),(1.008,.4),(2.36,.32),(3.81,.15)]:
            strike(a,k*f,.31/k,v)
        strike(a,360,.024,.35,720)
    if name=='loudspeaker_bell':strike(0,640,.02,.7,1200)
    save(name,mix,-24)
start(2.2)
a=0
while a<2.1:
    strike(a,87,.048,1,drop=.5)
    strike(a,85,.042,.73,240)
    strike(a+.021,580,.015,.21,730)
    a+=rng.uniform(.093,.105)/(1+.35*a)
save('tractor_soft',mix*np.minimum(1,t*5)*np.minimum(1,(2.2-t)*2),-22)
for i,name in enumerate(['village_day','rain_monsoon','meeting_murmur']):
    rate,x=wavfile.read(next((root/'work_audio6'/str(i)).glob('*.wav')))
    x=signal.resample_poly(x.astype(float),sr,rate,axis=0)
    n=sr*2
    p=np.linspace(0,np.pi/2,n)[:,None]
    x[n:2*n]=x[n:2*n]*np.sin(p)+x[-n:]*np.cos(p)
    x=x[n:-n]
    cut=np.argmin(np.sum(x[sr:2*sr]**2,axis=1))+sr
    save(name,np.roll(x,-cut,axis=0),-25)
