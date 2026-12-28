const {chromium}=require(process.env.PW_PATH||'playwright');
const fs=require('fs'), assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({channel:'chrome'});try{
const page=await b.newPage({viewport:{width:360,height:740},hasTouch:true,isMobile:true}),errors=[];
page.setDefaultTimeout(4000);
page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&!m.text().includes('resource'))errors.push(m.text())});
const url=require('url').pathToFileURL('jjinta-latest.html').href;
await page.route(url,r=>r.fulfill({contentType:'text/html',body:fs.readFileSync('jjinta-latest.html','utf8').replace('function start(d){','window.testLife=fn=>eval(fn);function start(d){')}));
await page.goto(url);await page.waitForTimeout(300);
const run=code=>page.evaluate(code=>window.testLife(code),code);
const snap=async n=>{if(process.env.SNAP){fs.mkdirSync('qa209',{recursive:true});await page.screenshot({path:'qa209/'+n+'.png'})}};

await run("S.stage=4;S.best=4;E=[];buildMap();buildSpots();enterRoom(3);P.hp=S.maxHp=100000");
assert(await run(`
if(winTarget(4)!==70||winTarget(1)!==40||winsTotal(3)!==0)throw Error('targets');
for(let wave=0;wave<6;wave++){
  for(const s of spots)if(s.zone===3)s.r=0;
  spawnRoom();const mobs=E.filter(e=>Number.isInteger(e.sp.slot));
  if(mobs.length!==10)throw Error('spawn count');
  if(wave===0)window.firstHP=mobs[0].max;
  if(wave===5&&mobs[0].max<=window.firstHP)throw Error('wave growth');
  mobs.forEach(kill);if(E.some(e=>e.boss))throw Error('early unlock');
}
S.extra=1;for(const s of spots)s.r=0;spawnRoom();const before=S.coins;
kill(E[0]);save();winsTotal(3)===60&&S.coins>before&&dailyCount(3)===60`));
await page.reload();await page.waitForTimeout(250);
assert(await run('winsTotal(3)===60&&!bossReady(3)'));
assert(await run(`
S.day="previous";checkDay();E=[];buildMap();buildSpots();enterRoom(3);
if(winsTotal(3)!==60||dailyCount(3)!==0)throw Error('midnight');
for(const e of [...E])if(Number.isInteger(e.sp.slot))kill(e);
bossReady(3)&&winsTotal(3)===70&&dailyCount(3)===10&&E.some(e=>e.boss)`));
await run('travelYard(true,7);newRound(7,2,1);draw()');
for(let i=0;i<3;i++){
 const [x,y,k,goal]=await run('[...yard.view,yard.xg]');
 for(const [j,[u,v]] of [[160,277],[28,187],[28,113],[goal,31]].entries()){
   await page.mouse.move(x+k*u,y+k*v,{steps:j?6:1});if(!j)await page.mouse.down();
 }
 await page.mouse.up();await page.waitForFunction(n=>window.testLife('yard.points')>n,i);
}
assert(await run("yard.done&&school().records[yard.key+'-1']===3"));
assert.deepEqual(errors,[]);console.log('60 daily wins, bonus spawn, reload, midnight, 70th unlock and real mouse goal OK');
}finally{await b.close()}})()
