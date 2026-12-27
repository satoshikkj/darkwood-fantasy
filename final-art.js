// V35 — Final Edition artwork, directional figures, tiles, interiors and responsive combat FX.
// Original generated images are atlases decoded once into low resolution pixel canvases.
"use strict";
const finalAtlas={terrain:[],buildings:[],figures:[],hero:[]};
function loadAtlas(name,path,transparent=true,dim=[80,90]){
 if(typeof Image==="undefined")return;const img=new Image();img.onload=()=>{try{decodeFinalAtlas(name,img,transparent,dim)}catch(err){console.warn("Darkwood artwork fallback",name,err)}};img.src=path;
}
function decodeFinalAtlas(name,source,transparent=true,dim=[80,90]){
 const cw=Math.floor(source.width/2),ch=Math.floor(source.height/2);
 for(let i=0;i<4;i++){
  const a=document.createElement("canvas");a.width=cw;a.height=ch;const g=a.getContext("2d");g.drawImage(source,(i%2)*cw,Math.floor(i/2)*ch,cw,ch,0,0,cw,ch);
  let left=0,top=0,right=cw-1,bottom=ch-1;
  if(transparent){
   const im=g.getImageData(0,0,cw,ch),d=im.data;left=cw;top=ch;right=0;bottom=0;
   // The image service sometimes gives a pale semi-transparent matte. Remove it while preserving opaque highlights.
   let trueAlpha=0;for(let p=3;p<d.length;p+=4)if(d[p]<12)trueAlpha++;const nativeAlpha=trueAlpha>d.length/4*.08;
   for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){let p=(y*cw+x)*4,r=d[p],gg=d[p+1],b=d[p+2],mn=Math.min(r,gg,b),mx=Math.max(r,gg,b);
    if(!nativeAlpha&&(mn>188&&mx-mn<35||d[p+3]<100)){d[p+3]=0;continue}
    if(!nativeAlpha)d[p+3]=Math.min(255,Math.max(0,(d[p+3]-110)*2.1));
    if(d[p+3]>75){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y)}
   }g.putImageData(im,0,0);
  }
  if(right<=left||bottom<=top)continue;const c=document.createElement("canvas");c.width=dim[0];c.height=dim[1];let cg=c.getContext("2d");cg.imageSmoothingEnabled=false;
  if(transparent){const sw=right-left+1,sh=bottom-top+1,scale=Math.min((c.width-4)/sw,(c.height-5)/sh);cg.drawImage(a,left,top,sw,sh,Math.round((c.width-sw*scale)/2),Math.round(c.height-3-sh*scale),Math.round(sw*scale),Math.round(sh*scale))}
  else{cg.drawImage(a,0,0,cw,ch,0,0,c.width,c.height)}
  finalAtlas[name][i]=c;
 }
}
loadAtlas("terrain","assets/terrain-atlas.webp",false,[48,48]);
loadAtlas("buildings","assets/building-atlas.webp",true,[86,88]);
loadAtlas("figures","assets/figure-atlas.webp",true,[46,52]);
loadAtlas("hero","assets/hero-atlas.webp",true,[38,48]);
const tile35Fallback=tileArt;
tileArt=function(biome,v){
 const index=biome==="swamp"?3:["ruin","cave","fort","grave","ash"].includes(biome)?2:biome==="village"?1:0;
 const tex=finalAtlas.terrain[index];if(!tex)return tile35Fallback(biome,v);
 return artSprite("final:terrain:"+biome+":"+v,48,48,g=>{
  g.save();g.translate(24,24);if(v%2)g.scale(-1,1);g.rotate((v%4)*Math.PI/2);g.drawImage(tex,-24,-24,48,48);g.restore();
  const colors={ash:"#4e334b3d",cave:"#222c4630",grave:"#415b4b22",swamp:"#1948480f",forest:"#182c1920",fort:"#665c4320",ruin:"#41443e18",village:"#604e3722"};g.fillStyle=colors[biome]||"#1d281610";g.fillRect(0,0,48,48);
  for(let i=0;i<5;i++){let x=Math.floor(hash(i,v,93)*48),y=Math.floor(hash(i,v,106)*48);px(g,biome==="ash"?"#8b65773f":"#70906535",x,y,2,2)}
 })
};
function pathPattern(g){const c=finalAtlas.terrain[1];if(!c)return "#635a40";return g.createPattern(c.native||c,"repeat")||"#635a40"}
const house35Fallback=houseSprite;
houseSprite=function(v=0){
 return finalAtlas.buildings[v===1?1:v===2?2:0]||house35Fallback(v)
};
const baseProps35=drawChronicleProps;
drawChronicleProps=function(add){
 baseProps35(add);if(state.dungeon==="crypt")return;
 for(const p of entryProps){add(p.x,p.y,()=>{
   const x=p.x-camera.x,y=p.y-camera.y;if(p.kind==="inn"||p.kind==="forge"){drawText(p.kind==="inn"?"Hospedaria":"Forja",x,y-10,11,"#e8d4a8","center");rect(ctx,"#d5b87c",x-2,y-3,4,4)}else if(p.kind==="shrine"||p.kind==="vault"){const a=finalAtlas.buildings[3];drawPixel(a||propsSprite("gate"),x,y-12,1.8);if(p.kind==="vault")drawText("Cofre",x,y-64,11,"#ddc3ea","center")}
   else if(p.kind==="fish"){const wood="#95774d";rect(ctx,"#423a32",x-19,y-2,38,13);for(let i=0;i<7;i++){rect(ctx,wood,x-18+i*5,y-3,4,12);rect(ctx,"#c0a16c",x-18+i*5,y-3,4,1)}drawText("Pesca",x,y-16,10,"#bad6c6","center")}
 })}
 if(state.companion&&state.companion.hp>0){let c=state.companion;add(c.x,c.y,()=>drawCharacter(c,c.kind))}
};
// Crisp frames, motion anticipation and pose-dependent weapon effects.
const sprite35Fallback=characterSprite;
function heroTint(base,kind,cloak,dir,frame){
 return artSprite("finalhero:"+kind+":"+cloak+":"+dir+":"+frame,38,48,g=>{
  // Generated turnaround preserves facing. Walking alternates the feet, body height and cloak hem.
  const step=frame===1?1:frame===3?-1:frame===2?0:0;g.drawImage(base,0,-Math.abs(step),38,48);
  if(step){g.clearRect(0,43,38,5);g.drawImage(base,0,42,19,6,0,42+step,19,6);g.drawImage(base,19,42,19,6,19,42-step,19,6)}
  if(cloak!=="moss"){const im=g.getImageData(0,0,38,48),d=im.data;const palette={wine:[45,-20,-12],night:[-22,-6,48],ash:[4,0,12]}[cloak]||[0,0,0];for(let p=0;p<d.length;p+=4){if(d[p+3]&&d[p+1]>d[p]+4&&d[p+1]>d[p+2]+5){d[p]=Math.min(255,Math.max(0,d[p]+palette[0]));d[p+1]=Math.min(255,Math.max(0,d[p+1]+palette[1]));d[p+2]=Math.min(255,Math.max(0,d[p+2]+palette[2]))}}g.putImageData(im,0,0)}
  if(kind==="mage"){rect(g,"#a685ca",20,11,3,2);rect(g,"#d3b8eb",20,11,1,1)}else if(kind==="warrior"){rect(g,"#b5b7a5",13,14,4,2);rect(g,"#777e78",15,15,2,3)}else if(kind==="rogue")rect(g,"#ba9b6b",10,17,2,3)
 })
}
characterSprite=function(kind,dir,frame,weapon=false){
 if(["traveler","warrior","mage","rogue"].includes(kind)&&finalAtlas.hero[dir])return heroTint(finalAtlas.hero[dir],kind,state?.cloak||"moss",dir,frame);
 return sprite35Fallback(kind,dir,frame,weapon)
};
const char35Fallback=drawCharacter;
drawCharacter=function(ent,kind,enemy=false){
 const x=ent.x-camera.x,y=ent.y-camera.y,dx=enemy?ent.directionX:ent.dirX,dy=enemy?ent.directionY:ent.dirY;
 const figureIndex=kind==="knight"||kind==="sentinel"?1:["wraith","shade","vigil"].includes(kind)?2:["boss","veilKing","herald","vaultKeeper"].includes(kind)?3:null;
 if(enemy&&figureIndex!==null&&finalAtlas.figures[figureIndex]){
  if(ent.state==="windup"){ctx.save();ctx.fillStyle="#c76a492d";ctx.strokeStyle="#e4a06a";ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,ent.attackRange,0,6.283);ctx.fill();ctx.stroke();ctx.restore()}
  const sp=finalAtlas.figures[figureIndex],scale=ent.elite||kind==="boss"?2.4:1.65,frame=ent.state==="chase"?Math.floor(performance.now()/125)%4:0;const lift=frame%2===0?0:2;
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(Math.round(x),Math.round(y-lift));ctx.scale(dx<-.2?-1:1,1);if(ent.hitTimer>0){ctx.globalAlpha=.63;ctx.rotate(.045)}else if(ent.state==="windup")ctx.rotate(-.045);else if(ent.attackTimer>0)ctx.rotate(.09);
  ctx.drawImage(sp,-sp.width*scale/2,-sp.height*scale+8,sp.width*scale,sp.height*scale);ctx.restore();
  const barW=ent.elite||kind==="boss"?64:29,top=y-sp.height*scale;rect(ctx,"#292125",x-barW/2,top,barW,4);rect(ctx,ent.elite?"#b88ca1":"#b65e60",x-barW/2,top,barW*Math.max(0,ent.hp/ent.maxHp),4);if(ent.elite)drawText(ent.name||"Guardião",x,top-7,10,"#e4c9df","center");
 }else char35Fallback(ent,kind,enemy);
 if(!enemy&&ent===player){
  if(state.mounted){ctx.save();ctx.fillStyle="#3d2b25";ctx.beginPath();ctx.ellipse(x,y+6,16,9,0,0,6.283);ctx.fill();rect(ctx,"#825d41",x-13,y-3,22,12);rect(ctx,"#503b2d",x+7,y-13,8,12);rect(ctx,"#9e795b",x+11,y-15,3,10);rect(ctx,"#372e28",x-9,y+7,4,8);rect(ctx,"#372e28",x+6,y+7,4,8);ctx.restore()}
  if(finalCombat.swing>0){const angle=finalCombat.angle,progress=1-finalCombat.swing/.23;const type=finalCombat.kind;ctx.save();ctx.lineCap="round";ctx.strokeStyle=type==="staff"?"#d6b4fa":"#efdcab";ctx.lineWidth=type==="axe"?5:3;ctx.globalAlpha=.95-progress*.55;
   if(type==="spear"){ctx.beginPath();ctx.moveTo(x+Math.cos(angle)*14,y-19+Math.sin(angle)*14);ctx.lineTo(x+Math.cos(angle)*(35+progress*42),y-19+Math.sin(angle)*(35+progress*42));ctx.stroke()}
   else if(type==="bow"||type==="staff"){ctx.beginPath();ctx.arc(x+Math.cos(angle)*21,y-18+Math.sin(angle)*21,7+progress*17,0,6.283);ctx.stroke()}
   else{let rad=type==="dagger"?26:type==="axe"?43:36;ctx.beginPath();ctx.arc(x,y-16,rad,angle-1.25+progress*.7,angle+.28+progress*.7);ctx.stroke();ctx.strokeStyle="#b7a987";ctx.lineWidth=1;ctx.beginPath();ctx.arc(x,y-16,rad+5,angle-.9+progress*.7,angle+.5+progress*.7);ctx.stroke()}ctx.restore()
  }
 }
};
function interiorFloorArt(r){return tileArt(r.gate?"cave":r.name.includes("Forja")?"ruin":"village",2)}
function drawRoomCell(r,col,row){
 const t=r.tile,x=r.x+col*t-camera.x,y=r.y+row*t-camera.y;
 if(x<-t||y<-t||x>canvas.clientWidth+t||y>canvas.clientHeight+t)return;
 if(roomWall(r,col,row)){rect(ctx,"#242b2c",x,y,t+1,t+1);rect(ctx,"#676f67",x+2,y+2,t-4,t-4);rect(ctx,"#8a8d7e",x+2,y+2,t-4,3);rect(ctx,"#434d49",x+2,y+t-7,t-4,4);for(let i=0;i<3;i++){rect(ctx,"#4b5752",x+3,y+11+i*9,t-6,1);rect(ctx,"#7c8176",x+9+(i%2)*11,y+4+i*9,2,7)}}
 else{ctx.drawImage(interiorFloorArt(r),Math.round(x),Math.round(y),t+1,t+1);if(!r.gate&&!r.ritual&&col>4&&col<9&&row>2&&row<7){rect(ctx,"#794d4855",x,y,t+1,t+1);rect(ctx,"#ad92696b",x+2,y+2,2,t-4)}}
}
function fixture(x,y,type){const xx=x-camera.x,yy=y-camera.y;ctx.save();if(type==="chest"){rect(ctx,"#251d18",xx-17,yy-18,34,28);rect(ctx,"#7d5938",xx-16,yy-16,32,22);rect(ctx,"#b78d53",xx-16,yy-15,32,3);rect(ctx,"#be9561",xx-4,yy-14,8,17);rect(ctx,"#352a22",xx-2,yy-8,4,5)}
 else if(type==="rune"){poly(ctx,"#55536b",[[xx-13,yy],[xx-13,yy-20],[xx,yy-29],[xx+13,yy-20],[xx+13,yy]]);rect(ctx,"#d4b2ed",xx-2,yy-19,4,15);rect(ctx,"#a88cc4",xx-7,yy-13,14,3)}
 else if(type==="door"){rect(ctx,"#342b27",xx-18,yy-30,36,34);rect(ctx,"#795a3f",xx-15,yy-29,30,31);for(let i=0;i<4;i++)rect(ctx,"#5c432f",xx-12+i*6,yy-28,1,28);rect(ctx,"#d1a26a",xx+7,yy-13,4,3)}
 else if(type==="table"){rect(ctx,"#442e22",xx-19,yy-8,38,21);rect(ctx,"#99724c",xx-20,yy-17,40,16);rect(ctx,"#b28c62",xx-20,yy-17,40,3);rect(ctx,"#a9a17b",xx-3,yy-15,6,8)}
 else if(type==="lantern"){rect(ctx,"#42352b",xx-2,yy-25,4,26);rect(ctx,"#ad8252",xx-8,yy-24,16,15);rect(ctx,"#f6c66d",xx-5,yy-21,10,9);let g=ctx.createRadialGradient(xx,yy-16,2,xx,yy-16,70);g.addColorStop(0,"#f1b75f46");g.addColorStop(1,"#f1b75f00");ctx.fillStyle=g;ctx.fillRect(xx-70,yy-86,140,140)}
 ctx.restore()}
