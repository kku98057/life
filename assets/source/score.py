import numpy as np, wave, pathlib
root=pathlib.Path(__file__).resolve().parent.parent/'audio'
sr=32000
rng=np.random.default_rng(107)
def axis(sec): return np.arange(round(sec*sr))/sr
def noise(t,hz,lo=30):
    x=rng.normal(size=len(t))
    f=np.fft.rfftfreq(len(t),1/sr)
    v=np.fft.irfft(np.fft.rfft(x)*(1-np.exp(-(f/lo)**2))*np.exp(-(f/hz)**2),n=len(t))
    return v/np.std(v)
def place(dst,onset,y,amp=1):
    n=int(sr*onset)
    m=min(len(y),len(dst)-n)
    if m>0:dst[n:n+m]+=amp*y[:m]
def sustain(x):
    t=axis(2.2)
    ir=noise(t,4400)*np.exp(-4.1*t)*(1-np.exp(-32*t))
    ir/=np.linalg.norm(ir)
    for time,level in [(0.027,0.48),(0.046,0.42),(0.073,-0.28)]:ir[int(sr*time)]+=level
    n=len(x)+len(t)
    return np.fft.irfft(np.fft.rfft(x,n)*np.fft.rfft(ir,n),n)[:len(x)]
def write(name,x,peak,fade=.1,wet=.12,loop=False):
    if wet:x=x+sustain(x)*wet
    x-=np.mean(x)
    if not loop:
        n=int(sr*fade)
        x[-n:]*=np.linspace(1,0,n)**2
        x[:80]*=np.linspace(0,1,80)
    x*=10**(peak/20)/np.max(abs(x))
    print(name,len(x)/sr,round(10*np.log10(np.mean(x*x)),2),round(np.max(abs(x)),4))
    with wave.open(str(root/(name+'.wav')),'w') as w:
        w.setparams((1,2,sr,0,'NONE','NONE'))
        w.writeframes(np.round(x*32767).astype('<i2').tobytes())
def felt(midi,dur,v):
    freq=440*2**((midi-69)/12)
    t=axis(min(6.8,dur+2.6))
    x=0*t
    for h,level in enumerate([1,.62,.28,.17,.092,.087,.072,.044,.031,.018,.01,.008],1):
        tone=freq*h*(1+.000077*h*h)**.5
        if tone>14500:continue
        phase=6.283185*tone*t+rng.uniform(-1.8,1.8)
        a=np.sin(phase)+.53*np.sin(phase*1.0009)+.32*np.sin(phase*.99932)
        x+=a*level*(v**(.082*h))*np.exp(-t*(.49+.00097*freq+.186*(h-1)))
    x=x*(1-np.exp(-300*t)) + .085*noise(t,2100)*np.exp(-42*t)
    x+=.045*np.sin(2*np.pi*(97*t+2*(1-np.exp(-50*t))))*np.exp(-21*t)
    return v*x*(1-np.exp(-980*t))*np.exp(-3.4*np.maximum(t-dur,0))
def score(name,bars,beat,base):
    length=beat*4*len(bars)+5.8
    x=axis(length)*0
    for j,(notes,line) in enumerate(bars):
        for offset,note in enumerate(notes):
            time=beat*(j*4+[0,.59,1.12,2.62][offset])
            place(x,.32+time+rng.uniform(-.026,.026),felt(note,beat*(4-.61*offset),.38),[.64,.43,.44,.32][offset])
        for offset,n,dyn in line:
            place(x,.35+beat*(4*j+offset)+rng.uniform(-.022,.022),felt(n,beat*2.8,dyn),.74)
    write(name,x,base,1.7,.29)
# 4/4, D major. F# A E D
score('a-place-for-two',[
([38,50,57,64],[(.55,66,.82),(1.62,69,.73),(2.55,64,.72),(3.05,62,.55)]),
([35,47,54,62],[(1,61,.48),(2,62,.66),(3.32,66,.64)]),
([31,43,50,59],[(0,69,.63),(.92,71,.70),(2.15,74,.77),(3.48,69,.54)]),
([33,45,52,61],[(.42,64,.72),(1.8,62,.62),(2.7,61,.53)]),
([35,47,54,62],[(.51,66,.73),(1.6,69,.63),(2.5,64,.61),(3.05,62,.54)]),
([30,42,49,57],[(1,61,.66),(1.64,62,.55),(2.26,66,.62),(3.38,64,.45)]),
([31,43,50,59],[(.06,62,.77),(1.04,59,.52),(2.66,57,.46)]),
([33,45,52,57],[(.38,64,.62),(1.54,61,.51),(3.54,57,.45)]),
([38,45,54,62],[(.12,62,.61),(1.57,69,.36)])],.95,-5.3)
score('the-same-words',[
([43,50,59],[(.43,78,.59),(1.6,81,.56),(2.48,76,.50),(3.04,74,.53)]),
([42,50,57],[(1.38,69,.54),(2.14,66,.46)]),
([40,47,55],[(.4,66,.56),(1.63,69,.54),(2.42,64,.5),(3.19,62,.42)]),
([38,45,54],[(.03,62,.47),(1.52,74,.29)])],1.11,-6.3)
t=axis(14)
x=.22*noise(t,1150,100)+.08*noise(t,7800,1300)
for _ in range(2450):
    z=axis(.11)
    f=rng.uniform(560,4100)
    y=(noise(z,f*1.4)+.6*np.sin(6.28*f*z))*np.exp(-z*rng.uniform(42,190))*(1-np.exp(-2500*z))
    place(x,rng.uniform(0,13.89),y,rng.random()**4*.71)
write('rain',x,-11,wet=0,loop=True)
t=axis(1.1)
x=t*0
for pos,k in [(.07,.63),(.116,.43),(.244,1),(.33,.29)]:
    z=axis(.7)
    y=sum(np.sin(6.283*z*f*rng.uniform(.988,1.012)) for f in [1842,2650,3273,4694,6528])*np.exp(-19*z)
    place(x,pos,y+1.3*noise(z,4900)*np.exp(-165*z),k)
write('key',x,-14)
t=axis(2.9)
x=sum(np.sin(6.283*h*(46*t+1.7*np.sin(t*3.8)))*.35/h for h in range(1,10))
x+=.28*noise(t,2800,420)*np.exp(-((t-.72)/.39)**2)
for pos in [.38,1.24]:
    z=axis(.58)
    place(x,pos,(noise(z,600)+np.sin(6.283*118*z))*np.exp(-22*z),.46)
write('bus',x*np.minimum(1,t*2),-9,1.25)
t=axis(1.15)
write('breath',noise(t,1450,190)*np.exp(-((t-.38)/.206)**2),-13,.15)
t=axis(1.2)
x=noise(t,5500,1150)*(.31*np.exp(-((t-.28)/.14)**2)+.44*np.exp(-((t-.55)/.064)**2))
x+=noise(t,620)*.35*np.exp(-((t-.46)/.16)**2)
write('page',x,-12)

