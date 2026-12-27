// DARKWOOD FANTASY · LEGENDARY EDITION · V51
// Presentation-only animation layer. Gameplay, hit detection and the save schema remain unchanged.
"use strict";
const animationAtlas51={turn:[],action:[]};
const motion51={phase:0,elapsed:0,attack:0,attackLength:.25,cast:0,hurt:0,heal:0,deathAt:null,dir:0,legs:0,fx:[],fallen:[]};
const heroFrames51=new Map();
const classVisual51={
 traveler:{accent:"#9ba67a",dark:"#525e43"},
 warrior:{accent:"#d9bb87",dark:"#78706a"},
 mage:{accent:"#b69de7",dark:"#665181"},
 rogue:{accent:"#8cceb2",dark:"#416b64"}
};
const dirs51=["S","SE","E","NE","N","NO","O","SO"];
function direction51(dx,dy,fallback=0){return Math.hypot(dx,dy)<.001?fallback:((Math.round(Math.atan2(dx,dy)/(Math.PI/4))+8)%8)}
function resetMotion51(){Object.assign(motion51,{phase:0,elapsed:0,attack:0,cast:0,hurt:0,heal:0,deathAt:null,dir:0,legs:0,fx:[],fallen:[]})}
function decodeAnimationAtlas51(name,source){
 const W=source.width,H=source.height,ch=Math.floor(H/2),cells=[];
 const sheet=document.createElement("canvas");sheet.width=W;sheet.height=H;const sg=sheet.getContext("2d");sg.drawImage(source,0,0);const pixels=sg.getImageData(0,0,W,H).data;
 const cuts=[];
 for(let row=0;row<2;row++){const values=[0];for(let col=1;col<4;col++){
   const center=Math.round(W*col/4),radius=Math.round(W*.055);let chosen=center,score=Infinity;
   // Snap to the nearest transparent gutter: long blades can cross the nominal quarter.
   for(let x=center-radius;x<=center+radius;x++){let opaque=0;for(let y=row*ch;y<(row+1)*ch;y++)if(pixels[(y*W+x)*4+3]>80)opaque++;
    const cost=opaque*10+Math.abs(x-center)*.05;if(cost<score){score=cost;chosen=x}
   }values.push(chosen)
  }values.push(W);cuts.push(values)
 }
 // Separate the eight cells by alpha only; normalize each atlas to a shared body scale
 // so a crouch or wide sword pose cannot balloon in size between frames.
 for(let i=0;i<8;i++){
  const row=Math.floor(i/4),col=i%4,left=cuts[row][col],cw=cuts[row][col+1]-left;const t=document.createElement("canvas");t.width=cw;t.height=ch;const g=t.getContext("2d");g.drawImage(source,left,row*ch,cw,ch,0,0,cw,ch);const im=g.getImageData(0,0,cw,ch),d=im.data;
  let x0=cw,y0=ch,x1=0,y1=0,transparent=0;
  for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){const j=(y*cw+x)*4,a=d[j+3];if(a<48){d[j+3]=0;transparent++;continue}d[j+3]=Math.min(255,(a-38)*255/217);if(d[j+3]>100){x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1)}}
  if(x1<=x0||y1<=y0||transparent<cw*ch*.1){cells.push(null);continue}
  g.putImageData(im,0,0);cells.push({t,x0,y0,w:x1-x0+1,h:y1-y0+1})
 }
 const upright=(name==="action"?cells.slice(0,2):cells).filter(Boolean).map(a=>a.h).sort((a,b)=>a-b),typical=upright[Math.floor(upright.length/2)]||ch;
 for(let i=0;i<8;i++){const a=cells[i];if(!a)continue;const c=document.createElement("canvas");c.width=72;c.height=64;const g=c.getContext("2d");g.imageSmoothingEnabled=false;
  const k=Math.min(50/typical,68/a.w,55/a.h),w=Math.round(a.w*k),h=Math.round(a.h*k);
  g.drawImage(a.t,a.x0,a.y0,a.w,a.h,Math.round((72-w)/2),59-h,w,h);animationAtlas51[name][i]=c
 }heroFrames51.clear();
}
function loadAnimation51(name){if(typeof Image==="undefined")return;const img=new Image();img.onload=()=>{try{decodeAnimationAtlas51(name,img);if(name==="turn"&&opened("characterPanel"))previewHero()}catch(e){console.warn("Darkwood V51: atlas indisponível",name,e)}};img.src="assets/legendary-"+name+".webp"}
loadAnimation51("turn");loadAnimation51("action");
function cacheFrame51(key,create){
 if(heroFrames51.has(key)){const c=heroFrames51.get(key);heroFrames51.delete(key);heroFrames51.set(key,c);return c}
 const c=create();heroFrames51.set(key,c);if(heroFrames51.size>192)heroFrames51.delete(heroFrames51.keys().next().value);return c
}
function fallbackTurn51(dir){const old=[0,1,1,1,3,2,2,2][dir];const sp=finalAtlas.hero[old];if(!sp)return null;return cacheFrame51("fallback:"+dir,()=>{const c=document.createElement("canvas");c.width=72;c.height=64;const g=c.getContext("2d");g.imageSmoothingEnabled=false;g.drawImage(sp,17,8,38,51);return c})}
function heroPose51(){
 if(gameOver||player.hp<=0)return "fallen";
 if(input50.roll||player.dodgeTimer>0)return "dodge";
 if(motion51.hurt>0||player.hurtTimer>0)return "hurt";
 if(motion51.cast>0)return "cast";
 if(motion51.attack>0)return "attack";
 if(combat.guard>0)return "guard";
 if(player.attackTimer>0)return "attack";
 if(player.moving&&motion51.legs>.1)return movementInput.running&&player.stamina>0?"run":"walk";
 if(motion51.heal>0)return "recover";
 return "idle"
}
function frameChoice51(dir,pose,phase,kind,weapon){
 const canSide=dir===1||dir===2||dir===6||dir===7,mirror=dir>=6;
 let index=null;if(canSide){
  if(pose==="walk")index=Math.floor(phase)%4===0||Math.floor(phase)%4===2?null:Math.floor(phase)%4===1?0:1;
  else if(pose==="run")index=Math.floor(phase)%3===1?2:Math.floor(phase)%3===2?1:0;
  else if(pose==="dodge")index=3;
  else if(pose==="hurt")index=7;
  else if(pose==="attack"&&weapon==="sword")index=motion51.attack>motion51.attackLength*.48?4:5;
  else if(pose==="guard"&&weapon==="sword")index=6;
 }
 if(index!==null&&animationAtlas51.action[index])return {sp:animationAtlas51.action[index],key:"a"+index,mirror,baked:index>=4&&index<=6,rig:false};
 const sp=animationAtlas51.turn[dir]||fallbackTurn51(dir);return {sp,key:"t"+dir,mirror:false,baked:false,rig:true}
}
function dressedFrame51(kind,cloak,armor,dir,pose,phase,weapon){
 const q=frameChoice51(dir,pose,phase,kind,weapon);if(!q.sp)return null;
 // Frame cache includes armor and cloak, bounded independently from the older art cache.
 const f=q.rig&&(pose==="walk"||pose==="run")?Math.floor(phase)%8:0,key=[q.key,kind,cloak,armor||"",dir,f,pose==="run"?"r":"",q.mirror?"m":""].join(":");
 const c=cacheFrame51(key,()=>{
  const cv=document.createElement("canvas");cv.width=72;cv.height=64;const g=cv.getContext("2d");g.imageSmoothingEnabled=false;
  if(q.mirror){g.translate(72,0);g.scale(-1,1)}g.drawImage(q.sp,0,0);if(q.mirror)g.setTransform(1,0,0,1,0,0);
  if(q.rig&&f!==0){
   // Four-beat footfalls with two in-between frames. Only the boots are split;
   // the hand-authored hood, face and torso remain anatomically consistent.
   const stride=Math.round(Math.sin(f*Math.PI/4)*(pose==="run"?3:2));g.clearRect(0,49,72,15);
   g.drawImage(q.sp,0,49,36,15,0,49+stride,36,15);g.drawImage(q.sp,36,49,36,15,36,49-stride,36,15)
  }
  const im=g.getImageData(0,0,72,64),d=im.data,pal={moss:[0,0,0],wine:[48,-19,-11],night:[-18,-7,35],ash:[7,5,12]}[cloak]||[0,0,0];
  for(let y=0;y<64;y++)for(let x=0;x<72;x++){const i=(y*72+x)*4;if(d[i+3]<90)continue;const r=d[i],b=d[i+2],gg=d[i+1];if(gg>r*.93&&gg>b*1.19&&gg>30){d[i]=clamp(r+pal[0],0,255);d[i+1]=clamp(gg+pal[1],0,255);d[i+2]=clamp(b+pal[2],0,255)}}
  g.putImageData(im,0,0);
  // Equipment accents are constrained to existing body pixels, rather than floating rectangles.
  const col=classVisual51[kind]||classVisual51.traveler,back=dir>=3&&dir<=5;
  if(!back&&q.rig){const accent=kind==="mage"?col.accent:kind==="rogue"?col.accent:"#cbb98d";
   for(const [x,y]of [[35,27],[36,27],[36,28]]){const j=(y*72+x)*4;if(d[j+3]>160)rect(g,accent,x,y,1,1)}
   if(kind==="mage"){for(const [x,y]of [[34,17],[35,16],[36,17],[35,18]])if(d[(y*72+x)*4+3]>160)rect(g,col.accent,x,y,1,1)}
   if(kind==="rogue"){for(let y=33;y<=35;y++)for(let x=30;x<=39;x++)if(d[(y*72+x)*4+3]>190&&((x+y)%3!==0))rect(g,col.dark,x,y,1,1)}
   if(kind==="warrior"||armor){const strong=armor&&["ironPlate","moonArmor","kingArmor"].includes(armor),tint=armor==="moonArmor"?"#b09bcd":armor==="kingArmor"?"#b89e65":strong?"#b9bcb7":"#987e61";
    for(const sy of [30,31,32])for(const sx of [27,28,29,42,43,44])if(d[(sy*72+sx)*4+3]>190)rect(g,sy===30?tint:col.dark,sx,sy,1,1)
   }
  }
  return cv
 });return {...q,sp:c}
}
function heroWeapon51(g,type,angle,phase,kind,guarded){
 const colors={sword:["#bac4bd","#f2e7c4"],dagger:["#8baca5","#d8f3cc"],axe:["#999c9c","#d8c898"],spear:["#afbec0","#e5eedb"],bow:["#9c7647","#d4ba7b"],staff:["#745d90","#d5b6fa"]};const [steel,light]=colors[type]||colors.sword;
 g.save();g.rotate(angle);g.lineCap="round";g.lineJoin="round";
 const len=type==="dagger"?16:type==="spear"?45:type==="axe"?27:type==="staff"?37:28;
 if(type==="bow"){g.strokeStyle="#3a2921";g.lineWidth=5;g.beginPath();g.moveTo(-9,-14);g.quadraticCurveTo(17,0,-9,14);g.stroke();g.strokeStyle=steel;g.lineWidth=2;g.stroke();g.strokeStyle="#e3d2ab";g.lineWidth=1;g.beginPath();g.moveTo(-9,-14);g.lineTo(guarded?-14:-9,0);g.lineTo(-9,14);g.stroke();if(phase>0){g.strokeStyle=light;g.beginPath();g.moveTo(-12,0);g.lineTo(27,0);g.stroke()}}
 else if(type==="staff"||type==="spear"){g.strokeStyle="#332620";g.lineWidth=6;g.beginPath();g.moveTo(-12,0);g.lineTo(len,0);g.stroke();g.strokeStyle=steel;g.lineWidth=2;g.stroke();if(type==="staff"){poly(g,"#53446f",[[len-6,0],[len,-7],[len+7,0],[len,7]]);poly(g,light,[[len-2,0],[len,-4],[len+4,0],[len,4]])}else poly(g,light,[[len-6,-3],[len+4,0],[len-6,3]])}
 else{g.strokeStyle="#382d25";g.lineWidth=5;g.beginPath();g.moveTo(-7,0);g.lineTo(4,0);g.stroke();if(type==="axe"){g.strokeStyle="#947b54";g.lineWidth=3;g.beginPath();g.moveTo(0,0);g.lineTo(len,0);g.stroke();poly(g,steel,[[len-8,0],[len-10,-11],[len+8,-13],[len+13,-3],[len+7,7]]);poly(g,light,[[len-10,-11],[len+8,-13],[len+13,-3],[len+8,-8]])}
  else{poly(g,"#343e40",[[2,-3],[len-4,-4],[len+4,0],[len-4,4],[2,3]]);poly(g,steel,[[3,-2],[len-4,-3],[len+2,0],[len-3,2],[3,2]]);poly(g,light,[[4,-2],[len-4,-3],[len+2,0],[4,0]]);g.strokeStyle="#b5975b";g.lineWidth=3;g.beginPath();g.moveTo(2,-6);g.lineTo(2,6);g.stroke()}
 }g.restore()
}
function drawHero51(){
 const kind=player.classId||"traveler",pose=heroPose51(),dir=direction51(player.dirX,player.dirY,motion51.dir),weapon=activeGear()?.type||(kind==="mage"?"staff":kind==="rogue"?"dagger":"sword"),reduced=settings.motionReduced;
 let phase=reduced?0:Math.floor(motion51.phase*8)%8;
 const armor=state.gear?.armor||null,q=dressedFrame51(kind,state.cloak||"moss",armor,dir,pose,phase,weapon);if(!q)return false;
 const x=player.x-camera.x,y=player.y-camera.y,now=performance.now(),facing=Math.atan2(player.dirY,player.dirX),palette=classVisual51[kind]||classVisual51.traveler;
 const progress=motion51.attack>0?clamp(1-motion51.attack/motion51.attackLength,0,1):clamp(1-player.attackTimer/.23,0,1),roll=pose==="dodge",alive=pose!=="fallen";
 let tilt=0,lift=0,sx=1,sy=1,opacity=1;
 if(!reduced){
  if(pose==="idle")lift=Math.sin(motion51.elapsed*2.8)*.55;
  if(pose==="walk"||pose==="run"){lift=Math.abs(Math.sin(phase*Math.PI/4))*(pose==="run"?2.8:1.6);tilt=Math.cos(dir*Math.PI/4-Math.PI/2)*(pose==="run"?.09:.035)}
  if(roll){tilt=Math.sin(dir*Math.PI/4)*.32;if(q.rig){sx=1.09;sy=.65;lift=2}}
  if(pose==="attack"&&q.rig){tilt=Math.sin(dir*Math.PI/4)*(.12*Math.sin(progress*Math.PI));lift=Math.sin(progress*Math.PI)*2}
  if(pose==="hurt"){tilt=-Math.sin(dir*Math.PI/4)*.15;sx=.97;sy=.93}
 }
 if(!alive){const t=reduced?1:clamp((now-(motion51.deathAt??now))/400,0,1);tilt=(dir>=5?-1:1)*t*1.22;sy=1-.25*t;opacity=1-.32*t}
 const scale=1.55,showWeapon=alive&&!!player.classId&&!roll&&pose!=="hurt"&&!q.baked,weaponAngle=pose==="attack"?facing-1.10+progress*2.1:pose==="guard"?facing-.72:facing+.48,weaponHandX=x+Math.cos(facing)*10+Math.sin(facing)*6,weaponHandY=y-33+Math.sin(facing)*8;
 if(roll&&!reduced&&settings.quality!=="low"){const r=input50.roll;if(r){ctx.save();ctx.globalAlpha=.18;for(let i=2;i>=1;i--){ctx.globalAlpha=.10+i*.035;ctx.drawImage(q.sp,Math.round(x-72*scale/2-r.dx*i*12),Math.round(y-59*scale-r.dy*i*12+5),72*scale,64*scale)}ctx.restore()}}
 ctx.save();ctx.fillStyle="#07120fa0";ctx.beginPath();ctx.ellipse(x,y+3,roll?20:15,roll?5:6,0,Math.PI*2);ctx.fill();ctx.restore();
 function equipment(){ctx.save();ctx.translate(weaponHandX,weaponHandY-lift);heroWeapon51(ctx,weapon,weaponAngle,pose==="attack"?progress:0,kind,pose==="guard");ctx.restore()}
 if(showWeapon&&dir>=3&&dir<=5)equipment();
 ctx.save();ctx.translate(Math.round(x),Math.round(y-lift+4));ctx.rotate(tilt);ctx.scale(sx,sy);ctx.globalAlpha=opacity*(player.invulnerable>0&&pose==="hurt"?.82:1);ctx.imageSmoothingEnabled=false;ctx.drawImage(q.sp,-72*scale/2,-59*scale,72*scale,64*scale);ctx.restore();
 if(showWeapon&&!(dir>=3&&dir<=5))equipment();
 if(pose==="guard"){ctx.save();ctx.strokeStyle=kind==="mage"?"#bca8edbb":"#d4ca9ab0";ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y-24,28,facing-1.04,facing+1.04);ctx.stroke();ctx.restore()}
 if(pose==="attack"&&weapon!=="bow"&&weapon!=="staff"){ctx.save();ctx.strokeStyle=weapon==="axe"?"#edcf9ab0":"#eee7c6b0";ctx.lineWidth=weapon==="axe"?4:2;ctx.globalAlpha=.85*(1-progress);ctx.beginPath();ctx.arc(x,y-27,weapon==="spear"?48:weapon==="dagger"?25:36,facing-1.15+progress*.65,facing+.5+progress*.65);ctx.stroke();ctx.restore()}
 if(pose==="cast"||pose==="recover"){ctx.save();ctx.strokeStyle=pose==="recover"?"#ade7a8":palette.accent;ctx.globalAlpha=.6;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y+1,22+(pose==="cast"?motion51.cast*15:0),9,0,0,Math.PI*2);ctx.stroke();ctx.restore()}
 return true
}
const draw50Legend=drawCharacter;
drawCharacter=function(ent,kind,enemy=false){
 if(!enemy&&ent===player&&!state.mounted&&drawHero51())return;
 draw50Legend(ent,kind,enemy)
};
// State hooks respond to actual successful actions; blocked attempts do not animate.
const attack50Legend=attack,dodge50Legend=dodge,special50Legend=useSpecialAbility,guard50Legend=guard,damage50Legend=damagePlayer;
attack=function(){const old=player.attackCooldown;attack50Legend();if(old<=0&&player.attackCooldown>0){motion51.attackLength=Math.min(.36,Math.max(.18,player.attackCooldown*.75));motion51.attack=motion51.attackLength}};
dodge=function(){const old=player.dodgeCooldown;dodge50Legend();if(old<=0&&player.dodgeCooldown>0){motion51.attack=0;motion51.cast=0}};
useSpecialAbility=function(){const old=specialCooldown;special50Legend();if(old<=0&&specialCooldown>0){motion51.cast=.58;motion51.attack=0}};
guard=function(){const old=combat.guardCD;guard50Legend();if(old<=0&&combat.guardCD>0)motion51.attack=0};
damagePlayer=function(n,e){const old=player.hp;damage50Legend(n,e);if(player.hp<old){motion51.hurt=.28;motion51.attack=0;motion51.cast=0}};
const potion50Legend=usePotion,food50Legend=eatFood;
usePotion=function(){const hp=player.hp;potion50Legend();if(player.hp>hp)motion51.heal=.55};
eatFood=function(){const hp=player.hp;food50Legend();if(player.hp>hp)motion51.heal=.45};
const death50Legend=showDeathPanel;
showDeathPanel=function(){motion51.deathAt=performance.now();death50Legend()};
const respawn50Legend=restartPlayer,restore50Legend=restore,reset50Legend=resetWorld;
restartPlayer=function(){respawn50Legend();resetMotion51();motion51.heal=.7};
restore=function(data){const ok=restore50Legend(data);if(ok)resetMotion51();return ok};
resetWorld=function(seed){resetMotion51();reset50Legend(seed)};
const update50Legend=updateGame;
updateGame=function(dt){
 if(!activePlay())return;const x=player.x,y=player.y,hp=player.hp,zone=zone45();update50Legend(dt);if(!activePlay())return;
 const moved=zone===zone45()?Math.hypot(player.x-x,player.y-y):0;
 motion51.legs=moved<80?moved:0;motion51.elapsed+=dt;motion51.dir=direction51(player.dirX,player.dirY,motion51.dir);
 if(motion51.legs>.1)motion51.phase=(motion51.phase+motion51.legs/(movementInput.running?42:33))%16;else motion51.phase=0;
 for(const k of ["attack","cast","hurt","heal"])motion51[k]=Math.max(0,motion51[k]-dt);
 if(player.hp-hp>=3)motion51.heal=.48;
 for(const e of motion51.fallen)e.life-=dt;motion51.fallen=motion51.fallen.filter(e=>e.life>0&&e.zone===zone45());
};
// Individual creature rhythms feed the existing boss/creature renderer.
const creatureMotion51={
 wolf:{gait:15,bob:2.8,lean:.025,stretch:.09,wind:.12},
 goblin:{gait:11,bob:2.1,lean:.05,stretch:.04,wind:.12},
 forestCreature:{gait:5,bob:1.3,lean:.025,stretch:.03,wind:.07},
 wraith:{gait:3,bob:1.2,lean:.04,stretch:.035,wind:.06},
 shade:{gait:12,bob:2.8,lean:.07,stretch:.07,wind:.12},
 knight:{gait:6,bob:1.5,lean:.025,stretch:.02,wind:.09},
 boss:{gait:4,bob:1.2,lean:.025,stretch:.025,wind:.07},
 sentinel:{gait:4,bob:1.1,lean:.02,stretch:.025,wind:.05},
 vigil:{gait:3,bob:1.8,lean:.035,stretch:.04,wind:.05},
 herald:{gait:8,bob:2.3,lean:.05,stretch:.05,wind:.08},
 veilKing:{gait:4,bob:1.4,lean:.03,stretch:.035,wind:.06},
 vaultKeeper:{gait:3,bob:1.0,lean:.015,stretch:.025,wind:.06}
};
function enemyAnimation51(e,kind,now,move,hit,casting){
 const p=creatureMotion51[kind];if(!p||settings.motionReduced)return null;const v=Math.sin(now*p.gait+hash(e.homeX,e.homeY)*6),strike=!!(e.attackTimer>0&&!casting),t=hit?-.06:casting?-p.wind:strike?.12:move?v*p.lean:0;
 return {bob:move?Math.abs(v)*p.bob:Math.sin(now*2+hash(e.homeX,e.homeY)*6)*.55,tilt:t,sx:hit?1.035:strike?1+p.stretch:move?1+v*p.stretch*.45:1,sy:casting?.95:strike?1-p.stretch*.48:move?1-v*p.stretch*.35:1}
}
const defeat50Legend=defeatEnemy;
defeatEnemy=function(e){
 if(!e||e.dead)return;const visible=canSeeEnemy(e),zone=zone45();defeat50Legend(e);
 if(e.dead&&visible){const slot=spriteKinds45[e.type],sp=slot&&ascSprites45[slot[0]][slot[1]];if(sp){motion51.fallen.push({x:e.x,y:e.y,zone,life:.70,sp,kind:e.type,dir:e.directionX<0?-1:1});if(motion51.fallen.length>18)motion51.fallen.shift()}}
};
function drawFallen51(add){
 if(settings.motionReduced)return;
 for(const f of motion51.fallen){if(f.zone!==zone45()||f.life<=0)continue;add(f.x,f.y,()=>{const x=f.x-camera.x,y=f.y-camera.y,t=1-f.life/.70,w=bossScripts45[f.kind]?112:f.kind==="forestCreature"?78:61,h=w*f.sp.height/f.sp.width;ctx.save();ctx.globalAlpha=(1-t)*.72;ctx.translate(x,y+3);ctx.rotate(f.dir*Math.min(1.25,t*1.6));ctx.scale(f.dir,1-t*.25);ctx.drawImage(f.sp,-w/2,-h+3,w,h);ctx.restore()})}
}
// Lia's expressions are tied to the current dialogue text, without changing choice callbacks.
function liaMood51(text){const s=String(text).toLowerCase();if(/morr|morte|perde|perdi|luto|desped|culpa|triste|chora|sacrif|esquec|não vou pedir/.test(s))return "grief";if(/obrigad|esperança|alegr|amanhã|bondade|jornada menos|reconstru|nova aurora/.test(s))return "relief";if(/perigo|receio|medo|cuidado|névoa|ameaça|escuridão|atento/.test(s))return "concern";return "calm"}
const dialogue50Legend=openDialogue;
openDialogue=function(npc,description,choices=[]){
 dialogue50Legend(npc,description,choices);const p=$("npcPortrait");if(!p)return;for(const mood of ["calm","concern","relief","grief"])p.classList.remove("lia-"+mood);if(npc.id==="lia"||npc.portrait==="lia"&&/^Lia(?:,|$)/.test(npc.name))p.classList.add("lia-"+liaMood51(description))
};
const ui50Legend=bindRebirthUI;
bindRebirthUI=function(){
 ui50Legend();if(typeof MutationObserver!=="undefined"){
  const observer=new MutationObserver(()=>{const p=$("npcPortrait"),name=$("dialogueSpeaker").textContent||"";if(!p)return;
   for(const key of ["calm","concern","relief","grief"])p.classList.remove("lia-"+key);
   if(/^Lia(?:,|$)/.test(name))p.classList.add("lia-"+liaMood51($("dialogueText").textContent))
  });observer.observe($("dialogueText"),{childList:true,characterData:true,subtree:true});observer.observe($("dialogueSpeaker"),{childList:true,characterData:true,subtree:true})
 }
};
const preview50Legend=drawHeroPreview;
drawHeroPreview=function(c,cloak){
 if(!c||!animationAtlas51.turn[0])return preview50Legend(c,cloak);
 const g=c.getContext("2d"),q=dressedFrame51("traveler",cloak,null,0,"idle",0,"sword");g.imageSmoothingEnabled=false;g.fillStyle="#162218";g.fillRect(0,0,c.width,c.height);const s=Math.min(c.width/72,c.height/64)*.96;g.drawImage(q.sp,Math.round((c.width-q.sp.width*s)/2),Math.round((c.height-q.sp.height*s)/2),q.sp.width*s,q.sp.height*s)
};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",bootRebirth,{once:true});else bootRebirth();
