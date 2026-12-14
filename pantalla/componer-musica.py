# Música original para la pantalla del auto: compuesta nota por nota, sin derechos de terceros.
import mido, random, subprocess, numpy as np, wave, os
random.seed(7)
os.chdir(os.path.dirname(os.path.abspath(__file__)))
BPM, T = 88, 480
ev = []
def nota(ch, n, beat, dur, vel, hum=8):
    t = max(0, int(beat*T) + random.randint(-hum, hum))
    v = max(1, min(127, vel + random.randint(-5, 5)))
    ev.append((t, 1, ch, n, v)); ev.append((t + max(30, int(dur*T)), 0, ch, n, 0))
# canales: 0 piano eléctrico, 1 guitarra, 2 bajo, 3 vibráfono, 4 colchón, 5 flauta, 9 percusión
PROG = {0: 4, 1: 24, 2: 33, 3: 11, 4: 89, 5: 73}
VOL = {0: 92, 1: 78, 2: 88, 3: 80, 4: 48, 5: 70, 9: 70}
# acorde: (bajo, voces)
C = {
 'F':  (41, [57, 60, 64, 67]), 'Em': (40, [55, 59, 62, 64]), 'A7': (45, [55, 58, 61, 64]),
 'Dm': (38, [53, 57, 60, 64]), 'Cm': (36, [51, 55, 58, 62]), 'F7': (41, [51, 57, 60, 62]),
 'Bb': (46, [57, 60, 62, 65]), 'Am': (45, [55, 57, 60, 64]), 'Gm': (43, [53, 57, 58, 62]),
 'C7': (36, [53, 55, 58, 62]), 'C9': (36, [52, 55, 58, 62]), 'F6': (41, [57, 60, 62, 67]),
}
A = [['F'], ['Em', 'A7'], ['Dm'], ['Cm', 'F7'], ['Bb'], ['Am'], ['Gm'], ['C7']]
B = [['Bb'], ['C9'], ['Am'], ['Dm'], ['Gm'], ['C7'], ['F'], ['F6', 'C7']]
# melodías de 8 compases: (pulso dentro de la frase, nota, duración)
M1 = [(0,76,1.5),(1.5,77,.5),(2,81,2), (4,79,1),(5,76,1),(6,73,2), (8,74,1.5),(9.5,76,.5),(10,77,2), (12,75,1),(13,74,1),(14,72,1),(15,69,1),
      (16,74,1.5),(17.5,77,.5),(18,81,2), (20,79,1.5),(21.5,76,.5),(22,72,2), (24,70,1),(25,74,1),(26,77,1),(27,81,1), (28,79,3)]
M2 = [(0,81,.75),(.75,79,.25),(1,77,1),(2,74,2), (4,76,.75),(4.75,77,.25),(5,79,1),(6,82,2), (8,81,1.5),(9.5,79,.5),(10,76,2), (12,77,1),(13,81,1),(14,84,2),
      (16,82,1.5),(17.5,81,.5),(18,77,2), (20,79,1),(21,76,1),(22,72,2), (24,76,1),(25,77,1),(26,81,2), (28,77,3)]
M3 = [(1,69,1),(2,72,2), (5,71,1),(6,73,2), (9,69,1),(10,72,2), (13,70,1),(14,69,2), (17,70,1),(18,74,2), (21,72,1),(22,76,2), (25,74,1),(26,77,2), (29,76,2)]

def ep(chords, b0, vel=58, lleno=True):
    for i, bar in enumerate(chords):
        b = b0 + i*4; parte = 4/len(bar)
        for j, c in enumerate(bar):
            s = b + j*parte; bajo, voces = C[c]
            for k, n in enumerate(voces): nota(0, n, s + k*.018, parte*.7 if lleno else parte*.95, vel - k)
            if lleno and len(bar) == 1:
                for n in voces[1:]: nota(0, n, s + 2.5, 1.3, vel - 16)
