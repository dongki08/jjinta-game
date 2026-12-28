// index.html(게임 본문)을 앱용 완전한 HTML 문서로 감싸 www/index.html 로 출력
import fs from 'fs';
let src = fs.readFileSync('index.html', 'utf8');
src = src.replace(/^<!doctype html>\s*<meta charset="utf-8">\s*<meta name="viewport"[^>]*>\s*/i, '');
fs.mkdirSync('www', { recursive: true });
fs.writeFileSync('www/index.html', `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<meta name="theme-color" content="#1d3b2e">
</head>
<body>
${src}
</body>
</html>
`);
const samples = {};
for (const file of fs.readdirSync('sfx').filter(name=>name.endsWith('.mp3'))) {
  samples[file.slice(0,-4)] = fs.readFileSync('sfx/'+file,'base64');
}
const voices = {}, cast = {}, originals = {};
const students = {};
for (const {text,file,zone,voice} of JSON.parse(fs.readFileSync('voice/manifest.json','utf8'))) {
  const student=file.match(/^student-(\d+-\d+)\.mp3$/);
  if(student)students[student[1]]=text;
  const key = zone == null ? text : zone+'|'+text;
  const data = fs.readFileSync('voice-mix/'+file);
  cast[key]=voice.split(' ')[0];
  if (['student-3-1','reaction-7','enemy-2','reaction-3','reaction-15','boss-0','move-ball','student-2-3','move-chalk','boss-1-5','move-push','student-2-1'].includes(file.slice(0,-4)))
    originals[key]=fs.readFileSync('voice/'+file).toString('base64');
  if (!data.length || voices[key]) throw new Error('비어 있거나 중복된 대사 파일 '+file);
  voices[key] = data.toString('base64');
}
const music = {};
for (const name of ['hall','arena','boss','ko','fair','junior','middle','high','college','alumni']) {
  music[name] = fs.readFileSync('bgm/'+name+'.mp3','base64');
}
const bundle = fs.readFileSync('sfx/NOTICE.txt','utf8')+'\nwindow.gameSamples='+JSON.stringify(samples)+';\nwindow.voiceCast='+JSON.stringify(cast)+';window.heroOriginals='+JSON.stringify(originals)+';window.gameVoices='+JSON.stringify(voices)+';\nwindow.studentTalk='+JSON.stringify(students)+';\nwindow.gameMusic='+JSON.stringify(music)+';\n';
fs.writeFileSync('sounds.js',bundle);
fs.writeFileSync('www/sounds.js',bundle);
