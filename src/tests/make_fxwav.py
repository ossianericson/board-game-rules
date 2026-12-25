# Makes src/js/t6_fxwav.js: short sounds of cards and chips cut out of real recordings. Only needed if other sounds are wanted.
# The recordings are "Casino Audio" by Kenney (kenney.nl/assets/casino-audio), Creative Commons Zero: free to use and change, no credit needed.
# Run: python3 make_fxwav.py <folder with cardPlace1.ogg and the others>      Needs ffmpeg, numpy and scipy
import sys,os,subprocess,numpy as np
from scipy.signal import butter,sosfilt,resample_poly
from make_dicewav import mu,RATE
# kind: files with the second where the sound begins and how many milliseconds of it, then the deepest note that is kept
K={'card':([('cardPlace1',.128,95),('cardPlace2',.142,95),('cardPlace4',.250,120)],250),   # laid on the table
   'slide':([('cardSlide5',.100,85),('cardSlide6',.135,85),('cardSlide4',.040,115)],300),  # drawn, or pushed over the table
   'sweep':([('cardShove3',.118,185)],300),                                                # a trick or a pile is taken
   'chip':([('chipLay1',.043,60),('chipLay2',.076,60),('chipsCollide3',.121,60)],300),     # one chip, or a round piece
   'mix':([('cardFan1',.115,490)],250)}                                                    # the pack is shuffled
def cut(f,t,ms,low):
    a=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',os.path.join(sys.argv[1],f+'.ogg'),'-ac','1','-ar','48000','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float)
    a=resample_poly(sosfilt(butter(2,low,'high',fs=48000,output='sos'),a),1,2);i=int(t*RATE);x=a[i:i+int(ms*RATE/1000)].copy()
    x[:24]*=np.linspace(0,1,24);k=int(len(x)*.3);x[-k:]*=np.cos(np.linspace(0,np.pi/2,k))**2;return x
def even(L): # equally loud from a phone, the loudest peak at 0.98
    g=[1/np.sqrt((sosfilt(butter(4,350,'high',fs=RATE,output='sos'),x)**2).mean()) for x in L];m=max(np.abs(x*k).max() for x,k in zip(L,g));return [x*k*.98/m for x,k in zip(L,g)]
if __name__=='__main__':
    q={k:[mu(x) for x in even([cut(f,t,ms,low) for f,t,ms in L])] for k,(L,low) in K.items()}
    o="/* Sounds of real cards and chips for t6_sound.js, made by src/tests/make_fxwav.py from \"Casino Audio\" by Kenney (kenney.nl, Creative Commons Zero).\n   24,000 samples a second, 8 bits (mu-law). card = laid on the table, slide = drawn, sweep = a trick is taken, chip = a chip or a round piece, mix = the pack is shuffled */\nvar FXW={"+',\n'.join(k+':['+',\n'.join("'"+s+"'" for s in L)+']' for k,L in q.items())+'};\n'
    open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../js/t6_fxwav.js'),'w').write(o);print(len(o),'bytes',{k:[len(s)*3//4 for s in L] for k,L in q.items()})
