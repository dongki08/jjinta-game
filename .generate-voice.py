import asyncio, re, json, pathlib, sys
sys.path.insert(0, str(pathlib.Path('.tts-deps').resolve()))
import edge_tts
src = pathlib.Path('index.html').read_text(encoding='utf-8')
out = pathlib.Path('voice')
out.mkdir(exist_ok=True)
jobs = []
def add(name, line, speaker, pitch):
    jobs.append((name,line,speaker,pitch))
for cue, values in re.findall(r"(\w+):\[(.*?)\]", src.split('const lines={')[1].split('};')[0]):
    role,*lines = re.findall(r"'([^']*)'",values)
    for i,line in enumerate(lines):
        add(f'{cue}-{i}',line,'ko-KR-SunHiNeural' if role=='학생' else 'ko-KR-InJoonNeural', '+20Hz')
for zone,row in enumerate(src.split('const bossTalk=[')[1].split('];')[0].strip().splitlines()):
    for i,line in enumerate(re.findall(r"'([^']*)'",row)):
        add(f'boss-{zone}-{i}',line,'ko-KR-InJoonNeural' if zone!=2 else 'ko-KR-SunHiNeural',f'+{[15,25,30,10,5][zone]}Hz')
for key,line in re.findall(r"(\w+):'([^']*)'",src.split('const moveTalk={')[1].split('};')[0]):
    add(f'move-{key}',line,'ko-KR-InJoonNeural','+20Hz')
add('boss-snack','잠깐, 간식 타임!','ko-KR-InJoonNeural','+20Hz')
add('boss-low','으잉, 아직 안 끝났거든!','ko-KR-InJoonNeural','+20Hz')
async def main():
    sem=asyncio.Semaphore(4)
    async def render(job):
        name,line,speaker,pitch=job
        path=out/(name+'.mp3')
        async with sem:
            if not path.exists() or path.stat().st_size==0:
                await edge_tts.Communicate(line,speaker,pitch=pitch,rate='+8%').save(str(path))
            print(name, path.stat().st_size, flush=True)
    results=await asyncio.gather(*(render(job) for job in jobs),return_exceptions=True)
    (out/'manifest.json').write_text(json.dumps([dict(file=n+'.mp3',text=t,voice=v,pitch=p) for n,t,v,p in jobs],ensure_ascii=False,indent=2),encoding='utf-8')
    for job,result in zip(jobs,results):
        if isinstance(result,Exception): print('FAILED',job[0],repr(result))
    if any(isinstance(r,Exception) for r in results): sys.exit(1)
asyncio.run(main())
