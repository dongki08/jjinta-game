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
await page.click('#campus');
assert(await page.isVisible('#schoolIntro'));
const snap=async name=>{if(process.env.SNAP)await page.screenshot({path:'v202-'+name+'.png'})};
await snap('start');
await page.click('#shX');
await page.waitForTimeout(250);
await snap('field');
assert.deepEqual(await page.locator('.side .ib').evaluateAll(bs=>bs.map(b=>b.id)),['bSt','bShop','bBag','bEx','bTf']);
assert(await page.isVisible('#stage > #slots'));
for(const [button,target] of [['#bEx','ex'],['#bTf','tf'],['#sl-fist','wl'],['#sl-cat','pl']]){
 await page.click(button);assert.equal(await run('tab'),target);await page.click('#shX');
}
assert.equal(await run('fullGrade()'),'한빛초등학교 1학년');
await page.click('#roomTitle');await snap('road');
await run('S.coins=12345;S.atk=39;S.stage=33;S.best=33;S.tp=5;school().club=0;save()');
await page.click('[data-school="1"]');
assert(await run('S.coins===12345&&S.atk===39&&S.stage===33&&gradeLabel()==="중1"&&school().club===0&&S.schoolId===0&&EXP.mode==="campus"'));
await run('finishRound(true);openTab("tf")');
await page.click('[data-affinity="1"]');
await page.click('#shX');
await page.reload();
assert(await run('S.tp===7&&S.coins===12345&&S.schoolId===0&&S.affinity===1'));
await run('travelYard(true,1);newRound(1,2,1)');await page.waitForTimeout(300);await snap('archery');
const solve=require('fs').readFileSync('club-player.js','utf8');
assert(await run(`${solve}
let failures=[];for(let i=0;i<8;i++)for(let v=0;v<5;v++)for(let l=1;l<=10;l++){if(!playClub(i,v,l))failures.push([yard.mode,l,yard.points,yard.message])}
if(failures.length)throw Error(JSON.stringify(failures.map(f=>f.slice(0,3))));
Object.keys(school().records).filter(k=>k.startsWith('action-')).length===400`));
console.log('400 club challenges OK');
await run('travelYard(false);S.exp[0]=1;S.expT[0]=Date.now()-2*EXP_TICK;school().crew[2]=1;openTab("ex")');
await snap('fair');assert.equal(await page.locator('#exAll').count(),0);
await page.click('#shX');await page.click('#bBag');
assert(await run('S.fair.stock[6]===2&&expPend(0)===0'));
assert(await page.isVisible('#supplies'));await page.click('#shX');
for(const mode of ['rival']){
 await page.click('#roomTitle');await page.click('[data-fight="'+mode+'"]');
 assert(await run('draw();step(.01);!!EXP'));await run('finishRound(true)');
}
assert(await run('school().rivals[6]&&S.schoolWins[1]&&S.tp===8'));
assert(await run(`S.stage=80;S.best=80;E=[];buildMap();buildSpots();enterRoom(4);spawnRoom();S.sparring[winsKey(room)]=winTarget(S.stage)-10;for(const e of [...E])if(Number.isInteger(e.sp.slot))kill(e);kill(E.find(e=>e.boss));graduated()&&S.tp===18`));
await page.waitForTimeout(1700);
await run('school().league=5;openTab("tf")');
await page.click('[data-fight="final"]');await run('finishRound(true);openTab("tf")');
await page.click('#rebirth');assert(await run('graduated()'));await page.click('#rebirth');
assert(await run('S.stage===1&&S.lives===1&&S.tp===58&&school().xp[0]>0&&S.exp[0]&&S.coins===0'));
await page.click('#bShop');await page.click('[data-buy="starter"]');await page.click('#advOk');assert(await run('S.catalog.starter&&S.coins===3000'));
await page.click('#shX');
await page.click('#bBag');await page.click('[data-tab="wl"]');assert(await run('tab==="wl"'));await page.click('#shX');
await page.click('#bSt');await snap('info');await page.click('#shX');
assert(await run(`for(let k=0;k<16;k++){S.stage=5*k+1;buildMap();E=[];buildSpots();spawnRoom();draw();if(grade()>paths[phase()][2])throw Error('grade');if(E.some(e=>e.boss))throw Error('early boss');S.sparring[winsKey(room)]=winTarget(S.stage)-10;for(const e of [...E])if(Number.isInteger(e.sp.slot))kill(e);if(!E.find(e=>e.boss))throw Error('boss')}
for(let k=0;k<8;k++){school().club=k;school().xp[k]=2500;draw();step(.01)}
for(let k=8;k<15;k++){startEvent(k);step(.02);draw()}
reactions.every(line=>gameVoices[line])`));
await page.addInitScript(()=>{localStorage.removeItem("jjinta_backup_192");localStorage.setItem("jjinta_px2",JSON.stringify({stage:6,best:6,coins:2543,atk:20,tp:5}))});
await page.reload();
assert(await run('S.coins===2543&&S.tp===5&&S.atk===20&&gradeLabel()==="초2"&&!!localStorage.getItem("jjinta_backup_192")'));
assert.deepEqual(errors,[]);console.log('Expedition, fair, rivals, graduation, rebirth, legacy save OK');
}finally{await b.close()}})()
