const {chromium}=require(process.env.PW_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({channel:'chrome'});
try{
 const page=await browser.newPage({viewport:{width:360,height:740},isMobile:true,hasTouch:true});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error'&&!m.text().includes('resource'))errors.push(m.text())});
 const url=require('url').pathToFileURL('www/index.html').href;
 await page.route('https://**',r=>r.abort());
 await page.route(url,r=>r.fulfill({contentType:'text/html',body:fs.readFileSync('www/index.html','utf8').replace('function start(d){','window.roomTest=fn=>eval(fn);function start(d){')}));
 const run=code=>page.evaluate(code=>window.roomTest(code),code);
 await page.goto(url);await page.waitForSelector('#campus');
 await page.waitForTimeout(400);
 if(process.env.SNAP)await page.screenshot({path:'room-0.png'});
 const walk=async up=>{
  await run('doorDelay=0;P.x=160;P.y='+(up?24:377));
  const key=up?'ArrowUp':'ArrowDown';
  await page.keyboard.down(key);await page.waitForTimeout(180);await page.keyboard.up(key);
 };
 const check=async i=>{
  assert.equal(await run('room'),i);
  assert(await run('rooms[room].map===MAP&&MAP.height===ZH&&rects===rooms[room].rects&&(E.length>0||zLv(room)<S.stage&&roomWins(room)===SPOTS)&&E.every(e=>e.sp.zone===room)'));
 };
 await check(0);
 await walk(true);await check(0);
 await run('P.hp=S.maxHp=100000;S.hint=0;fx=[];window.firstRoom=E[0];firstRoom.hp=.75*firstRoom.max');
 for(let i=1;i<5;i++){
   await run('S.sparring[winsKey(room)]=winTarget(S.stage)-10;for(const e of [...E])if(Number.isInteger(e.sp.slot))kill(e);if(!room){const sp=firstRoom.sp;sp.r=0;spawnRoom();window.firstRoom=sp.e;firstRoom.hp=.75*firstRoom.max}kill(E.find(e=>e.boss));shots.push({k:"chalk",x:50,y:50,vx:0,vy:0,life:2})');
   await walk(true);await check(i);
   assert(await run('!shots.length&&P.y>300&&!inHeal()'));
   if(process.env.SNAP)await page.screenshot({path:'room-'+i+'.png'});
 }
 await walk(true);await check(4);
 for(let i=3;i>=0;i--){await walk(false);await check(i)}
 assert(await run('E.includes(firstRoom)&&firstRoom.hp===firstRoom.max*.75'));
 await walk(false);assert(await run('yard.id===7'));
 await page.click('#backSchool');await check(0);
 assert(await run('inHeal()'));
 assert.deepEqual(errors,[]);console.log('Door navigation OK');
}finally{await browser.close()}
})();