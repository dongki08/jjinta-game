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
assert(!(await page.locator('#lifeBody').innerText()).includes('학교 소식'));
assert(await run("fx=[];startEvent(3);tickLife(.01);active(3)&&!fx.some(f=>f.k==='ban')&&!$('combatLine').textContent.includes('체육')"));
await run("battle.event=-1");
await page.click('#toSchool');
assert(await run('inYard()&&yard.id===7'));
await page.click('[data-event=\"0\"]');await page.click('[data-go]');
await page.mouse.move(120,400);await page.mouse.down();await page.mouse.move(339,230);
assert(await run('yard.started&&yard.held&&yard.mouse.x>250&&!js.on'));
await page.mouse.up();
assert(await run('for(let j=0;j<65;j++)tickYard(.04,0,-1);!yard.done&&yard.points===0'));
await page.click('#backSchool');
assert(await run('inHeal()'));
await page.click('#campus');await page.click('#lifeBody .row button');
await page.click('#lifeBody .row button');
assert(await run('yard.id===0&&!tab'));
const solve=fs.readFileSync('club-player.js','utf8');
for(let i=0;i<7;i++){
 assert(await run(`${solve}\nplayClub(${i},0,1)`),'activity '+i);
}
assert(await run('S.coins===150&&S.daily.training===3&&school().club===0'));
await page.click('#backSchool');
await page.click('#campus');
for(const i of [0,1,2]){await page.click('#lifeNav button[value="'+i+'"]');assert(await page.locator('#lifeBody .row').count()>0)}
await page.click('#shX');
assert.equal(await run('school().club'),0);
assert(await run('rage(100);dark();dash();battle.inv>0&&battle.fury>0'));
assert(await run('battle.fury<=5&&speedBonus()===1.05'));
assert(await run('spots.filter(s=>s.zone===0&&!s.boss).forEach(creditSpot);S.sparring[winsKey(0)]=winTarget(1);spawnRoom();hit(E.find(e=>e.boss),1e8,false);school().team.includes(0)'));
await run('school().team=[0,1,2];school().crew=[1,1,1,0,0];S.w.fist=15;S.total=15;save()');
for(let mode of ['league','trio','secret','tower']){
 console.log(mode,await run("arena('"+mode+"',"+(mode==='tower'?1:0)+");draw();step(.02);let count=E.length;finishRound(true);if(EXP)finishRound(false);count"));
}
assert(await run('school().league===1&&school().secret[0]&&school().trio===1&&school().record===1'));
await run('for(let i=0;i<8;i++){startEvent(i);step(.03);draw()} save()');
await page.reload();
assert(await run('school().club===0&&school().team.length===3'));
assert(await run('S.best=6;const rx=P.x,ry=P.y;school().crew=Array(20).fill(1);S.fair.invitations=[0,1,2,3];arena("festival",0);endExp(false);P.x===rx&&P.y===ry'));
for(let i=0;i<4;i++){
  assert(await run("arena('festival',"+i+");draw();companions().length===5&&E.length===[2,3,1,2]["+i+"]"));
  assert(await run("finishRound(true);S.fair.wins["+i+"]&&S.exp["+i+"]===1&&S.expT["+i+"]>0"));
}
assert(await run('S.w.paper=5;S.weapon="paper";shots=[];attack(WP(),E[0]);shots.length===3'));
assert(await run('arena("league",0);const e=E[0];e.next=t;pattern(e,.02);!e.warn'));
assert(await run('P.y=E[0].y+65;pattern(E[0],.02);draw();!!E[0].warn'));
await run('hit(E[0],1e9,false)');
await page.waitForTimeout(1100);
assert(await run('!EXP'));
await page.click('#bShop');
await page.click('#stamp');
assert(await run('S.daily.claimed&&S.stamps===1&&$("stamp").disabled'));
await page.click('#sEx');
await page.click('#advNo');
assert(await run('!S.extra&&!S.adExtra'));
await page.click('#sEx');
await page.click('#advOk',{timeout:9000});
assert(await run('S.extra===1&&S.adExtra===1'));
await run('S.extra=0');
await page.click('#growth');
await page.click('#advOk');
assert(await run('growth()===1.5&&boostedDrop({ty:"hp",a:10}).a===(S.affinity===0?15.45:15)'));
await page.click('#shX');
assert(await run('const sp=spots[0];for(let i=0;i<6;i++){if(!sp.e)throw Error("no enemy "+i);kill(sp.e);sp.r=0;step(.01)}save();!sp.e&&sp.u===6'));
await page.reload();
assert(await run('spots[0].u===6&&!spots[0].e&&S.daily.training===3&&S.daily.claimed'));
assert(await run('S.extra++;step(.01);!!spots[0].e'));
assert(await run('S.day="yesterday";checkDay();!S.daily.claimed&&S.daily.training===0&&S.extra===0&&spots[0].u===0&&stampIndex()===1'));
await page.click('#campus');
for(const width of [320,390]){
 await page.setViewportSize({width,height:660});
 for(const i of [0,1,2]){await page.click('#lifeNav button[value="'+i+'"]');assert(await page.locator('.sh-body').evaluate(el=>el.scrollWidth<=el.clientWidth+1))}
}
await page.click('#shX');
await run('S.coins=15000;updUI()');
await page.click('#bBag');
for(let i=0;i<5;i++)await page.click('#lift');
assert(await page.isDisabled('#lift'));
assert(await run('weight()===5&&S.coins===800&&sizeOfPlayer()===1.25'));
if(process.env.SNAP){await page.waitForTimeout(2500);await page.screenshot({path:'weight.png'})}
await page.reload();
assert(await run('weight()===5'));
const moves=await run(`
  arena('league',0);
  const e=E[0];e.atk=1;P.hp=60;battle.inv=0;
  function testPush(level,boss){
    S.weight=level;P.x=160;P.y=AY+150;P.push=null;
    shove(1,1,0,20,boss);
    for(let j=0;j<20;j++)stepPush(.03);
    return Math.round(P.x-160);
  }
  const distances=[testPush(0,false),testPush(5,false),testPush(0,true),testPush(5,true)];
  function aim(k,d){
    resetForce();P.x=160;P.y=AY+160;e.x=160;e.y=P.y-d;e.sp.zone=k;
    e.next=t;e.hp=e.max;e.ate=false;pattern(e,.02);draw();
  }
  function resolve(){for(let j=0;j<120&&e.warn;j++){t+=.025;pattern(e,.025);draw()}}
  for(const k of [0,1,2,3,4]){
    aim(k,k===2||k===4?25:65);
    const before=P.hp;P.x+=75;resolve();
    if(P.hp!==before)throw Error('dodge '+k);
    aim(k,k===2||k===4?25:65);
    const y=e.y;t=e.warn.at;pattern(e,.02);
    if(k===0&&(e.y<=y||e.y-y>4))throw Error('charge speed');
    if((k===1||k===3)&&P.hp!==before)throw Error('instant throw');
    resolve();if(P.hp>=before)throw Error('miss '+k);
  }
  aim(2,25);e.hp=e.max*.5;e.warn=null;pattern(e,.01);
  if(!e.warn.snack)throw Error('snack');
  hit(e,1,false);if(e.warn)throw Error('interruption');
  aim(0,64);camX=160;camY=P.y-22;P.hurt=0;fx=[];updUI();draw();
  distances`);
console.log('push distances',moves);
assert.deepEqual(moves,[20,15,20,16]);
if(process.env.SNAP)await page.screenshot({path:'charge.png'});
await page.waitForTimeout(500);console.log('errors',errors.slice(0,3));assert.equal(errors.length,0);
}finally{await b.close()}})()
