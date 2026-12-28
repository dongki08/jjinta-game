"""Render existing Korean game dialogue with a fixed mix per actor and role."""
import json, subprocess, pathlib, concurrent.futures
src=pathlib.Path('voice')
out=pathlib.Path('voice-mix')
out.mkdir(exist_ok=True)
# Tempo, pitch / formant ratio, chest presence, articulation, air.
boss=[(.91,.84,4,-2,-2),(.98,.94,1,3,-1),(1.07,1.02,-2,2,2),(1.04,.90,2,1,1),(.90,.83,5,-2,-2)]
student=[(1.06,1.03,-1,1,2),(1.08,.96,1,2,1),(.94,1.015,-2,-1,2),(1.03,1.055,-1,2,1),(.96,.92,3,-1,-1)]
hero=[(1.01,.95,1,1,0),(.98,.89,2,2,0),(1.045,1.025,-1,1,1),(.94,.93,2,1,-1),(1.06,1.03,-2,2,2),(1.015,.95,2,0,-1),(.96,.895,3,-1,-2)]
names=['시우','지훈','도현','태오','준서','하준','유찬']
heroes=['시우','준서','태오','지훈','도현','하준','유찬']
def mix(row):
    name=row['voice'].split()[0]
    file=row['file']
    kind=file.split('-')[0]
    if kind in ['boss','low','move']: profile=boss[names.index(name)]
    elif kind in ['hero','rage','yard']: profile=hero[heroes.index(name)]
    else: profile=student[names.index(name)]
    tempo,pitch,body,bite,air=profile
    if kind=='fear':tempo*=1.045
    if kind=='move':tempo*=1.04
    filters=f'aresample=44100,asetrate={round(44100*pitch)},aresample=44100,atempo={tempo/pitch:.5f},highpass=f=75,equalizer=f=195:t=q:w=1:g={body},equalizer=f=2100:t=q:w=1.1:g={bite},treble=g={air}:f=5900,alimiter=limit=0.88:level=0:latency=1'
    subprocess.run(['ffmpeg','-v','error','-y','-i',str(src/file),'-af',filters,'-ar','44100','-ac','1','-b:a','112k',str(out/file)],check=True)
rows=json.loads((src/'manifest.json').read_text(encoding='utf8'))
with concurrent.futures.ThreadPoolExecutor(3) as pool:list(pool.map(mix,rows))
print(len(rows),'voices mixed')
