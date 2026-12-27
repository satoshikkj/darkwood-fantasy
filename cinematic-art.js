// V18/V19 art direction: original detailed pixel sprites, regional landmarks, atmospheric particles.
"use strict";
Object.assign(terrainPal,{
 grave:["#373e39","#414b42","#293830","#4a5b4c","#73775c"],
 fort:["#484b43","#53554b","#333b37","#68675a","#827b66"],
 ash:["#38323f","#453d49","#2e2b35","#5b4a58","#8a6d77"]
});
const cloakColors={moss:["#263d34","#52795e","#789672"],wine:["#4a2d38","#9c5462","#c2827a"],night:["#242e46","#536a9b","#7797b5"],ash:["#34363d","#707079","#adb0a5"]};
function px(g,color,x,y,w=1,h=1){rect(g,color,x,y,w,h)}
const makeTile17=tileArt;
tileArt=function(biome,v){return artSprite("v25:tile:"+biome+":"+v,32,32,(g)=>{
 const pal=terrainPal[biome]||terrainPal.forest;px(g,pal[0],0,0,32,32);
 for(let i=0;i<65;i++){let x=Math.floor(hash(i,v,81)*32),y=Math.floor(hash(i,v,89)*32);let thick=1+(i%3===0?1:0);px(g,pal[1+i%4],x,y,1+i%4,thick)}
 // Grass texture and tiny fallen leaves add life at close scale.
 for(let i=0;i<14;i++){let x=Math.floor(hash(i,v,93)*29),y=Math.floor(hash(i,v,106)*29);let hue=i%4===0?pal[4]:pal[3];px(g,pal[2],x,y+3,4);px(g,hue,x+1,y,1,3);px(g,hue,x+2,y+1,1,2);if(i%5===0)px(g,biome==="ash"?"#b5838c":"#9a8b5b",x+1,y-1,1,1)}
 if(biome==="ruin"||biome==="fort"||biome==="cave"||biome==="grave"){for(let i=0;i<4;i++){let x=(v*7+i*9)%29,y=(v*4+i*7)%27;poly(g,pal[2],[[x,y+3],[x+2,y],[x+8,y+1],[x+10,y+4],[x+6,y+6],[x+1,y+5]]);px(g,pal[4],x+2,y+1,5);px(g,pal[3],x+1,y+2,6,2)}}
 })};
const tree17=treeSprite;
treeSprite=function(variant,biome){return artSprite("v25:tree:"+variant+":"+biome,64,82,g=>{
 const sw=biome==="swamp",ash=biome==="ash"||biome==="grave",pal=ash?["#1d2429","#303b3a","#46564f","#697260"]:sw?["#142d29","#24483b","#3f6651","#73906a"]:["#14291f","#224330","#385b3a","#5d794a"];
 disk(g,"#111c1680",34,77,30,5);poly(g,"#241f1a",[[19,78],[26,64],[28,32],[38,30],[37,61],[43,71],[56,77],[41,79],[32,69],[26,78]]);poly(g,"#654b35",[[29,72],[30,35],[35,32],[34,59],[38,67],[35,73],[31,66]]);
 for(let i=0;i<12;i++){let y=34+i*3;px(g,i%2?"#8c6644":"#403324",30+(i%3),y,1,3)}
 if(variant===3||ash){const levels=[[32,6,11],[32,19,18],[30,31,24],[31,44,29],[32,55,30]];
  for(const [x,y,w]of levels){poly(g,pal[0],[[x-w,y+23],[x-w*.6,y+9],[x-2,y],[x+5,y+4],[x+w,y+23],[x+7,y+20],[x-7,y+24]]);poly(g,pal[1],[[x-w+4,y+18],[x,y],[x+w-4,y+18],[x,y+15]]);poly(g,pal[2],[[x-w*.55,y+10],[x-1,y+1],[x+6,y+13],[x-4,y+10]])}
 }else{
  const lobes=[[31,16,17,15],[17,29,15,17],[44,30,16,18],[30,42,23,17],[47,45,12,13],[22,20,13,13]];
  for(const [x,y,rx,ry]of lobes){poly(g,pal[0],[[x-rx,y+4],[x-rx+4,y-ry*.45],[x-5,y-ry],[x+5,y-ry+1],[x+rx-2,y-5],[x+rx,y+5],[x+rx-5,y+ry],[x,y+ry+4],[x-rx+4,y+ry-1]]);
   disk(g,pal[1],x-1,y-1,rx-2,ry-3);disk(g,pal[2],x-4,y-5,Math.max(2,rx-7),Math.max(2,ry-8))}
  for(let i=0;i<138;i++){let x=Math.floor(hash(i,variant,38)*58)+3,y=Math.floor(hash(i,variant,44)*55)+4;if(((x-32)/29)**2+((y-32)/30)**2<.87)px(g,i%5===0?pal[3]:i%2?pal[1]:pal[2],x,y,1+(i%3),1)}
 }
 px(g,"#7a8060",25,71,4,2);px(g,"#647a4d",39,74,6,2);
 })};
