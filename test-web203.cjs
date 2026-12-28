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
assert.equal(await page.locator('#lifeNav button').count(),3);
await page.click('button[data-try="11"]');
await page.screenshot({path:'v206-closet.png'});
assert(await run('school().skin===0&&!ownsCloth(11)&&tryOn===11'));
await run('school().previewClothes=Object.fromEntries(productIds.slice(1).map(id=>[id,true]));wear(9);renderWardrobe()');
for(let k=0;k<7;k++){
 await page.click('[data-part="'+k+'"]');
 await page.locator('#wardrobe .fitRow').nth(k+1).locator('button[data-id]').click();
}
assert(await run('Object.keys(school().parts).length===7&&wornStats()===clothStats[9]'));
await page.click('#shX');
await run('spawnRoom();P.cd=20;battle.inv=20;let e=E[0];e.x=e.sp.x=135;e.y=e.sp.y=P.y-52;draw()');
const [x,y]=await run('scr(E[0].x,E[0].y-12)');
await page.mouse.click(x,y);
assert(await page.isVisible('#scout'));
await page.screenshot({path:'v205-stats.png'});
await page.click('#scoutClose');
assert(!await page.isVisible('#scout'));
assert(await run(`
function stageAt(s){
 S.stage=S.best=s;E=[];buildMap();buildSpots();spawnRoom();P.hp=MH_();P.x=155;P.y=180;battle.inv=0;battle.event=-1;
}
stageAt(31);if(E.filter(leader).length!==2)throw Error('leaders');
const captain=E.find(leader),other=E.find(e=>!leader(e));
other.x=captain.x+2;other.y=captain.y;
if(fieldBonus(other)!==.55)throw Error('guard');
kill(captain);if(!other.stun)throw Error('leader stun');
stageAt(46);const rival=E[0];rival.x=P.x;rival.y=P.y+19;rival.aggro=true;rival.heavyAt=t+.2;battle.dash=0;dash();
if(fieldBonus(rival)!==2)throw Error('dash');
stageAt(61);const p=controlPoint();P.x=p.x;P.y=p.y;tickControl(2.1);draw();
fieldBonus(E[0])===1.6&&heroes.length===7&&Object.keys(gameVoices).length===124`));
await run('save()');await page.reload();assert(await run('school().parts[6]===7&&school().skin===9'));
assert.deepEqual(errors,[]);console.log('12 sets / 7 layers, preview, inspection, 3 rules, audio, persistence OK');
}finally{await b.close()}})()
