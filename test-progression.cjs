const {chromium}=require(process.env.PW_PATH||'playwright');
const fs=require('fs'), assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({channel:'chrome'});try{
const page=await b.newPage({viewport:{width:360,height:740}}),errors=[];
page.setDefaultTimeout(4000);
page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&!m.text().includes('resource'))errors.push(m.text())});
const url=require('url').pathToFileURL('www/index.html').href;
await page.route('https://**',r=>r.abort());
await page.route(url,r=>r.fulfill({contentType:'text/html',body:fs.readFileSync('www/index.html','utf8').replace('function start(d){','window.testLife=fn=>eval(fn);function start(d){')}));
await page.goto(url);await page.waitForTimeout(300);
const run=code=>page.evaluate(code=>window.testLife(code),code);
console.log(errors.slice(0,2));
await page.click('#bShop');
await page.click('#storeNav button[value="dress"]');
const shirt=page.locator('#wardrobe .fitRow').nth(1).locator('button[data-id]');
if(process.env.SNAP)await page.screenshot({path:'v202-closet.png'});
await shirt.click();await page.click('#advNo');assert(await run('!ownsCloth(1)'));
await shirt.click();await page.click('#advOk');assert(await run('ownsCloth(1)&&school().skin===0&&S.coins===0&&wearBonus(0)===1'));
await shirt.click();assert(await run('outfit().parts.join() === "0,0,1,0,0,0,0"'));
await page.click('[data-part="-1"]');await shirt.click();assert(await run('school().skin===1&&wearBonus(0)===1.05'));
await page.click('#shX');
assert(await run(`
if(WEAPONS.length!==16||WEAPONS.some(w=>w.id!=='fist'&&!gameSamples['wp-'+w.id]))throw Error('weapon audio');
if(Object.keys(gameMusic).length!==10||!heroes.every(h=>h.slice(1).flat().every(q=>gameVoices[q])))throw Error('voice');
if(new Set(Array.from({length:80},(_,i)=>crewName(i))).size!==80)throw Error('roster');
if(E.some(e=>e.boss))throw Error('locked');
spawnRoom();const sp=E[0].sp;kill(sp.e);sp.r=0;spawnRoom();kill(sp.e);roomWins(0)===1`));
await page.reload();
assert(await run(`ownsCloth(1)&&roomWins(0)===1&&winsTotal(0)===2`));
assert(await run(`
spawnRoom();for(const e of [...E])if(Number.isInteger(e.sp.slot)&&!seenSpot(e.sp))kill(e);
if(winsTotal(0)!==11||E.some(e=>e.boss))throw Error('first pass unlocked boss');
for(let wave=0;wave<3;wave++){
  for(const s of spots)if(s.zone===0&&!s.boss)s.r=0;
  spawnRoom();
  for(const e of [...E])if(Number.isInteger(e.sp.slot)&&winsTotal(0)<40){
    if(E.some(e=>e.boss))throw Error('early boss');
    kill(e);
  }
}
if(winsTotal(0)!==40)throw Error('target');
const boss=E.find(e=>e.boss);if(!boss||roomWins(0)!==10)throw Error('unlock');
S.weight=5;P.x=boss.x+2;P.y=boss.y;battle.inv=0;
const x=boss.x,y=boss.y;separatePlayer(boss);hit(boss,1,false);displaceEnemy(boss,5,3,10);
if(x!==boss.x||y!==boss.y)throw Error('mass');
for(const e of E)e.hp=1;
hurtP(1e6);
if(!P.dead||!E.every(e=>e.hp===e.max))throw Error('death');
reviveHere();if(!E.every(e=>e.hp===e.max))throw Error('revive');
kill(boss);spawnRoom();!E.some(e=>e.boss)&&school().crew[0]===1`));
assert(await run(`
const a=school();a.crew=Array(80).fill(1);a.training={0:10,2:10};
if(allyStats(0).damage!==.09||allyStats(34).damage!==.11||allyStats(2).heal!==.03||allyStats(31).heal!==.032)throw Error('allies');
S.fair.invitations=[0];arena('festival',0);draw();step(.01);if(companions().length!==5||!Number.isFinite(allyPos(4).x))throw Error('team');
finishRound(false);if(!S.fair.invitations.length)throw Error('loss');
arena('festival',0);finishRound(true);arena('festival',0);!EXP&&allyStats(0).total===9.45&&allyStats(2).total===3.15&&!S.fair.invitations.length&&S.fair.stock[6]===5`));
await page.addInitScript(()=>{
 window.Capacitor={isNativePlatform:()=>true,Plugins:{OutfitStore:{
 catalog:async()=>({outfit_gold:'₩2,900'}),restore:async()=>({}),
 purchase:async({id})=>({[id]:true})
 }}};
 localStorage.clear();
});
await page.reload();await page.click('#bShop');await page.click('#storeNav button[value="dress"]');
await page.locator('#wardrobe .fitRow').filter({hasText:'황금 교복'}).locator('button[data-id]').click();
assert(await run('ownsCloth(3)&&school().skin===0&&!ownsCloth(1)&&!adOn'));
await page.click('[data-part="-1"]');await page.locator('#wardrobe .fitRow').filter({hasText:'황금 교복'}).locator('button[data-id]').click();assert(await run('school().skin===3'));
await run('syncOutfits(true)');assert(await run('school().skin===0&&!ownsCloth(3)'));
assert.deepEqual(errors,[]);console.log('Outfit, store mock, audio, mass, death, roster, festival OK');
}finally{await b.close()}})()
