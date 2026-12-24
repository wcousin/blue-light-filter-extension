# Original ambient bed, synthesised here so there is no licence to clear.
import numpy as np, wave, sys
sr=44100; dur=float(sys.argv[1]); n=int(sr*dur); t=np.arange(n)/sr; L=np.zeros(n); R=np.zeros(n)
f=lambda m:440*2**((m-69)/12)
chords=[(45,52,57,60,64),(41,48,57,60,65),(48,55,60,64,67),(43,50,59,62,67)]
bar=3.2; k=0
while k*bar<dur:
    c=chords[k%4]; s=k*bar
    e=np.clip((t-s)/1.0,0,1)*np.clip((s+bar+1.0-t)/1.0,0,1)
    for j,m in enumerate(c):
        for d,ch in ((.9985,L),(1.0015,R)):
            for h,a in ((1,1),(2,.22),(3,.07)): ch+=e*a*.09*np.sin(2*np.pi*f(m)*d*h*t+j)
    for i in range(8):
        p=s+i*bar/8; q=t-p; w=(q>=0)&(q<1.6); m=c[[1,3,4,2,3,4,2,3][i]]+12
        x=np.zeros(n); x[w]=.10*np.exp(-q[w]*3.5)*np.minimum(q[w]/.008,1)*np.sin(2*np.pi*f(m)*q[w])
        pan=.35+.3*(i%2); L+=x*(1-pan); R+=x*pan
    k+=1
x=np.stack([L,R],1); x/=np.abs(x).max()*1.25
w=wave.open('music.wav','wb'); w.setparams((2,2,sr,0,'NONE','')); w.writeframes((x*32767).astype('<i2').tobytes())
