"""Render Taul's little studio theme (36 s, 120 bpm). Uses only synthesized notes."""
import sys, wave
import numpy as np

RATE = 44100
LENGTH = 36
MIX = np.zeros((RATE * LENGTH, 2))
RNG = np.random.default_rng(3361)
TAU = np.pi * 2


def time(length):
    return np.arange(int(length * RATE)) / RATE


def send(beat, samples, pan=0):
    start = int(beat * RATE / 2)
    if start >= len(MIX):
        return
    data = samples[:len(MIX)-start]
    MIX[start:start+len(data)] += data[:, None] * np.sqrt([.5 - .46 * pan, .5 + .46 * pan])


def play(beat, key, patch, level, pan=0, length=1.4):
    t = time(length)
    phase = TAU * 440 * 2 ** ((key - 69) / 12) * t
    if patch == 'felt':
        phase += .025 * np.sin(t * TAU * 3.7)
        v = np.sin(phase) + .29 * np.sin(phase * 2.003) * np.exp(-t * 2.1)
        v += .125 * np.sin(phase * 3.011) * np.exp(-t * 5.7) + .083 * np.sin(phase * 4.012) * np.exp(-t * 6.4)
        v *= (1-np.exp(-t*317)) * np.exp(-t * 2.48)
    elif patch == 'bell':
        v = np.sin(phase + .67 * np.exp(-17*t)*np.sin(phase*3.5))
        v += .115 * np.sin(phase*2.002) + .127 * np.sin(phase*5.026)*np.exp(-t*5.2)
        v *= (1-np.exp(-t*680)) * np.exp(-2.04*t)
    elif patch == 'warm':
        v = .44*np.sin(phase)+.28*np.sin(phase*.995)+.28*np.sin(phase*1.004)+.078*np.sin(phase*2.01)
        v *= (1-np.exp(-t*3.3)) * np.sin(t*np.pi/length)**.65
    else:
        v = np.sin(phase+.098*np.sin(phase))+.21*np.sin(phase*2)*np.exp(-t*2.6)
        v *= (1-np.exp(-t*105))*np.exp(-3.46*t)
    v *= np.clip((length-t)*23,0,1)
    send(beat,level*v,pan)


def kit(beat, kind, level, pan=0):
    t = time(.472)
    noise = RNG.normal(size=len(t))
    if kind == 'thump':
        v = np.sin(TAU*(t*51 + (1-np.exp(-t*39))*2.6)) * np.exp(-t*12)
    elif kind == 'tap':
        v = (np.sin(TAU*t*595)*.56+np.sin(TAU*t*879)*.34)*np.exp(-t*48)
        v += (noise+np.roll(noise,1))*.21*np.exp(-t*21)
    else:
        v = (noise-np.roll(noise,1))*.39*np.exp(-t*40)
    send(beat,level*v*(1-np.exp(-t*940)),pan)


chords = [
    (38,[54,57,61,64]),(33,[52,56,59,61]),(35,[50,54,57,61]),(31,[50,54,57,59]),
    (38,[54,57,61,64]),(33,[52,57,59,64]),(40,[55,59,62,66]),(33,[52,55,59,62]),
    (35,[54,57,61,62]),(31,[50,54,57,59]),(38,[54,57,61,64]),(33,[52,56,59,61]),
    (35,[50,54,57,61]),(31,[50,54,57,59]),(40,[52,55,59,62]),(33,[52,55,59,61]),
    (31,[50,54,57,59]),(38,[54,57,61,64])
]
phrases = [
    [(0,74),(.52,78),(1.53,81),(3,76)],[(.0,73),(1,71),(2,69)],
    [(.02,74),(.5,78),(1.5,81),(2.52,83)],[(.0,81),(.96,78),(1.51,76),(2.5,74)],
    [(0,78),(1,76),(1.5,74),(3,69)],[(0,73),(.5,76),(1.5,81)],
    [(0,79),(1,78),(1.5,76),(2.5,71)],[(0,73),(1,74),(2,76)],
    [(0,78),(.5,81),(1.5,85),(3,83)],[(.0,81),(1,78),(1.5,76),(2.5,74)],
    [(0,74),(.5,78),(1.5,81),(2.5,86)],[(0,85),(1,81),(1.5,76),(3,73)],
    [(0,74),(.5,78),(1,81),(2,83),(3,81)],[(0,79),(1,78),(2.5,74)],
    [(0,71),(.5,74),(1.5,76),(2.5,78)],[(0,76),(2,73)],
    [(0,74),(.52,78),(1.53,81),(3,76)],[(0,74),(.16,78),(.31,81),(.52,86)]
]
for bar,(bass,notes) in enumerate(chords):
    beat=bar*4
    for j,note in enumerate(notes):
        play(beat+j*.017,note,'felt',.101,(j-1.5)*.35,1.9)
        play(beat+j*.022,note,'warm',.039,(-1)**j*.62,2.47)
    for offset,key in phrases[bar]:
        play(beat+offset,key,'bell',.106 if bar<17 else .076,.08,2.08)
        play(beat+offset+.747,key,'felt',.032,-.52,1.03)
    if bar==17:
        play(beat,bass,'bass',.239,0,1.85)
        break
    for j in [1,2,3,5,6,7]:
        play(beat+j*.5+(j%2)*.033,notes[(j+bar)%4]+12,'felt',.047,(-1)**j*.48,.48)
    play(beat,bass,'bass',.284)
    play(beat+2.51,bass+7,'bass',.163)
    if 1<bar<16:
        for offset in [0,2.037]: kit(beat+offset,'thump',.272)
        for offset in [1.026,3.02]: kit(beat+offset,'tap',.145,.19)
        for j in range(8):
            kit(beat+.5*j+.023*(j%2),'hat',.061 if j%2 else .029,(-1)**j*.37)
    if bar in [1,4,7,9,11,15]:
        t=time(.681)
        n=RNG.normal(size=len(t))
        send(beat+2.9,.072*np.convolve(n,np.hanning(19)/9,mode='same')*np.sin(np.pi*t/.681)**3,.31)

for lag,level in [(.093,.113),(.166,.08),(.367,.071),(.519,.053)]:
    n=int(lag*RATE)
    MIX[n:]+=level*MIX[:-n,::-1]
MIX[:1300]*=np.linspace(0,1,1300)[:,None]
MIX[-RATE:]*=np.linspace(1,0,RATE)[:,None]**1.32
MIX=np.tanh(1.5*MIX)
MIX*=.86/max(np.abs(MIX).max(),.01)
with wave.open(sys.argv[1],'wb') as f:
    f.setparams((2,2,RATE,0,'NONE','not compressed'))
    f.writeframes(np.rint(MIX*32767).astype('<i2').tobytes())