const citizenPal={
 warrior:["#422c31","#98514a","#c68668","#bfc0ad"],mage:["#382e54","#745f9b","#b09aca","#d7c9df"],rogue:["#253f34","#5e8260","#a4b388","#b1bda2"],
 lia:["#263c3e","#4e867c","#8dbcb1","#c5bba1"],merchant:["#493626","#9a7a4c","#bfa16b","#d7b68e"],elder:["#4e3341","#8d5b6c","#bda8a1","#bebbb0"],traveler:["#263b38","#50735b","#8ba782","#c7c5a8"],
 goblin:["#35432c","#738752","#9eb06d","#b7bf80"],forestCreature:["#273934","#577665","#92ab87","#a7ad93"],wraith:["#3b2c49","#805d99","#b78bd1","#c9b4df"],shade:["#322f44","#665878","#a98ab9","#ae9dc1"],knight:["#2d343c","#6b7582","#a2a9b1","#c2c3b8"],
 boss:["#33233c","#77558e","#aa8ec5","#d3bae4"],sentinel:["#363f3c","#687b6b","#a7b4a0","#cac8b2"],vigil:["#30324c","#7972a6","#b3a0d2","#d2c1e4"],herald:["#3e2933","#9a4b57","#c48089","#d8ad9e"],veilKing:["#342439","#8b577d","#d09eb4","#f0d1b7"]
};
const character17=characterSprite;
characterSprite=function(kind,dir,frame,weapon=false){
 if(kind==="wolf")return character17(kind,dir,frame,weapon);
 const palette=citizenPal[kind]||citizenPal.traveler;
 const hero=kind==="traveler"||["warrior","mage","rogue"].includes(kind),cloak=hero&&(typeof state!=="undefined"&&state?.cloak)||"moss";
 return artSprite("v25:char:"+kind+":"+dir+":"+frame+":"+weapon+":"+cloak,36,44,(g)=>{
  let [dark,mid,light,metal]=palette;const extra=hero?cloakColors[cloak]:[dark,mid,light];const skin=["goblin","forestCreature","shade","wraith","boss","sentinel","vigil","herald","veilKing"].includes(kind)?light:kind==="merchant"?"#b17b53":"#d1ad8b";
  const outline="#202422",shadow="#2b2927",step=frame===1?2:frame===3?-2:0;disk(g,"#10171499",18,40,13,3);
  // Boots and split legs, pelvis, angular shoulders, folds, belt and layered armor.
  px(g,outline,11,30+step,6,10);px(g,outline,20,30-step,6,10);px(g,"#635141",12,33+step,4,5);px(g,"#635141",21,33-step,4,5);px(g,"#93917d",12,33+step,2,3);px(g,"#93917d",21,33-step,2,3);
  px(g,"#292723",10,39+step,8,3);px(g,"#292723",20,39-step,8,3);
  poly(g,outline,[[10,12],[26,12],[30,19],[29,32],[24,35],[18,32],[7,36],[6,20]]);
  poly(g,extra[0],[[10,14],[25,14],[28,21],[26,34],[20,31],[14,35],[7,32],[8,20]]);
  poly(g,extra[1],[[11,16],[22,15],[25,21],[23,29],[14,31],[9,27]]);
  px(g,extra[2],11,17,2,11);px(g,extra[2],13,18,2,2);px(g,extra[0],17,20,2,13);px(g,extra[0],21,22,2,8);px(g,dark,10,28,15,3);
  px(g,"#c39a60",16,28,4,3);px(g,"#3d3228",17,29,2);px(g,shadow,8,22,2,8);px(g,shadow,25,23,2,8);
  // Articulated shoulders and hands.
  let swing=frame===1?1:frame===3?-1:0;poly(g,outline,[[7,15],[12,16],[11,25+swing],[8,30+swing],[4,28+swing],[4,20]]);
  px(g,mid,5,19,4,7+swing);px(g,light,6,19,2,4);px(g,skin,5,26+swing,4,3);
  poly(g,outline,[[25,15],[30,18],[32,26-swing],[29,30-swing],[25,28-swing],[24,21]]);
  px(g,mid,27,20,3,6-swing);px(g,light,27,20,2,3);px(g,skin,27,27-swing,4,3);
  // Head silhouette and fully directional facing.
  poly(g,outline,[[11,13],[9,6],[13,2],[22,1],[27,5],[27,12],[24,15],[12,15]]);
  if(dir===3){poly(g,extra[0],[[10,7],[13,3],[22,2],[26,6],[25,14],[11,14]]);px(g,extra[1],13,4,9,3);px(g,extra[2],15,4,4)}
  else{poly(g,skin,[[12,6],[24,6],[25,10],[23,14],[14,14],[11,11]]);px(g,"#947255",13,12,3,2);px(g,"#a98568",21,12,2);px(g,"#dfc3a2",14,7,7,2);
   if(dir===0){px(g,outline,14,9,2);px(g,outline,21,9,2);px(g,"#eac4a0",18,10,1,2);px(g,"#775a4a",17,13,4);}
   else if(dir===1){px(g,outline,22,9,2);px(g,"#e7c9a8",25,10,1,2);px(g,shadow,11,7,4,6);}
   else{px(g,outline,12,9,2);px(g,"#e7c9a8",10,10,1,2);px(g,shadow,23,7,3,6)}
   if(kind==="warrior"||kind==="knight"||["boss","sentinel","vigil","herald","veilKing"].includes(kind)){poly(g,"#52585a",[[10,6],[13,2],[23,2],[27,6],[26,9],[23,8],[23,6],[13,6],[13,9],[10,9]]);px(g,metal,14,3,8,2);px(g,metal,17,7,2,5);if(kind==="veilKing"||kind==="boss"||kind==="herald"){poly(g,metal,[[10,7],[7,0],[14,4]]);poly(g,metal,[[24,4],[30,0],[27,8]]);px(g,"#c78fb1",17,3,2,2)}}
   else{poly(g,extra[0],[[10,10],[10,5],[14,2],[22,2],[26,6],[26,10],[23,6],[14,6]]);px(g,extra[1],12,5,2,4);px(g,extra[1],22,4,2,4);px(g,extra[2],15,3,6)}
  }
  if(kind==="warrior"||kind==="knight"||weapon||kind==="sentinel"||kind==="herald"){poly(g,"#434645",[[29,9],[31,6],[33,9],[32,28],[29,28]]);px(g,metal,30,10,2,17);px(g,"#ece7cd",30,10,1,14);px(g,"#a98b55",27,27,8,2);px(g,"#684b36",30,29,2,5)}
  else if(kind==="mage"||kind==="elder"||kind==="vigil"||kind==="veilKing"){px(g,"#634734",31,7,2,28);px(g,"#ae8357",31,10,1,21);poly(g,"#936cb2",[[29,7],[32,2],[35,7],[32,11]]);px(g,"#dfc1ef",31,5,2,3)}
 })};
