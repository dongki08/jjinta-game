const {chromium}=require(process.env.PW_PATH||'playwright');
const fs=require('fs'), assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({channel:'chrome'});try{
const page=await b.newPage({viewport:{width:360,height:740}}),errors=[];
page.setDefaultTimeout(4000);
page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&!m.text().includes('resource'))errors.push(m.text())});
const url=require('url').pathToFileURL('www/index.html').href;
await page.route('https://**',r=>r.abort());
await page.route(url,r=>r.fulfill({contentType:'text/html',body:fs.readFileSync('www/index.html','utf8').replace('play.updateMusic=updateMusic;', 'window.nowMusic=()=>current?.name;play.updateMusic=updateMusic;').replace('audio.volume=volume.voice;', 'audio.onplaying=()=>window.heard=audio.src;audio.volume=volume.voice;').replace('function start(d){','window.testLife=fn=>eval(fn);function start(d){')}));
await page.goto(url);await page.waitForTimeout(300);
const run=code=>page.evaluate(code=>window.testLife(code),code);
console.log(errors.slice(0,2));
await page.click('#campus');
assert(await page.isVisible('#schoolIntro'));
await page.click('#toSchool');
assert(await run('inYard()&&yard.id===7'));
await page.click('#backSchool');
await page.click('#bSt');
for(const [id,x] of [['music',32],['sound',64],['voice',77]]){
  await page.locator('#'+id+'Level').fill(String(x));
  assert.equal(await run('volume.'+id),x/100);
  assert.equal(await run('localStorage.getItem("jjinta_level_'+id+'")'),String(x));
}
await run("openTab(null)");
assert(await run(`S.stage=6;E=[];buildSpots();spots[0].u=1;spawnRoom();startEvent(5);step(.04);!spots[0].e.afraid&&!spots[0].e.fleeing`));
assert(await run(`S.stage=7;E=[];buildSpots();spots[0].u=1;spawnRoom();spots[0].e.afraid&&!spots[1].e.afraid&&!E.some(e=>e.boss)`));
assert(await run(`const e=spots[0].e;lastSpeech=-Infinity;P.x=135;P.y=120;e.x=166;e.y=120;window.heard=null;flee(e,-31,0,31,.04);const moving=e.fleeing;t+=.7;flee(e,-31,0,31,.04);P.x=HEAL.x;P.y=HEAL.y;moving&&!e.fleeing&&lines.fear.includes($('speechLine').lastChild.textContent)`));
await page.waitForFunction(()=>window.heard&&window.testLife('lines.fear.slice(1).some(line=>heard.endsWith(gameVoices[line]))'));
assert(await run(`
  battle.event=-1;
  const e=spots[0].e, others=E;
  E=[e];P.x=135;P.y=120;P.cd=10;P.hp=MH_();
  e.x=e.sp.x=166;e.y=e.sp.y=120;e.nextFlee=0;e.atk=2;
  step(.04);
  if(!e.fleeing||e.aggro)throw Error('expected initial retreat');
  hit(e,1,false);
  if(e.fleeing||!e.aggro||e.pleaPending)throw Error('retreat not cancelled');
  const hp=P.hp;
  for(let j=0;j<40&&P.hp===hp;j++)step(.04);
  if(P.dead||P.hp>=hp||e.fleeing||!e.aggro)throw Error('no counterattack');
  P.x=HEAL.x;P.y=HEAL.y;step(.04);
  for(let j=0;j<50&&e.ret;j++)step(.04);
  E=others;P.cd=0;
  e.afraid&&!e.aggro&&!e.ret
`));
assert(await run("startEvent(6);$('speechLine').textContent==='전학생 : 이번엔 내가 이길 거야!'"));
await run('P.dead=5');
await page.waitForFunction(()=>window.nowMusic()==='ko');
await run('P.dead=0;S.fair.invitations=[0];school().crew=Array(5).fill(1);arena("festival",0)');
await page.waitForFunction(()=>window.nowMusic()==='fair');
assert(await run('companions().length===5&&school().heroVoice===1&&heroOriginals[lines.enemy[3]]!==gameVoices[lines.enemy[3]]'));
assert(await run('Object.keys(studentTalk).length===25&&Object.entries(studentTalk).every(([key,line])=>gameVoices[line]||gameVoices[key[0]+"|"+line])'));
assert.deepEqual(errors,[]);console.log('Grade, fear audio, transfer student, music, festival and volumes OK');
}finally{await b.close()}})()