function renderInterior(){
 const r=instanceRoom();if(!r)return;ctx.fillStyle="#10191c";ctx.fillRect(0,0,canvas.clientWidth,canvas.clientHeight);
 ctx.imageSmoothingEnabled=false;for(let y=0;y<r.h;y++)for(let x=0;x<r.w;x++)drawRoomCell(r,x,y);
 if(r.ritual&&typeof eclipseFloor50==="function")eclipseFloor50(r);
 const fixtures=[];const add=(x,y,fn)=>{if(onScreen(x,y,120))fixtures.push({y,fn})};
 const exit=roomPos(r,r.door.x,r.door.y);add(exit.x,exit.y,()=>fixture(exit.x,exit.y,"door"));
 if(r.gate){for(const v of vaultRunes)add(v.x,v.y,()=>fixture(v.x,v.y,"rune"));add(vaultLore.x,vaultLore.y,()=>fixture(vaultLore.x,vaultLore.y,"rune"));add(vaultChest.x,vaultChest.y,()=>fixture(vaultChest.x,vaultChest.y,"chest"));for(let i=0;i<7;i++){let p=roomPos(r,i%2?23:2,2+i*3);add(p.x,p.y,()=>fixture(p.x,p.y,"lantern"))}}
 else if(r.ritual&&typeof eclipseFixtures50==="function")eclipseFixtures50(r,add);
 else{for(const [a,b,type]of [[3,4,"table"],[10,4,"table"],[2,2,"lantern"],[11,2,"lantern"],[4,7,"lantern"],[10,7,"lantern"]]){let p=roomPos(r,a,b);add(p.x,p.y,()=>fixture(p.x,p.y,type))}}
 for(const n of interiorNPCs.filter(n=>n.room===state.instance))add(n.x,n.y,()=>{drawCharacter({...n,dirX:0,dirY:1},n.kind);drawText(n.name.split(",")[0],n.x-camera.x,n.y-camera.y-83,10,"#e9d0a2","center")});
 if(typeof drawFallen51==="function")drawFallen51(add);
 for(const e of enemies)if(!e.dead&&canSeeEnemy(e))add(e.x,e.y,()=>drawCharacter(e,e.type,true));
 if(state.companion&&state.companion.hp>0){let c=state.companion;add(c.x,c.y,()=>drawCharacter(c,c.kind))}
 add(player.x,player.y,()=>drawCharacter(player,player.classId||"traveler"));
 fixtures.sort((a,b)=>a.y-b.y);for(const f of fixtures)f.fn();
 for(const p of projectiles){rect(ctx,"#d9b8f2",p.x-camera.x-3,p.y-camera.y-5,6,6)}
 drawParticles();ctx.save();const w=canvas.clientWidth,h=canvas.clientHeight,g=ctx.createRadialGradient(w/2,h/2,50,w/2,h/2,Math.max(w,h)*.75);g.addColorStop(0,"#10162700");g.addColorStop(1,"#0608109a");ctx.fillStyle=g;ctx.fillRect(0,0,w,h);ctx.restore();
 for(const h of combat.hazards){ctx.fillStyle="#cf647f40";ctx.strokeStyle="#e1a185";ctx.lineWidth=2;ctx.beginPath();ctx.arc(h.x-camera.x,h.y-camera.y,h.radius,0,6.283);ctx.fill();ctx.stroke()}
 for(const t of floatingText){ctx.globalAlpha=Math.max(0,1-t.t/.7);drawText(t.text,t.x-camera.x,t.y-camera.y,15,t.color,"center");ctx.globalAlpha=1}
}
const render35Fallback=renderWorld;
renderWorld=function(){
 if(state.instance)renderInterior();else render35Fallback();
 for(const f of finalCombat.fx){ctx.save();ctx.globalAlpha=Math.min(1,f.life/.32);ctx.strokeStyle=f.color;ctx.lineWidth=2;ctx.beginPath();ctx.arc(f.x-camera.x,f.y-camera.y,f.size*(1.25-f.life),0,6.283);ctx.stroke();ctx.restore()}
};
