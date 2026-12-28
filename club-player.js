// Automated action player. All changes to the arena go through pointer input and elapsed time.
function playClub(id,v,level){
  newRound(id,v,level);
  const a=yard,m=a.mode,p=site,D=distField,mid=p(160,160),h=.025;
  const send=(kind,q)=>actionInput(a,kind,p(clampField(q.x,0,320),clampField(q.y,0,320)));
  const aim=q=>send(a.held?'move':'down',q);
  const up=(q=a.mouse)=>{if(a.held)send('up',q)};
  const drag=(q,r)=>{up();aim(q);up(r)};
  const hold=(x,y)=>aim(p(x,y));
  const at=(o,r,d)=>p(o.x+Math.cos(d)*r,o.y+Math.sin(d)*r);
  const close=(q,r=4)=>D(a.p,q)<r;
  if(level===1||level===10)draw();
  let step=0;
  for(let i=0;i<2300&&!a.failed&&!a.done;i++){
    const t=a.time,q=a.q;
    switch(m){
    case 'slip':
      if(a.mark)hold(a.mark.x<160?242:76,a.mark.y);
      else if(close(a.foe,49))up();else aim(a.foe);
      break;
    case 'pads':
      if(i%18===0)drag(p(q.x-40,q.y),p(q.x+40,q.y));break;
    case 'orbit':aim(at(a.p,116,a.dir));break;
    case 'ram':if(!a.boost&&i%8===0)drag(a.p,a.foe);break;
    case 'bob':{
      const dir=a.up?-1:1;
      const j=(a.up?[2,1,0]:[0,1,2]).find(j=>(80+j*78-a.p.y)*dir>-32);
      const dy=(80+j*78-a.p.y)*dir;
      if(j==null||a.p.x>82||dy<31||Math.sin((t+dy/179)*1.8*a.rate+j*1.8)>-.1)hold(67,a.up?36:292);
      else up();
      break;
    }
    case 'gatebow':
      hold(q.x,240);
      if(!a.b&&Math.abs(q.x-a.p.x)<10&&Math.abs(Math.sin((t+.32)*a.rate*1.9))<.35)up();
      break;
    case 'bowhunt':
      if(!a.b){
        for(let j=1;j<40;j++){
          const u=t+j*h,goal=p(160+113*Math.sin(u*a.rate*1.32),80+32*Math.sin(u*2));
          if(D(goal,a.p)<=331*j*h){drag(a.p,goal);break}
        }
      }break;
    case 'lob':if(!a.b)drag(a.p,p(34+(q.x-34)/2,260+(q.y-450)/2));break;
    case 'defend':aim(a.foes[0]||mid);break;
    case 'drawbow':
      if(!a.b){if(!a.held)aim(mid);if(Math.abs(a.sight().y-q.y)<8)up()}
      break;
    case 'high':
      if(a.x>90&&a.x<116&&a.p.y===234)drag(p(71,231),mid);
      else if(!a.started)aim(mid);break;
    case 'leap':if(!a.b)drag(mid,p(160+(q.x-a.p.x)/2,5));break;
    case 'slalom':hold(a.x,210);break;
    case 'tagrace':aim(a.pos());break;
    case 'walljump':
      if(!a.flight){if(!a.held)aim(mid);if(226-184*a.charge()<=a.y)up()}
      break;
    case 'virus':hold(a.pos().x,141);break;
    case 'drone':
      if(a.p.y+.27*a.v>a.y)aim(mid);else up();break;
    case 'port':
      if(!a.started)drag(mid,mid);
      if(Math.abs(q.x-a.beam())>30)drag(mid,p(160+(q.x-a.p.x)/1.7,160+(q.y-a.p.y)/1.7));break;
    case 'magnet':if(!a.grab)aim(q);else if(D(q,a.dock())<25)up();else aim(a.dock());break;
    case 'tank':if(!a.b)drag(a.p,p(10,277-227*150/(q.x+140)));break;
    case 'basket':hold(a.bomb?(q.x<160?276:44):q.x,243);break;
    case 'dock':
      if(!a.grab)aim(q);else{aim(a.dock());if(i%22===0)up()}break;
    case 'courier':{
      if(!a.started){drag(a.p,a.p);break}
      const dir=a.loaded?-1:1;
      if((a.p.y-160)*dir>31) {
        if(close(q,10))up();else aim(q);
        step=0;
      }else if(step===1)hold(160,q.y);
      else if(!close(p(160,160-dir*44),8))hold(160,160-dir*44);
      else if(Math.abs(Math.sin((t+.40)*1.65*a.rate))>.84)step=1;
      else up();break}
    case 'stacker':
      if(!a.b){aim(mid);if(Math.abs(a.hook().x-a.stack.at(-1).x)<12)up()}break;
    case 'watch':aim(a.pos());break;
    case 'herd':aim(at(q,33,Math.atan2(q.y-a.home.y,q.x-a.home.x)));break;
    case 'trampoline':hold(q.x,277);break;
    case 'lead':if(D(a.dog,a.p)>69)up();else aim(q);break;
    case 'disc':if(!a.b)drag(a.p,p(a.p.x+(q.x-a.p.x)/1.6,280+(q.y-280)/1.6));break;
    case 'nest':
      if(!a.grab){up();aim(q)}
      else if(q.y>193)hold(245,191);
      else if(q.y>126){
        if(q.y>=190&&(Math.abs(q.x-245)>4||Math.sin((t+.16)*1.7*a.rate)<.94))hold(245,191);
        else hold(245,100);
      }
      else aim(a.home);break;
    case 'traffic':{
      const j=[2,1,0].find(j=>a.p.y>90+j*72-27);
      if(j==null)hold(160,34);
      else{
        const y=90+j*72;
        if(a.p.y>y+32||a.p.y<y+26||Math.abs(Math.sin((t+.165)*a.rate*(1.18+j*.18)+j*1.9))>.86)hold(160,34);
        else up();
      }
      break;
    }
    case 'spotlight':
      if(!a.started)drag(mid,mid);else if(Math.abs(a.p.x-a.beam())<54)up();else aim(q);break;
    case 'canopy':hold(160+((a.x-a.p.x)*2-a.wind-a.v*.25)/1.35,160);break;
    case 'rail':if(a.lane!==a.n)drag(mid,p(160,160+50*Math.sign(a.n-a.lane)));break;
    case 'sprint':
      if(D(a.foe,a.p)<63&&D(q,a.foe)<D(q,a.p)){
        const dir=Math.atan2(a.foe.y-a.p.y,a.foe.x-a.p.x);
        aim(at(a.p,95,dir+1.7));
      }else aim(q);break;
    case 'nutmeg':{
      const j=[1,0].find(j=>a.p.y>111+j*83-33);
      if(j==null)hold(160,38);
      else if(a.p.x>60&&a.p.y>244)hold(57,275);
      else if(a.p.y<111+j*83+34||Math.sin((t+.2)*1.64*a.rate+j*2.1)>-.05)hold(57,36);
      else up();break}
    case 'keeper':
      if(!a.started)aim(mid);
      if(a.b?.y>210&&a.b.y<235&&a.time-a.jump>1&&a.x!==160)drag(mid,p(a.x,160));break;
    case 'bend':
      if(!a.b){aim(a.p);hold(28,187);hold(28,113);up(p(a.xg,31))}break;
    case 'assist':{
      if(!a.started)drag(mid,mid);
      const x=160+116*Math.sin((t+.706)*1.22*a.rate);
      if(!a.b&&Math.abs(x-160)>91)drag(a.p,p(x,72));break}
    case 'juggle':
      if(!a.started)aim(mid);
      if(a.dy>0&&a.b.y>171)drag(p(a.b.x,a.b.y+38),p(a.b.x,a.b.y-23));break;
    default:throw Error(m);
    }
    tickYard(h);
  }
  return a.done;
}
