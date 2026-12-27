// V50 original pixel-art assets, visual feedback and adaptive resolution.
"use strict";
const masterpieceSprites50={npcs:[],props:[]};
function decodeAtlas50(name,source){
 const cw=Math.floor(source.width/3),ch=Math.floor(source.height/2);
 for(let i=0;i<6;i++){
  const t=document.createElement("canvas");t.width=cw;t.height=ch;
  const g=t.getContext("2d");g.drawImage(source,i%3*cw,Math.floor(i/3)*ch,cw,ch,0,0,cw,ch);
  const im=g.getImageData(0,0,cw,ch),d=im.data;let x0=cw,y0=ch,x1=0,y1=0;
  for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){const j=(y*cw+x)*4,a=d[j+3];if(a<48){d[j+3]=0;continue}d[j+3]=Math.min(255,Math.max(0,(a-38)*255/217));if(d[j+3]>100){x0=Math.min(x,x0);y0=Math.min(y,y0);x1=Math.max(x,x1);y1=Math.max(y,y1)}}
  if(x1<=x0||y1<=y0)continue;g.putImageData(im,0,0);
  const c=document.createElement("canvas"),size=name==="npcs"?[40,57]:i===0?[30,22]:i===1?[47,32]:i===2?[35,30]:i===4?[32,58]:[53,57];c.width=size[0];c.height=size[1];const p=c.getContext("2d");p.imageSmoothingEnabled=false;
  const sw=x1-x0+1,sh=y1-y0+1,scale=Math.min((c.width-2)/sw,(c.height-2)/sh),w=Math.round(sw*scale),h=Math.round(sh*scale);
  p.drawImage(t,x0,y0,sw,sh,Math.round((c.width-w)/2),c.height-h-1,w,h);masterpieceSprites50[name][i]=c
 }
}
function loadAtlas50(name){if(typeof Image==="undefined")return;const img=new Image();img.onload=()=>{try{decodeAtlas50(name,img)}catch(e){console.warn("Darkwood: arte de reserva",name,e)}};img.src="assets/masterpiece-"+name+".webp"}
loadAtlas50("npcs");loadAtlas50("props");
const npcSlots50={lia:0,merchant:1,elder:2,soren:3,ivar:4,nyra:5,orun:1,maelis:2};const char45Master=drawCharacter;
drawCharacter=function(ent,kind,enemy=false){
 const index=npcSlots50[ent.id]??npcSlots50[kind],sp=masterpieceSprites50.npcs[index];
 if(!enemy&&sp&&ent!==player&&!["innkeeper","smith","priest"].includes(ent.id)){
  const x=ent.x-camera.x,y=ent.y-camera.y,now=performance.now()*.001,reduced=settings.motionReduced,walk=ent.moving,bob=reduced?0:walk?Math.sin(now*10)*2:Math.sin(now*2+hash(ent.x,ent.y)*4)*.6,scale=1.32;
  ctx.save();ctx.fillStyle="#081413b0";ctx.beginPath();ctx.ellipse(x,y+3,15,5,0,0,Math.PI*2);ctx.fill();ctx.translate(Math.round(x),Math.round(y-bob));ctx.scale(ent.dirX<-.2?-1:1,1);if(walk&&!reduced)ctx.rotate(Math.sin(now*10)*.035);
  ctx.imageSmoothingEnabled=false;ctx.drawImage(sp,-sp.width*scale/2,-sp.height*scale+5,sp.width*scale,sp.height*scale);ctx.restore();return
 }
 if(!enemy&&ent===player&&input50.roll&&!settings.motionReduced&&settings.quality!=="low"){
  const r=input50.roll,x=ent.x-camera.x,y=ent.y-camera.y;
  ctx.save();ctx.strokeStyle="#c4c9b166";ctx.lineWidth=2;for(let i=1;i<=3;i++){const d=10*i,xx=x-r.dx*d,yy=y-r.dy*d;ctx.globalAlpha=1-i*.23;ctx.beginPath();ctx.ellipse(xx,yy+3,12,5,0,0,Math.PI*2);ctx.stroke()}ctx.restore()
 }
 char45Master(ent,kind,enemy)
};
const rock45Master=rockSprite;
rockSprite=function(v,biome){return !["cave","ruin"].includes(biome)&&masterpieceSprites50.props[0]||rock45Master(v,biome)};
let scenerySeed50=null,scenery50=[];
function prepareScenery50(){
 if(scenerySeed50===state.seed)return;scenerySeed50=state.seed;scenery50=[];
 for(let y=180;y<3880;y+=150)for(let x=180;x<5080;x+=150){
  const h=hash(x+state.seed,y),px=x+Math.round(h*73),py=y+Math.round(hash(y+state.seed,x)*72);if(h>.49||pathAt(px,py)||worldBlocked(px,py,16)||npcs.some(n=>distance(n,{x:px,y:py})<95)||entryProps.some(n=>distance(n,{x:px,y:py})<100)||memorySites.some(n=>distance(n,{x:px,y:py})<75)||points.some(n=>distance(n,{x:px,y:py})<100))continue;
  const biome=biomeAt(px,py);if(!["forest","swamp","ruin","dark","grove"].includes(biome))continue;
  scenery50.push({x:px,y:py,slot:biome==="ruin"&&h<.11?5:h<.30?2:1,scale:.7+hash(py,px)*.36})
 }
}
const props45Master=drawChronicleProps;
drawChronicleProps=function(add){
 props45Master(add);if(!surface45()||titleActive)return;if(masterpieceSprites50.props.length){prepareScenery50();for(const p of scenery50)if(onScreen(p.x,p.y,85)){const sp=masterpieceSprites50.props[p.slot];if(sp)add(p.x,p.y,()=>{ctx.save();ctx.globalAlpha=.92;drawPixel(sp,p.x-camera.x,p.y-camera.y,p.scale);ctx.restore()})}
 for(const [x,y] of [[850,810],[999,908],[1480,1145],[3830,1490],[4000,3250]]){const sp=masterpieceSprites50.props[4];if(sp)add(x,y,()=>{drawPixel(sp,x-camera.x,y-camera.y,1.05);if(settings.quality!=="low"&&getDaylightIntensity()<.58){const xx=x-camera.x,yy=y-camera.y-32,g=ctx.createRadialGradient(xx,yy,1,xx,yy,44);g.addColorStop(0,"#e7a74845");g.addColorStop(1,"#e7a74800");ctx.fillStyle=g;ctx.fillRect(xx-44,yy-44,88,88)}})}
 }
 if(master50().trial.revealed){const p=eclipseEntrance50();add(p.x,p.y,()=>{const x=p.x-camera.x,y=p.y-camera.y,sp=masterpieceSprites50.props[3];drawPixel(sp||landmarkSprite("portal"),x,y,1.55);ctx.save();ctx.strokeStyle="#e7c98b";ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y+4,24,10,0,0,Math.PI*2);ctx.stroke();ctx.restore();if(distance(player,p)<145)drawText("Observatório do Eclipse",x,y-89,11,"#f0d8a8","center")})}
};
const floor45Master=interiorFloorArt;
interiorFloorArt=function(r){return r.ritual?tileArt("cave",2):floor45Master(r)};
function eclipseFloor50(r){
 if(!r.ritual)return;const p=roomPos(r,11,8),x=p.x-camera.x,y=p.y-camera.y;
 ctx.save();ctx.strokeStyle="#b08b536e";ctx.lineWidth=2;
 for(const rad of [65,115,128]){ctx.beginPath();ctx.arc(x,y,rad,0,Math.PI*2);ctx.stroke()}
 ctx.setLineDash([5,12]);ctx.strokeStyle="#d6ba797c";ctx.beginPath();ctx.arc(x,y,103,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
 for(let i=0;i<8;i++){const a=i*Math.PI/4,xx=x+Math.cos(a)*115,yy=y+Math.sin(a)*115;ctx.beginPath();ctx.moveTo(xx-4,yy-4);ctx.lineTo(xx+4,yy+4);ctx.moveTo(xx+4,yy-4);ctx.lineTo(xx-4,yy+4);ctx.stroke()}ctx.restore()
}
function eclipseFixtures50(r,add){
 if(!r.ritual)return;
 for(const [col,row]of [[2,4],[20,4],[2,12],[20,12]]){const p=roomPos(r,col,row);add(p.x,p.y,()=>fixture(p.x,p.y,"lantern"))}
 const p=eclipseBrazier50;add(p.x,p.y,()=>{fixture(p.x,p.y,"rune");drawText("BRASEIRO",p.x-camera.x,p.y-camera.y-42,10,"#d9c3a1","center")});
 const q=eclipseChest50;if(master50().trial.round===3)add(q.x,q.y,()=>{fixture(q.x,q.y,"chest");drawText("ALTAR DA AURORA",q.x-camera.x,q.y-camera.y-35,10,"#f2d693","center")})
}
// Auto quality changes only backing resolution (never game speed or explicit quality settings).
const ratio45Master=window.rebirthPixelRatio,perf50={scale:1,start:0,frames:0,last:0,slow:0,fast:0,fps:0};
window.rebirthPixelRatio=max=>ratio45Master(max)*(settings.quality==="auto"?perf50.scale:1);
const render45Master=renderGame;
renderGame=function(){
 const lastRender=lastEconomyRender45;render45Master();if(titleActive||document.hidden||modalOpen()||gameOver){perf50.start=0;perf50.frames=0;show("performance50",false);return}
 if(settings.quality==="low"&&lastRender===lastEconomyRender45)return;const now=performance.now();if(now===perf50.last)return;perf50.last=now;
 if(!perf50.start){perf50.start=now;perf50.frames=0}perf50.frames++;
 if(now-perf50.start>=3000){
  perf50.fps=Math.round(perf50.frames*1000/(now-perf50.start));perf50.start=now;perf50.frames=0;perf50.slow=perf50.fps<40?perf50.slow+1:0;perf50.fast=perf50.fps>55?perf50.fast+1:0;
  if(settings.quality==="auto"){const old=perf50.scale;if(perf50.slow>=2){perf50.scale=Math.max(.8,Math.round((old-.1)*10)/10);perf50.slow=0}else if(perf50.fast>=4){perf50.scale=Math.min(1,Math.round((old+.1)*10)/10);perf50.fast=0}if(old!==perf50.scale)resizeGameCanvas()}
  setText("performance50",perf50.fps+" FPS · "+(settings.quality==="auto"?Math.round(perf50.scale*100)+"%":settings.quality==="low"?"Economia":"Alta"));show("performance50",!!settings.showFPS)
 }
};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",bootRebirth,{once:true});else bootRebirth();