function drawHeroPreview(canvas,cloak){if(!canvas)return;const g=canvas.getContext("2d");g.imageSmoothingEnabled=false;g.fillStyle="#162218";g.fillRect(0,0,canvas.width,canvas.height);const prior=state.cloak;state.cloak=cloak;const sp=characterSprite("traveler",0,0,false);state.cloak=prior;const dim=Math.min(canvas.width/36,canvas.height/44)*.9;g.drawImage(sp,Math.round((canvas.width-sp.width*dim)/2),Math.round((canvas.height-sp.height*dim)/2),sp.width*dim,sp.height*dim)}
const drawChar17=drawCharacter;
drawCharacter=function(ent,kind,enemy=false){
 // Keep all directional animation and attack telegraph rendering, add status effects.
 drawChar17(ent,kind,enemy);
 let x=ent.x-camera.x,y=ent.y-camera.y;
 if(!enemy&&ent===player&&typeof combat!=="undefined"&&combat.guard>0){ctx.save();ctx.strokeStyle="#e8d5a9";ctx.fillStyle="#bfcddd22";ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y-8,23,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.restore()}
 if(enemy&&ent.effectTime>0){rect(ctx,ent.effect==="burn"?"#ed8653":ent.effect==="bleed"?"#b55565":"#d2c58d",x-2,y-48,4,4)}
};
function propsSprite(kind,variant=0){return artSprite("v25:prop:"+kind+":"+variant,48,56,g=>{
 disk(g,"#101b1888",24,50,21,5);const stone="#626e66",edge="#939788",low="#383f3d";
 if(kind==="grave"){poly(g,low,[[6,46],[9,23],[20,20],[22,48]]);poly(g,stone,[[8,44],[11,24],[17,22],[20,44]]);px(g,edge,12,25,2,14);px(g,"#b3ab85",13,27,2,8);px(g,"#b3ab85",10,30,8,2);
  poly(g,low,[[28,46],[27,28],[32,21],[39,21],[43,28],[42,46]]);poly(g,stone,[[29,44],[30,28],[34,23],[39,24],[41,28],[40,44]]);px(g,edge,33,27,5,2);px(g,"#455b47",5,44,13,3);px(g,"#455b47",30,44,14,3);
 }else if(kind==="banner"){px(g,"#3f3228",22,5,4,46);px(g,"#b09362",22,3,4,3);px(g,"#887c60",8,9,32,3);poly(g,variant?"#344e53":"#5c3542",[[9,12],[37,12],[36,33],[23,43],[10,33]]);px(g,"#bb9f69",12,13,22,2);poly(g,"#d0b783",[[23,17],[29,25],[23,31],[17,25]]);px(g,variant?"#8bacb1":"#ab6c76",13,16,3,15);
 }else if(kind==="rune"){poly(g,low,[[8,45],[11,18],[24,5],[36,18],[40,45]]);poly(g,stone,[[12,42],[14,19],[24,9],[33,19],[36,42]]);px(g,edge,15,19,2,19);px(g,"#9f80bb",20,21,3,15);px(g,"#d8b6f0",20,19,8,3);px(g,"#d8b6f0",24,34,7,2);px(g,"#a5a98a",12,44,24,4);
 }else if(kind==="bell"){px(g,low,4,8,5,42);px(g,stone,5,10,2,36);px(g,low,39,8,5,42);px(g,stone,40,10,2,36);px(g,stone,3,8,43,5);poly(g,"#ad8550",[[15,16],[31,16],[34,33],[39,37],[9,37],[14,32]]);px(g,"#d1aa64",17,18,3,14);px(g,"#493b31",9,36,30,4);px(g,"#9e8056",23,40,3,6);
 }else if(kind==="throne"){poly(g,low,[[5,46],[7,12],[18,3],[30,3],[41,12],[44,46]]);poly(g,stone,[[9,42],[11,14],[22,6],[28,7],[37,14],[39,42]]);poly(g,"#482f4d",[[15,42],[15,18],[24,13],[32,18],[32,42]]);px(g,"#c39bc9",22,13,4,14);px(g,"#e8c7de",23,15,2,5);px(g,edge,9,44,30,4);
 }else if(kind==="gate"){poly(g,low,[[2,48],[2,21],[11,5],[36,5],[46,20],[46,48],[36,48],[36,26],[30,16],[17,16],[12,26],[12,48]]);px(g,stone,4,22,5,24);px(g,stone,39,22,5,24);px(g,edge,11,7,25,4);for(let x=15;x<=33;x+=4)px(g,"#614e64",x,20,2,27);px(g,"#b797d2",23,26,2,14);
 }else{const sp=landmarkSprite("ruin");g.drawImage(sp,0,0,48,54)}
 })};
