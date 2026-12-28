const {chromium}=require(process.env.PW_PATH||"playwright");
(async()=>{const b=await chromium.launch({channel:'chrome'});try{
const errors=[];const p=await b.newPage({viewport:{width:360,height:740},hasTouch:true,isMobile:true});p.setDefaultTimeout(9000);
p.on('console',m=>{if(m.type()==='error'&&errors.length<3)console.log(m.text())});p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('resource')) errors.push(m.text())});p.on('dialog',d=>d.accept());
const wait=t=>p.waitForTimeout(t), snap=async n=>{await wait(300);await p.screenshot({path:'qa209/'+n+'.png'})},tap=s=>p.tap(s),info=async()=>console.log((await p.locator('body').innerText()).slice(0,450));

const assert=require('node:assert/strict'),fs=require('fs'),url=require('url').pathToFileURL('jjinta-latest.html').href;

await p.route(url,r=>r.fulfill({contentType:'text/html',body:fs.readFileSync('jjinta-latest.html','utf8').replace('function start(d){','window.testLife=fn=>eval(fn);function start(d){')}));
await p.addInitScript(()=>{const old=AudioContext.prototype.createOscillator;window.tones=0;AudioContext.prototype.createOscillator=function(){window.tones++;return old.call(this)}});
const run=code=>p.evaluate(code=>window.testLife(code),code);
await p.goto(url);await wait(400);
const shot=async n=>{if(process.env.SNAP){fs.mkdirSync('qa209',{recursive:true});await snap(n)}};
assert(await run(`const d=wDmg(WEAPONS[0]);school().club=0;
const ok=Math.abs(wDmg(WEAPONS[0])/d-1.05)<1e-8&&petValue('cat',1)===5&&petValue('pigeon',1)===5;
school().club=4;const won=Array.from({length:4},()=>coinReward(5)).reduce((a,b)=>a+b);school().club=-1;ok&&won===21`));
await tap('#bSt');await p.selectOption('#trackStat','atk');await tap('#shX');await shot('field2');
await p.reload();await wait(350);assert(await run('S.trackStat==="atk"'));await tap('#bShop');await tap('#storeNav [value=weapon]');assert.equal(await p.locator('.tinyLock').count(),14);
await tap('#storeNav [value=today]');await tap('[data-preview]');assert(await run('tab==="shop"&&partTab===2&&tryOn===1'));await tap('#storeNav [value=collection]');assert.match(await p.innerText('#wardrobe'),/칭호 도감/);await tap('#storeNav [value=dress]');assert.equal(await p.locator('#wardrobe .fitRow').count(),13);
await tap('button[data-try="2"]');await shot('shopFit');assert(await run("tab==='shop'&&tryOn===2&&!ownsCloth(2)"));await tap('#shX');
for(const key of ['[data-tab=wl]','[data-tab=closet]','[data-tab=pl]']){
  await tap('#bBag');await tap('#p-bag '+key);
  assert.equal(await p.locator('.weaponRow:visible,.fitRow:visible,#p-pl .row:visible').count(),key.includes('pl')?0:key.includes('wl')?2:1);
  await tap('#shX');
}
await run("const mob=E.find(e=>e.drops[0].ty==='atk')||E[0];P.x=mob.x;P.y=mob.y+46;updUI()");
await shot('close2');assert(await p.isVisible('#scoutStats'));assert.match(await p.innerText('#scoutStats'),/공격/);
await tap('#scoutClose');await wait(400);assert(!(await p.isVisible('#scoutStats')));
await run("const e=E.find(e=>e.hp>0);e.drops=[{ty:'atk',a:1}];kill(e)");await wait(1100);
assert(await run('window.tones>=5&&S.history.length>=2'));
await tap('#campus');const heights=[];
for(const n of [0,1,2,0]){await tap('#lifeNav button[value="'+n+'"]');heights.push((await p.locator('#sheet').boundingBox()).height)}
assert.equal(new Set(heights).size,1);await tap('#toSchool');
for(let id=0;id<8;id++){
  await tap('[data-team="'+id+'"]');
  for(let v=0;v<5;v++){
    await tap('[data-event="'+v+'"]');await tap('[data-go]');await wait(70);
    const name=await run("yard.mode");
    if(v===2||v===0)await shot(name);
    await p.mouse.move(125,423);await p.mouse.down();await p.mouse.move(223,322,{steps:4});assert(await run('yard.held&&yard.mouse.x>170'),name);await p.mouse.up();await p.touchscreen.tap(180,371);
    assert(await run("yard.started&&!yard.done"),name);
    await tap('#courseList');
  }
}
assert.deepEqual(errors,[]);console.log('Scout, drop audio, filters, life tabs, 40 mouse + touch starts OK');
}finally{await b.close()}})()