def guitarra(chords, b0, vel=50):
    for i, bar in enumerate(chords):
        for k, pos in enumerate([0, .5, 1, 1.5, 2, 2.5, 3, 3.5]):
            c = bar[int(pos // (4/len(bar)))]; v = C[c][1]
            n = [v[0], v[2], v[1], v[3], v[2], v[1], v[3], v[2]][k] + 12
            nota(1, n, b0 + i*4 + pos, .9, vel + (8 if k in (0, 3, 6) else 0))
def bajo(chords, b0, vel=70):
    for i, bar in enumerate(chords):
        b = b0 + i*4
        if len(bar) == 2:
            for j, c in enumerate(bar): nota(2, C[c][0], b + j*2, 1.4, vel); nota(2, C[c][0], b + j*2 + 1.5, .4, vel - 18)
        else:
            r = C[bar[0]][0]
            nota(2, r, b, 1.4, vel); nota(2, r, b + 1.5, .45, vel - 20); nota(2, r + 7, b + 2, 1.3, vel - 6); nota(2, r + 12 if r < 41 else r, b + 3.5, .45, vel - 18)
def colchon(chords, b0, vel=44):
    for i, bar in enumerate(chords):
        for j, c in enumerate(bar):
            for n in C[c][1][1:]: nota(4, n, b0 + i*4 + j*4/len(bar), 4/len(bar)*1.02, vel, 2)
def bateria(n_bars, b0, fuerza=1.0, shaker=True):
    for i in range(n_bars):
        b = b0 + i*4
        nota(9, 36, b, .2, int(56*fuerza), 3); nota(9, 36, b + 2.5, .2, int(42*fuerza), 3)
        nota(9, 37, b + 1, .2, int(44*fuerza), 5); nota(9, 37, b + 3, .2, int(48*fuerza), 5)
        for k in range(8):
            nota(9, 42, b + k*.5 + (.04 if k % 2 else 0), .1, int((34 if k % 2 == 0 else 22)*fuerza), 5)
        if shaker:
            for k in range(16): nota(9, 70, b + k*.25, .1, int((24 if k % 4 == 2 else 13)*fuerza), 4)
        if i % 8 == 7: nota(9, 49, b + 4, 1, int(24*fuerza), 2) if False else nota(9, 45, b + 3.5, .2, int(38*fuerza))
def melodia(m, b0, ch, vel=62, oct=0):
    for s, n, d in m: nota(ch, n + oct, b0 + s, d*.95, vel)

# estructura: 11 bloques de 8 compases = 88 compases = 4 minutos
b = 0
def bloque(): 
    global b; x = b; b += 32; return x
x=bloque(); ep(A,x,56,False); colchon(A,x)                                         # entrada
x=bloque(); ep(A,x); bajo(A,x); bateria(8,x,.75,False); melodia(M3,x,3,52)
x=bloque(); ep(A,x); bajo(A,x); bateria(8,x); melodia(M1,x,3,66)
x=bloque(); ep(B,x); bajo(B,x); bateria(8,x); guitarra(B,x); melodia(M2,x,3,66)
x=bloque(); guitarra(A,x,58); bajo(A,x,64); colchon(A,x); bateria(8,x,.6); melodia(M1,x,5,58)
x=bloque(); ep(B,x,54); bajo(B,x); bateria(8,x,.9); melodia(M3,x,5,56,12)
x=bloque(); ep(A,x,50,False); colchon(A,x,50); guitarra(A,x,40)                   # respiro
x=bloque(); ep(A,x); bajo(A,x); bateria(8,x); guitarra(A,x,44); melodia(M2,x,3,68)
x=bloque(); ep(B,x); bajo(B,x); bateria(8,x); colchon(B,x); melodia(M1,x,5,60)
x=bloque(); ep(B,x); bajo(B,x); bateria(8,x,.85); guitarra(B,x); melodia(M2,x,3,60)
x=bloque(); ep(A,x,54,False); bajo(A,x,58); colchon(A,x); melodia(M3,x,3,50)        # vuelta al principio
LARGO = b*60/BPM

mid = mido.MidiFile(ticks_per_beat=T); tr = mido.MidiTrack(); mid.tracks.append(tr)
tr.append(mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(BPM)))
for ch in list(PROG) + [9]:
    if ch in PROG: tr.append(mido.Message('program_change', channel=ch, program=PROG[ch]))
    tr.append(mido.Message('control_change', channel=ch, control=7, value=VOL[ch]))
    tr.append(mido.Message('control_change', channel=ch, control=91, value=30 if ch == 2 else 60))
    tr.append(mido.Message('control_change', channel=ch, control=93, value=0))
    tr.append(mido.Message('control_change', channel=ch, control=10, value={1: 42, 3: 82, 5: 50, 9: 70}.get(ch, 64)))
antes = 0
for t, on, ch, n, v in sorted(ev, key=lambda e: (e[0], e[1])):
    tr.append(mido.Message('note_on' if on else 'note_off', channel=ch, note=n, velocity=v, time=t - antes)); antes = t
mid.save('m.mid')
subprocess.run(['fluidsynth', '-ni', '-g', '0.5', '-r', '44100', '-o', 'synth.reverb.room-size=0.6', '-o', 'synth.reverb.level=0.45',
                '-o', 'synth.chorus.active=0', '-F', 'crudo.wav', '/usr/share/sounds/sf2/FluidR3_GM.sf2', 'm.mid'], check=True, stdout=subprocess.DEVNULL)
w = wave.open('crudo.wav'); x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).reshape(-1, 2).astype(np.float32)
# La cola del final se suma al principio para que la repetición no se note.
L = int(round(LARGO*44100)); y = x[:L].copy(); cola = x[L:]; y[:len(cola)] += cola[:L]
pico = np.abs(y).max(); y *= 30000/pico
o = wave.open('loop.wav', 'wb'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(44100); o.writeframes(y.astype(np.int16).tobytes()); o.close()
filtro = 'highpass=f=35,lowpass=f=13000,acompressor=threshold=-20dB:ratio=2:attack=20:release=250,loudnorm=I=-16:TP=-1.5:LRA=9'
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', 'loop.wav', '-af', filtro, '-ar', '44100', 'final.wav'], check=True)
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', 'final.wav', '-c:a', 'libvorbis', '-q:a', '3', 'musica.ogg'], check=True)
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', 'final.wav', '-c:a', 'libmp3lame', '-b:a', '160k', 'musica.mp3'], check=True)
print('segundos', round(LARGO, 1), 'notas', len(ev)//2)
