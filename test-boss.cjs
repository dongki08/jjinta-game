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
await run(`
spots.filter(s=>s.zone===0&&!s.boss).forEach(creditSpot);S.sparring[winsKey(0)]=winTarget(1);spawnRoom();
E=E.filter(e=>e.boss);P.cd=99;battle.inv=99;updUI();draw()`);
const bar=page.locator('#bossMeter'),card=page.locator('#scout');
assert(await bar.isVisible());assert(!await card.isVisible());
await bar.tap();assert(await card.isVisible());const y=(await card.boundingBox()).y;
await run("P.x=E[0].x;P.y=E[0].y+45;cameraRoom();updUI();draw()");
await snap('bossdetails');assert.equal((await card.boundingBox()).y,y);
await page.mouse.move(50,390);await page.mouse.down();await page.mouse.move(160,425);await page.mouse.up();
await run("P.y=320;cameraRoom();updUI()");
assert(await card.isVisible());assert.equal((await card.boundingBox()).y,y);
assert((await card.boundingBox()).y+(await card.boundingBox()).height<116);await page.tap('#scoutClose');assert(!await card.isVisible());
await run("P.x=112;P.y=143;cameraRoom();const e=E[0];e.x=112;e.y=83;e.aggro=true;e.hp=e.max*.65;e.next=t;pattern(e,.01);updUI();draw()");
await snap('bossfight');assert(await bar.isVisible());assert(!await card.isVisible());
assert(await run(`
const e=E[0];rects=[];P.cd=99;S.maxHp=2000;
for(let z=0;z<5;z++)for(const success of [false,true])for(const stepNo of [0,1]){
  resetForce();e.specials=stepNo;e.sp.zone=z;e.x=112;e.y=83;e.aggro=true;e.hp=e.max*(stepNo?.3:.6);e.openUntil=0;e.next=t;
  P.x=112;P.y=40;P.hp=1000;P.hurt=0;battle.inv=0;S.spd=1;
  pattern(e,.01);const a=e.warn;if(a?.id!==signatureMoves[z])throw Error('start '+z);
  draw();
  if(success){
    if(z===0)P.x=170;
    if(z===1){P.x=152;P.y=stepNo?40:80}
    if(z===2){P.x=a.tx;P.y=a.ty}
    if(z===3)P.y=53;
    if(z===4)P.y=126;
  }
  const before=e.hp;t=a.at;pattern(e,.01);
  for(let j=0;j<100&&e.warn;j++){t+=.02;pattern(e,.02)}
  if(success&&(!(e.openUntil>t)||P.hp<1000))throw Error('counter '+z);
  if(!success&&(z===2?e.hp<=before:P.hp>=1000))throw Error('penalty '+z);
}
e.sp.zone=0;kill(e);updUI();$('bossMeter').hidden`));
assert.deepEqual(errors,[]);console.log('Boss HUD, sticky details, 5 moves x 2 phases x success/failure OK');
}finally{await b.close()}})()
