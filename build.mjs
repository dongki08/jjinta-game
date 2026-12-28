// index.html(게임 본문)을 앱용 완전한 HTML 문서로 감싸 www/index.html 로 출력
// 앱은 오프라인에서도 돌아가야 하므로 Three.js를 CDN 대신 www/three.min.js 로 넣는다
import fs from 'fs';
const CDN = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
let src = fs.readFileSync('index.html', 'utf8');
src = src.replace(/^<!doctype html>\s*<meta charset="utf-8">\s*<meta name="viewport"[^>]*>\s*/i, '');
// 3D(three.js) 버전일 때만 로컬 파일로 교체. 지금 도트 버전은 외부 스크립트가 없음
const uses3d = src.includes(CDN);
if (uses3d) src = src.replace(CDN, 'three.min.js');
fs.mkdirSync('www', { recursive: true });
if (uses3d) fs.copyFileSync('vendor/three.min.js', 'www/three.min.js');
else if (fs.existsSync('www/three.min.js')) fs.unlinkSync('www/three.min.js');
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
console.log('www/ 생성 완료' + (uses3d ? ' (three.js 포함)' : ''));
const samples = {};
for (const file of fs.readdirSync('sfx').filter(name=>name.endsWith('.mp3'))) {
  samples[file.slice(0,-4)] = fs.readFileSync('sfx/'+file,'base64');
}
const bundle = fs.readFileSync('sfx/NOTICE.txt','utf8')+'\nwindow.gameSamples='+JSON.stringify(samples)+';\n';
fs.writeFileSync('sounds.js',bundle);
fs.writeFileSync('www/sounds.js',bundle);
