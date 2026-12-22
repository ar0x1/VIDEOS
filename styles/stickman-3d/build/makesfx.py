import math, random, struct, wave
SR=44100; DUR=43.5; N=int(SR*DUR)
def write_wav(path, samples):
    with wave.open(path,"wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(b"".join(struct.pack("<h", max(-32767,min(32767,int(s*32767)))) for s in samples))
# ---------- music bed ----------
random.seed(11)
chords=[[110,130.81,164.81],[87.31,110,130.81],[98,123.47,146.83],[82.41,98,123.47]]  # Am F G E-ish gentle
music=[0.0]*N
chord_len=5.4375
for i in range(N):
    t=i/SR
    ci=int(t//chord_len)%4; ct=(t%chord_len)/chord_len
    env=math.sin(math.pi*min(1,ct*1.15))**0.7*0.5+0.18
    v=0.0
    for f in chords[ci]:
        v+=math.sin(2*math.pi*f*t)*0.16+math.sin(2*math.pi*f*2*t)*0.045
    music[i]=v*env*0.5
# pluck melody
notes=[220,261.63,293.66,329.63,392,440]
t=0.4
while t<DUR-1:
    if random.random()<0.72:
        f=random.choice(notes); start=int(t*SR); L=int(0.5*SR)
        for j in range(L):
            if start+j>=N: break
            e=math.exp(-j/SR*7)
            music[start+j]+= (math.sin(2*math.pi*f*j/SR)*0.5+math.sin(2*math.pi*f*2*j/SR)*0.18)*e*0.30
    t+=0.54
write_wav("styles/stickman-3d/build/audio/music.wav", music)
# ---------- sfx track ----------
sfx=[0.0]*N
def add(start, dur, fn, gain=0.5):
    s0=int(start*SR)
    for j in range(int(dur*SR)):
        if s0+j>=N: break
        sfx[s0+j]+=fn(j/SR)*gain
def pop(tt): return math.sin(2*math.pi*(520-2600*tt)*tt)*math.exp(-tt*28)
for cut in [4.91,8.54,11.8,15.05,19.0,23.4,27.43,32.98,38.21]:
    add(cut,0.16,pop,0.55)
add(19.3,0.9,lambda tt: math.sin(2*math.pi*880*tt)*math.exp(-tt*4)+0.6*math.sin(2*math.pi*1320*tt)*math.exp(-tt*5),0.35) # orb chime
add(15.05,0.5,lambda tt: math.sin(2*math.pi*1174*tt)*math.exp(-tt*6),0.30) # shift ding
random.seed(3)
noise=[random.uniform(-1,1) for _ in range(int(0.4*SR))]
lp=0.0; lpnoise=[]
for v in noise: lp=lp*0.82+v*0.18; lpnoise.append(lp)
add(23.4,0.4,lambda tt: lpnoise[min(len(lpnoise)-1,int(tt*SR))]*math.sin(math.pi*tt/0.4),0.7) # rush whoosh
add(32.98,1.2,lambda tt: lpnoise[min(len(lpnoise)-1,int(tt*SR))%len(lpnoise)]*math.sin(math.pi*min(1,tt/1.2))*0.5,0.5) # steam hiss
write_wav("styles/stickman-3d/build/audio/sfx-track.wav", sfx)
print("music + sfx written")