function drawChronicleProps(add){
 if(state.dungeon==="crypt"){
  add(5020,535,()=>drawPixel(propsSprite("gate"),5020-camera.x,535-camera.y,1.6));
  for(let i=0;i<8;i++){let a=i*Math.PI/4,x=5020+Math.cos(a)*138,y=410+Math.sin(a)*138;add(x,y,()=>drawPixel(propsSprite("rune",i),x-camera.x,y-camera.y,1.2))}return;
 }
 for(const p of extraProps){if(p.id==="cryptExit")continue;add(p.x,p.y,()=>{if(typeof drawLandmark52!=="function"||!drawLandmark52(p))drawPixel(propsSprite(p.kind,p.id==="pilgrimBanner"?1:0),p.x-camera.x,p.y-camera.y,1.8);if(p.kind==="rune"&&state.runes.includes(p.id)){ctx.save();ctx.shadowColor="#d1b1ef";ctx.shadowBlur=14;rect(ctx,"#e4c8ff",p.x-camera.x-2,p.y-camera.y-42,4,5);ctx.restore()}})}
 for(let i=0;i<12;i++){let x=4180+(i%4-1.5)*55,y=500+Math.floor(i/4)*65;add(x,y,()=>drawPixel(propsSprite("grave",i%2),x-camera.x,y-camera.y,1.2))}
 for(const [x,y]of [[4680,1150],[4780,1100],[4890,1150],[4760,1000]])add(x,y,()=>drawPixel(houseSprite(1),x-camera.x,y-camera.y,2));
 for(let i=0;i<6;i++){let a=i*Math.PI/3,x=4530+Math.cos(a)*150,y=2240+Math.sin(a)*150;add(x,y,()=>drawPixel(propsSprite("rune",i%2),x-camera.x,y-camera.y,1.25))}
}
const ground17=drawGround;
drawGround=function(){
 if(state.dungeon==="crypt"){
  const w=canvas.clientWidth,h=canvas.clientHeight,t=64;ctx.fillStyle="#141924";ctx.fillRect(0,0,w,h);for(let y=Math.floor(camera.y/t)*t;y<camera.y+h;y+=t)for(let x=Math.floor(camera.x/t)*t;x<camera.x+w;x+=t){if(Math.hypot(x+32-5020,y+32-410)<200)ctx.drawImage(tileArt("cave",Math.floor(hash(x,y,122)*12)),x-camera.x,y-camera.y,t,t)}
  ctx.strokeStyle="#a483b4";ctx.lineWidth=3;ctx.beginPath();ctx.arc(5020-camera.x,410-camera.y,148,0,Math.PI*2);ctx.stroke();return;
 }
 ground17();
 // Subtle shoreline and path debris are deterministic, not random every frame.
 const w=canvas.clientWidth,h=canvas.clientHeight,step=44;
 for(let y=Math.floor(camera.y/step)*step;y<camera.y+h;y+=step)for(let x=Math.floor(camera.x/step)*step;x<camera.x+w;x+=step){const h0=hash(x,y,state.seed);if(h0>.82&&!riverAt(x,y)&&!pathAt(x,y)){let xx=x-camera.x,yy=y-camera.y;px(ctx,"#87946a",xx,yy,2,2);px(ctx,"#596d49",xx-2,yy+2,3,1);if(h0>.96)px(ctx,"#aaa17a",xx+2,yy-2,2,1)}}
};
const renderArt17=renderWorld;
renderWorld=function(){
 renderArt17();
 if(typeof combat==="undefined")return;
 ctx.save();
 for(const h of combat.hazards){const x=h.x-camera.x,y=h.y-camera.y;ctx.strokeStyle="#de8f96";ctx.fillStyle="#c75a733c";ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,h.radius,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.strokeStyle="#f5c2aa";ctx.beginPath();ctx.arc(x,y,h.radius*Math.max(.04,h.remaining),0,Math.PI*2);ctx.stroke();}
 if(typeof atmosphereParticles52!=="function"&&(!settings||settings.quality!=="low")){
  const time=performance.now()*.001,w=canvas.clientWidth,h=canvas.clientHeight,night=getDaylightIntensity()<.55;
  for(let i=0;i<(night?27:15);i++){let x=(hash(i,22)*w+Math.sin(time*.25+i)*20+w)%w,y=(hash(i,39)*h+Math.cos(time*.3+i*.7)*22+h)%h;ctx.globalAlpha=.24+.19*Math.sin(time*1.4+i);rect(ctx,night?"#f3d67d":"#a3bb80",x,y,2,2)}
  ctx.globalAlpha=1;
  let shade=ctx.createRadialGradient(w/2,h/2,Math.min(w,h)*.28,w/2,h/2,Math.max(w,h)*.69);shade.addColorStop(0,"#07101000");shade.addColorStop(1,"#080d1680");ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
 }
 ctx.restore();
};

