// V45 art, tactical indicators and low-overhead presentation.
// Two original 3×2 sprite atlases, with transparent pixel-art fallback for slow networks.
"use strict";
const ascSprites45={bosses:[],creatures:[]};
const spriteKinds45={boss:["bosses",0],sentinel:["bosses",1],vigil:["bosses",2],herald:["bosses",3],veilKing:["bosses",4],vaultKeeper:["bosses",5],goblin:["creatures",0],wolf:["creatures",1],forestCreature:["creatures",2],wraith:["creatures",3],shade:["creatures",4],knight:["creatures",5]};
function decodeAscAtlas45(name,source){
 const cw=Math.floor(source.width/3),ch=Math.floor(source.height/2),boss=name==="bosses",dw=boss?80:52,dh=boss?86:57;
 for(let i=0;i<6;i++){
  const t=document.createElement("canvas");t.width=cw;t.height=ch;const g=t.getContext("2d");g.drawImage(source,(i%3)*cw,Math.floor(i/3)*ch,cw,ch,0,0,cw,ch);
  const im=g.getImageData(0,0,cw,ch),d=im.data;let x0=cw,y0=ch,x1=0,y1=0;
  // The source has authentic alpha; suppress the low-opacity colored matte around each figure.
  for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){const j=(y*cw+x)*4,a=d[j+3];if(a<48){d[j+3]=0;continue}d[j+3]=Math.min(255,Math.max(0,(a-38)*255/217));if(d[j+3]>100){x0=Math.min(x,x0);y0=Math.min(y,y0);x1=Math.max(x,x1);y1=Math.max(y,y1)}}
  if(x1<=x0||y1<=y0)continue;g.putImageData(im,0,0);
  const c=document.createElement("canvas");c.width=dw;c.height=dh;const a=c.getContext("2d");a.imageSmoothingEnabled=false;
  const sw=x1-x0+1,sh=y1-y0+1,scale=Math.min((dw-4)/sw,(dh-4)/sh),w=Math.round(sw*scale),h=Math.round(sh*scale);
  a.drawImage(t,x0,y0,sw,sh,Math.round((dw-w)/2),dh-h-2,w,h);ascSprites45[name][i]=c;
 }
}
function loadAsc45(name,path){if(typeof Image==="undefined")return;const img=new Image();img.onload=()=>{try{decodeAscAtlas45(name,img)}catch(e){console.warn("Darkwood: sprite fallback",name,e)}};img.src=path}
loadAsc45("bosses","assets/ascension-bosses.webp");loadAsc45("creatures","assets/ascension-creatures.webp");
const drawChar35=drawCharacter;
drawCharacter=function(ent,kind,enemy=false){
 const slot=spriteKinds45[kind],sprite=slot&&ascSprites45[slot[0]][slot[1]];
 if(!enemy||!sprite){drawChar35(ent,kind,enemy);return}
 const x=ent.x-camera.x,y=ent.y-camera.y,boss=!!bossScripts45[kind],width=boss?118:kind==="forestCreature"?82:kind==="wolf"?68:64,height=width*sprite.height/sprite.width,now=performance.now()*.001,move=ent.state==="chase"||ent.state==="wander",hit=ent.hitTimer>0,casting=ent.windup>0||(boss&&ascCombat45.boss===ent.id&&ascCombat45.castLeft>0),reduced=settings.motionReduced;
 const motion=typeof enemyAnimation51==="function"?enemyAnimation51(ent,kind,now,move,hit,casting):null;
 const bob=motion?motion.bob:reduced?0:move?Math.sin(now*(kind==="wolf"?15:8)+hash(ent.homeX,ent.homeY)*6)*2.6:Math.sin(now*2+hash(ent.homeX,ent.homeY)*6)*.8;
 const hover=["shade","wraith","vigil"].includes(kind)?(reduced?5:5+Math.sin(now*2.6)*3):0;
 const facing=ent.directionX<-.2?-1:1,wind=casting?Math.sin(now*9)*.035:0,tilt=motion?motion.tilt:reduced?0:hit?.08:casting?-.07+wind:ent.attackTimer>0?.13:move?Math.sin(now*8)*.025:0;
 ctx.save();ctx.fillStyle="#07100ca6";ctx.beginPath();ctx.ellipse(x,y+2,width*.29,boss?13:7,0,0,Math.PI*2);ctx.fill();
 if(ent.exposed45>0){ctx.strokeStyle="#ceeda6";ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y,width*.33,10,0,0,Math.PI*2);ctx.stroke()}
 if(casting){ctx.lineWidth=2;ctx.strokeStyle=boss?bossScripts45[kind].color:"#efb384";ctx.fillStyle="#bc58572a";ctx.beginPath();ctx.arc(x,y,ent.attackRange,0,Math.PI*2);ctx.fill();ctx.stroke()}
 ctx.translate(Math.round(x),Math.round(y-bob-hover));ctx.scale(facing*(motion?.sx||1),motion?.sy||1);ctx.rotate(tilt);ctx.imageSmoothingEnabled=false;
 if(hit)ctx.globalAlpha=.65;ctx.drawImage(sprite,-width/2,-height+5,width,height);ctx.restore();
 const bar=boss?64:Math.min(34,width*.6),yy=y-height-hover-8;rect(ctx,"#231d1cdd",x-bar/2,yy,bar,5);rect(ctx,boss?bossScripts45[kind].color:"#b55e58",x-bar/2,yy,bar*Math.max(0,ent.hp/ent.maxHp),4);
 if(boss)drawText(bossScripts45[kind].name,x,yy-4,10,"#f1dfa9","center");
 if(ascCombat45.lock?.id===ent.id){ctx.save();ctx.strokeStyle="#eee0ac";ctx.lineWidth=1.5;ctx.setLineDash([4,4]);ctx.beginPath();ctx.ellipse(x,y,Math.max(18,width*.37),11,0,0,Math.PI*2);ctx.stroke();ctx.restore()}
};
const props35=drawChronicleProps;
drawChronicleProps=function(add){props35(add);if(!surface45())return;const a=journey45();
 if(state.quest>=2)for(const m of availableMemories45()){if(a.memories[m.id])continue;add(m.x,m.y,()=>{const x=m.x-camera.x,y=m.y-camera.y;const s=resourceSprite("strange");drawPixel(s,x,y,1.2);const g=ctx.createRadialGradient(x,y-9,1,x,y-9,38);g.addColorStop(0,"#d4b47245");g.addColorStop(1,"#d4b47200");ctx.fillStyle=g;ctx.fillRect(x-38,y-47,76,76);drawText("✦",x,y-34,15,"#f4d48a","center");if(distance(player,m)<125)drawText(m.name,x,y-48,10,"#f1dbad","center")})}
 for(const e of a.events.items){if(e.resolved)continue;add(e.x,e.y,()=>{const x=e.x-camera.x,y=e.y-camera.y;if(e.kind==="cache")fixture(e.x,e.y,"chest");else drawCharacter({...e,dirX:0,dirY:1,moving:false},e.kind==="merchant"?"merchant":"lia");drawText("!",x,y-(e.kind==="cache"?35:83),14,"#b8e0a0","center");if(distance(player,e)<150)drawText(eventData[e.kind].name,x,y-(e.kind==="cache"?48:96),10,"#e1eac7","center")})}
};
function drawHazard45(h){
 const x=h.x-camera.x,y=h.y-camera.y,p=clamp(1-h.left/h.duration,0,1);ctx.save();ctx.translate(x,y);ctx.strokeStyle="#f3c6ae";ctx.lineWidth=2;ctx.fillStyle="#bc56565c";ctx.beginPath();
 if(h.shape==="circle"){ctx.arc(0,0,h.r,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.strokeStyle=h.color;ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,h.r*p,0,Math.PI*2);ctx.stroke()}
 else if(h.shape==="ring"){ctx.arc(0,0,h.r,0,Math.PI*2);ctx.moveTo(h.inner,0);ctx.arc(0,0,h.inner,0,Math.PI*2,true);ctx.fill("evenodd");ctx.stroke();ctx.strokeStyle="#b6d7a3";ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,h.inner,0,Math.PI*2);ctx.stroke();ctx.fillStyle="#dfeab6";ctx.font="10px sans-serif";ctx.textAlign="center";ctx.fillText("ÁREA SEGURA",0,0);}
 else if(h.shape==="line"){ctx.rotate(h.angle);ctx.rect(-10,-h.width,h.length+10,h.width*2);ctx.fill();ctx.stroke();ctx.fillStyle=h.color+"6e";ctx.fillRect(-10,-h.width,(h.length+10)*p,h.width*2);ctx.strokeStyle="#f6e1bd";ctx.beginPath();ctx.moveTo(h.length-8,-8);ctx.lineTo(h.length,0);ctx.lineTo(h.length-8,8);ctx.stroke()}
 else if(h.shape==="cone"){ctx.rotate(h.angle);ctx.moveTo(0,0);ctx.arc(0,0,h.r,-h.span,h.span);ctx.closePath();ctx.fill();ctx.stroke();ctx.strokeStyle="#f3c6ae";ctx.beginPath();ctx.arc(0,0,h.r*p,-h.span,h.span);ctx.stroke()}
 ctx.restore();
}
const renderWorld35=renderWorld;
renderWorld=function(){renderWorld35();for(const h of ascCombat45.hazards)if(h.zone===zone45())drawHazard45(h);
 if(!titleActive&&player.classId&&journey45().resolve>=100){const x=player.x-camera.x,y=player.y-camera.y;ctx.save();ctx.strokeStyle="#e1bd7c";ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y,22,10,0,0,Math.PI*2);ctx.stroke();ctx.restore()}
};
// Tone mapping: readable sprites in low light and fewer full-screen overlays on economy quality.
drawAtmosphericLighting=function(){
 const w=canvas.clientWidth,h=canvas.clientHeight,night=1-getDaylightIntensity();if(settings.quality==="low"&&night<.45)return;
 ctx.save();const r=Math.max(w,h)*.84,g=ctx.createRadialGradient(w*.5,h*.47,Math.min(w,h)*.18,w*.5,h*.47,r);g.addColorStop(0,"rgba(0,0,0,0)");g.addColorStop(.7,"rgba(3,9,15,"+(night*.075+.055)+")");g.addColorStop(1,"rgba(3,6,13,"+(night*.17+.15)+")");ctx.fillStyle=g;ctx.fillRect(0,0,w,h);ctx.restore()
};
// Cache deterministic biome and path samples used by ground, without changing generated coordinates.
const biome35=biomeAt,path35=pathAt,biomeMemo45=new Map(),pathMemo45=new Map();
biomeAt=function(x,y){const sample=(x%64===32||x%64===-32)&&(y%64===32||y%64===-32);if(!sample)return biome35(x,y);const key=x+","+y;if(biomeMemo45.has(key))return biomeMemo45.get(key);const val=biome35(x,y);if(biomeMemo45.size<10000)biomeMemo45.set(key,val);return val};
pathAt=function(x,y){if(x%44||y%44)return path35(x,y);const key=x+","+y;if(pathMemo45.has(key))return pathMemo45.get(key);const val=path35(x,y);if(pathMemo45.size<12000)pathMemo45.set(key,val);return val};
const camera35=updateCamera;
updateCamera=function(dt){camera35(dt);camera.x=clamp(camera.x,0,Math.max(0,world.width-canvas.clientWidth));camera.y=clamp(camera.y,0,Math.max(0,world.height-canvas.clientHeight))};
const renderGame35=renderGame;
let lastEconomyRender45=-Infinity;
renderGame=function(){if(titleActive&&opened("titlePanel"))return;if(settings.motionReduced)camera.shake=0;const now=performance.now();if(settings.quality==="low"&&!modalOpen()&&now-lastEconomyRender45<32)return;lastEconomyRender45=now;renderGame35()};
// Keep the original game responsive on mobile while avoiding oversized backing canvases.
const baseRatio45=window.rebirthPixelRatio;
window.rebirthPixelRatio=max=>settings.quality==="auto"?Math.min(window.devicePixelRatio||1,window.innerWidth<=600?1.25:1.65):baseRatio45(max);
// Boot is deferred to masterpiece-art.js so V50 is initialized first.
