"""Create the original music bed, then mix the approved Noam take and master the pilot."""
import argparse
from pathlib import Path
import subprocess as sp

import numpy as np

args = argparse.ArgumentParser()
args.add_argument('--ffmpeg', default='ffmpeg')
args.add_argument('--out', type=Path, default=Path(__file__).with_name('pump-noam.mp4'))
opt = args.parse_args()
work = Path('test-results/pump')
rate = 48000
size = rate * 12
mix = np.zeros((size,2))
rng = np.random.default_rng(12)


def layer(start, wave, pan):
    i = round(rate*start)
    length = min(size-i,len(wave))
    mix[i:i+length] += wave[:length,None] * np.sqrt([1-pan,1+pan])


def note(start, key, volume, pan, soft=False):
    t = np.arange(rate*4)/rate
    angle = 2*np.pi*440*2**((key-69)/12)*t
    if soft:
        tone = .54*np.sin(angle)+.46*np.sin(angle*1.003)+.13*np.sin(angle*2.001)
        envelope = (1-np.exp(-t*4))*np.exp(-t*1.03)
    else:
        tone = np.sin(angle+.9*np.exp(-t*12)*np.sin(angle*1.997))
        tone += .14*np.sin(angle*3.013)*np.exp(-t*5)
        envelope = (1-np.exp(-t*160))*np.exp(-t*3.1)
    layer(start,volume*tone*envelope*np.minimum(1.,(4-t)*4),pan)


# Sparse, overlapping voicings. The high notes follow gestures in the film.
for when, chord in [(0,[50,57,61,66]),(2.68,[47,54,62,69]),(5.04,[43,50,59,66]),
                    (7.52,[45,52,59,62]),(9.85,[50,57,61,66])]:
    for i,key in enumerate(chord):
        note(when+i*.064,key,.012,i*.35-.55,True)
for start,key,amp,pan in [(0.04,69,.016,-.35),(.48,73,.012,-.22),(.91,76,.010,.25),
                          (2.75,66,.009,-.35),(3.22,69,.014,.13),(4.81,71,.014,.32),
                          (6.20,74,.017,-.26),(6.58,78,.010,.26),(7.49,76,.009,.17),
                          (8.37,71,.008,-.25),(9.94,69,.013,.25),(10.91,74,.016,-.12)]:
    note(start,key,amp,pan)
    note(start+.27,key,amp*.22,-pan)

for start, length, volume in [(.04,.84,.004),(2.42,1.89,.011),(5.24,1.11,.008),
                              (9.55,.99,.007),(10.77,.35,.004)]:
    t = np.linspace(-1,1,round(length*rate))
    air = np.convolve(rng.normal(size=len(t)),np.hanning(58)/np.sqrt(22),mode='same')
    wind = air*np.exp(-6*t*t)*volume
    layer(start,wind*(1.-t)*.6,-.86)
    layer(start,wind*(1.+t)*.6,.86)

mix *= np.minimum(1.,(12-np.arange(size)/rate)*2.4)[:,None]
ff = [opt.ffmpeg,'-y','-loglevel','error']
sp.run(ff+['-f','f32le','-ar',str(rate),'-ac','2','-i','-','-i','public/audio/pump.mp3',
           '-filter_complex','[1:a]atempo=1.065,aresample=48000,pan=stereo|c0=c0|c1=c0[voice];'
           '[voice][0:a]amix=inputs=2:normalize=0:duration=longest,atrim=end=12,afade=t=out:st=11.92:d=0.08',
           '-c:a','aac','-b:a','192k',str(work/'mix.m4a')],input=mix.astype('<f4').tobytes(),check=True)
sp.run(ff+['-i',str(work/'picture.mp4'),'-i',str(work/'mix.m4a'),
           '-i',str(Path(__file__).with_name('he.srt')),
           '-map','0:v','-map','1:a','-map','2:s','-c','copy','-c:s','mov_text',
           '-metadata:s:s:0','language=heb','-disposition:s:0','0',
           '-metadata','title=איך משאבת אינסולין עובדת? | Noam · elevenlabs.io',
           '-metadata','artist=Noam · elevenlabs.io','-metadata:s:a:0','language=heb',
           '-movflags','+faststart', str(opt.out)],check=True)