// Original forest sprite atlas. Runtime extraction treats the pale neutral matte as
// transparent, crops each cell to its art bounds, and caches a low-res pixel sprite.
// The hand-authored trees remain a fully functional fallback when offline/loading.
const atlasTrees=[];
function prepareForestAtlas(source){
 const cellW=Math.floor(source.width/2),cellH=Math.floor(source.height/2);
 for(let i=0;i<4;i++){
  const a=document.createElement("canvas");a.width=cellW;a.height=cellH;
  const g=a.getContext("2d");g.drawImage(source,(i%2)*cellW,Math.floor(i/2)*cellH,cellW,cellH,0,0,cellW,cellH);
  const img=g.getImageData(0,0,cellW,cellH),d=img.data;let x0=cellW,y0=cellH,x1=0,y1=0;
  for(let y=0;y<cellH;y++)for(let x=0;x<cellW;x++){const p=(y*cellW+x)*4,r=d[p],gg=d[p+1],b=d[p+2],mx=Math.max(r,gg,b),mn=Math.min(r,gg,b);
   if(mn>195&&mx-mn<27){d[p+3]=0;continue}
   if(d[p+3]<100){d[p+3]=0;continue}
   // Leave pale foliage highlights intact; source alpha is already anti-aliased.
   d[p+3]=Math.min(255,Math.max(0,(d[p+3]-115)*2.25));if(d[p+3]>80){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  }
  g.putImageData(img,0,0);if(x1<=x0||y1<=y0)continue;
  const c=document.createElement("canvas");c.width=76;c.height=82;const cg=c.getContext("2d");cg.imageSmoothingEnabled=false;
  const w=x1-x0+1,h=y1-y0+1,k=Math.min(74/w,75/h);
  cg.fillStyle="#121a1670";cg.beginPath();cg.ellipse(38,78,26,4,0,0,Math.PI*2);cg.fill();
  cg.drawImage(a,x0,y0,w,h,Math.round((76-w*k)/2),Math.round(78-h*k),Math.round(w*k),Math.round(h*k));atlasTrees[i]=c;
 }
}
if(typeof Image!=="undefined"){
 const atlasImage=new Image();atlasImage.onload=()=>{try{prepareForestAtlas(atlasImage)}catch(err){console.warn("Forest atlas fallback",err)}};atlasImage.src="assets/forest-atlas.webp";
}
const detailedTree=treeSprite;
treeSprite=function(variant,biome){
 const id=biome==="swamp"?2:biome==="grave"||biome==="ash"?3:variant===3?1:0;
 return atlasTrees[id]||detailedTree(variant,biome);
};
