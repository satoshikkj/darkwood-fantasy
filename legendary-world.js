// DARKWOOD FANTASY · LEGENDARY EDITION · V52
// A visual-only world overhaul. Original coordinates, hitboxes, quest and save schemas are unchanged.
"use strict";
const worldArt52={terrain:[],landmarks:[],furniture:[]};
const biomeNames52=["forest","swamp","ruin","village","cave","grave","fort","ash"];
const biomeLook52={
 forest:{base:"#354c33",shade:"#172b21",air:"#94ae73",dust:"#c5c68b",fog:.07,light:"#cfdea2"},
 swamp:{base:"#38514c",shade:"#142e2d",air:"#a3c7b4",dust:"#a4d2ae",fog:.17,light:"#a7daab"},
 ruin:{base:"#686458",shade:"#292c2a",air:"#bdb298",dust:"#d5c7a1",fog:.08,light:"#d8c59a"},
 village:{base:"#736044",shade:"#332b20",air:"#b9ab7b",dust:"#d6b47d",fog:.03,light:"#ffe0a4"},
 cave:{base:"#393f54",shade:"#1a2031",air:"#8d94bb",dust:"#b2b7e2",fog:.06,light:"#b4a9fa"},
 grave:{base:"#4e574e",shade:"#242e32",air:"#b5c0b5",dust:"#b0d0ba",fog:.15,light:"#a0cbb3"},
 fort:{base:"#596069",shade:"#29343e",air:"#b6bdc7",dust:"#e0ceae",fog:.055,light:"#e8c197"},
 ash:{base:"#493d4c",shade:"#2c2236",air:"#b7a0bf",dust:"#e7a477",fog:.13,light:"#c3a2db"}
};
const worldTiles52=new Map(),worldProps52=new Map(),treeSource52=new WeakMap();let treeSourceId52=0;
function lru52(cache,key,factory,max=420){
 if(cache.has(key)){const c=cache.get(key);cache.delete(key);cache.set(key,c);return c}
 const c=factory();cache.set(key,c);if(cache.size>max)cache.delete(cache.keys().next().value);return c
}
function canvas52(w,h){const c=document.createElement("canvas");c.width=w;c.height=h;return c}
function decodeWorld52(name,source){
 const cols=name==="landmarks"?3:4,rows=2,cw=Math.floor(source.width/cols),ch=Math.floor(source.height/rows),count=cols*rows,found=[];
 for(let i=0;i<count;i++){
  const cell=canvas52(cw,ch),g=cell.getContext("2d");g.drawImage(source,i%cols*cw,Math.floor(i/cols)*ch,cw,ch,0,0,cw,ch);
  if(name==="terrain"){
   const c=canvas52(64,64),p=c.getContext("2d");p.imageSmoothingEnabled=true;
   // Small interior crop avoids artifacts at texture-sheet seams.
   p.drawImage(cell,2,2,cw-4,ch-4,0,0,64,64);found[i]=c;continue;
  }
  const im=g.getImageData(0,0,cw,ch),d=im.data;let left=cw,right=0,top=ch,bottom=0,transparent=0;
  for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){const k=(y*cw+x)*4,a=d[k+3];if(a<48){d[k+3]=0;transparent++;continue}d[k+3]=Math.min(255,(a-38)*255/217);if(d[k+3]>100){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y)}}
  if(right<=left||bottom<=top||transparent<cw*ch*.08)continue;g.putImageData(im,0,0);
  const dim=name==="landmarks"?[77,82]:i===7?[48,43]:[58,66],c=canvas52(...dim),p=c.getContext("2d");p.imageSmoothingEnabled=false;
  const w=right-left+1,h=bottom-top+1,s=Math.min((dim[0]-3)/w,(dim[1]-3)/h),dw=Math.round(w*s),dh=Math.round(h*s);
  p.drawImage(cell,left,top,w,h,Math.round((dim[0]-dw)/2),dim[1]-dh-1,dw,dh);found[i]=c
 }
 worldArt52[name]=found;worldTiles52.clear();worldProps52.clear();
}
function loadWorld52(name){if(typeof Image==="undefined")return;const i=new Image();i.onload=()=>{try{decodeWorld52(name,i)}catch(e){console.warn("Darkwood V52: cenário alternativo",name,e)}};i.src="assets/legendary-"+name+".webp"}
for(const n of ["terrain","landmarks","furniture"])loadWorld52(n);
function climateBiome52(){return state.instance?(state.instance==="inn"?"village":state.instance==="forge"?"fort":state.instance==="shrine"?"ruin":"cave"):state.dungeon||state.insideCave?"cave":biomeAt(player.x,player.y)}
const artTile51=tileArt;
tileArt=function(biome,v=0){
 const i=biomeNames52.indexOf(biome),source=worldArt52.terrain[i];if(!source)return artTile51(biomeNames52.includes(biome)?biome:"forest",v);
 const variant=((v%8)+8)%8;
 return lru52(worldTiles52,"tile:"+biome+":"+variant,()=>{const c=canvas52(64,64),g=c.getContext("2d");g.imageSmoothingEnabled=false;g.save();g.translate(32,32);g.rotate((variant%4)*Math.PI/2);if(variant>=4)g.scale(-1,1);g.drawImage(source,-32,-32,64,64);g.restore();return c})
};
function edgeTile52(base,neighbor,dir,v){
 return lru52(worldTiles52,"edge:"+base+":"+neighbor+":"+dir+":"+v,()=>{
  const c=canvas52(64,64),g=c.getContext("2d");g.drawImage(tileArt(neighbor,v),0,0,64,64);
  g.globalCompositeOperation="destination-in";const a=[[0,0,0,30],[64,0,34,0],[0,64,0,34],[0,0,30,0]][dir],gr=g.createLinearGradient(...a);gr.addColorStop(0,"rgba(0,0,0,.52)");gr.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=gr;g.fillRect(0,0,64,64);g.globalCompositeOperation="source-over";return c
 })
}
function drawTerrain52(x,y,zone){
 const xx=Math.round(x-camera.x),yy=Math.round(y-camera.y),v=Math.floor(hash(x/64,y/64,22)*8),b=zone||biomeAt(x+32,y+32);
 ctx.drawImage(tileArt(b,v),xx,yy,64,64);
 if(zone||settings.quality==="low")return;
 // A cached fade at boundaries avoids harsh rectangular biome transitions.
 const neighbors=[[0,-64],[64,0],[0,64],[-64,0]];
 for(let i=0;i<4;i++){const [dx,dy]=neighbors[i],n=biomeAt(x+32+dx,y+32+dy);if(n!==b)ctx.drawImage(edgeTile52(b,n,i,v),xx,yy,64,64)}
}
function road52(){
 ctx.save();ctx.lineCap="round";ctx.lineJoin="round";ctx.beginPath();
 for(const r of routes){if(Math.max(r[0],r[2])<camera.x-80||Math.min(r[0],r[2])>camera.x+canvas.clientWidth+80||Math.max(r[1],r[3])<camera.y-80||Math.min(r[1],r[3])>camera.y+canvas.clientHeight+80)continue;ctx.moveTo(r[0]-camera.x,r[1]-camera.y);ctx.lineTo(r[2]-camera.x,r[3]-camera.y)}
 ctx.lineWidth=61;ctx.strokeStyle="#20271d77";ctx.stroke();
 ctx.lineWidth=52;ctx.strokeStyle="#544b36";ctx.stroke();
 ctx.lineWidth=43;const p=tileArt("village",2);const pattern=ctx.createPattern(p.native||p,"repeat");if(pattern?.setTransform&&typeof DOMMatrix!=="undefined")pattern.setTransform(new DOMMatrix().translate(-camera.x%64,-camera.y%64));ctx.strokeStyle=pattern||"#756549";ctx.stroke();
 ctx.lineWidth=1;ctx.strokeStyle="#b8a7805c";ctx.setLineDash([11,19]);ctx.stroke();ctx.restore()
}
function riverPath52(y0,y1){
 ctx.beginPath();for(let y=y0;y<=y1;y+=6){const x=riverX(y)-camera.x,yy=y-camera.y;y===y0?ctx.moveTo(x,yy):ctx.lineTo(x,yy)}
}
function riverClip52(y0,y1){
 ctx.beginPath();ctx.moveTo(riverX(y0)-43-camera.x,y0-camera.y);
 for(let y=y0+6;y<=y1;y+=6)ctx.lineTo(riverX(y)-43-camera.x,y-camera.y);
 ctx.lineTo(riverX(y1)+43-camera.x,y1-camera.y);
 for(let y=y1-6;y>=y0;y-=6)ctx.lineTo(riverX(y)+43-camera.x,y-camera.y);
 ctx.closePath();ctx.clip()
}
function drawRiver52(){
 const w=canvas.clientWidth,h=canvas.clientHeight,y0=Math.max(0,Math.floor((camera.y-18)/6)*6),y1=Math.ceil(Math.min(FINAL_SURFACE.height,camera.y+h+24)/6)*6;
 if(y1<=y0||camera.x>1408||camera.x+w<970)return;
 const time=settings.motionReduced?0:performance.now()*.001;
 ctx.save();ctx.lineCap="round";ctx.lineJoin="round";riverPath52(y0,y1);ctx.strokeStyle="#25382f";ctx.lineWidth=113;ctx.stroke();ctx.strokeStyle="#566451";ctx.lineWidth=103;ctx.stroke();ctx.strokeStyle="#263c3d";ctx.lineWidth=91;ctx.stroke();ctx.strokeStyle="#335b60";ctx.lineWidth=85;ctx.stroke();ctx.strokeStyle="#446e72";ctx.lineWidth=55;ctx.stroke();ctx.strokeStyle="#527b7c";ctx.lineWidth=22;ctx.stroke();
 ctx.save();riverClip52(y0,y1);
 if(settings.quality!=="low"){
  let count=0;for(const t of trees){if(count>=10)break;const side=t.x-riverX(t.y);if(Math.abs(side)>125||Math.abs(side)<48||!onScreen(t.x,t.y,120)||bridgeAt(t.y))continue;const sp=treeSprite(t.variant||0,biomeAt(t.x,t.y));if(!sp)continue;count++;const edge=riverX(t.y)+Math.sign(side)*38-camera.x,yy=t.y-camera.y;
   ctx.save();ctx.globalAlpha=.13;ctx.translate(edge,yy);ctx.scale(-Math.sign(side),.48);ctx.rotate(Math.PI/2);ctx.drawImage(sp,-sp.width*.45,0,sp.width*.9,Math.min(76,sp.height));ctx.restore()
  }
 }
 // Flow is world-anchored, so ripples do not slide with the camera.
 for(let row=Math.floor(y0/19)*19;row<y1;row+=19)for(let k=0;k<3;k++){
  const z=hash(row,k,21),y=row+Math.sin(time*.87+z*7)*5,center=riverX(y)-camera.x,x=center-30+z*54,yy=y-camera.y,len=8+hash(row,k,8)*15;
  ctx.strokeStyle=k===0?"#a1bebb72":"#7ca3a17b";ctx.lineWidth=k===0?1.6:1;ctx.beginPath();ctx.moveTo(x,yy);ctx.quadraticCurveTo(x+len*.55,yy-2+Math.sin(time+z*5),x+len,yy);ctx.stroke()
 }
 ctx.restore();ctx.restore();
 for(const by of [1060,1810]){
  if(!onScreen(riverX(by),by,160))continue;const yy=by-camera.y;ctx.save();
  // Match the existing traversable river band (±85 world units).
  for(let k=-81;k<=81;k+=9){const x=riverX(by+k)-camera.x,row=yy+k;rect(ctx,"#342a23",x-77,row-2,154,11);rect(ctx,k%2?"#826341":"#90704c",x-73,row,146,8);rect(ctx,"#b39562",x-71,row,142,1);rect(ctx,"#5e4935",x-39,row+3,2,3);rect(ctx,"#5e4935",x+38,row+4,2,3)}
  for(const sign of [-1,1]){const x=riverX(by+sign*82)-camera.x,ry=yy+sign*82;rect(ctx,"#48382b",x-77,ry,154,4);rect(ctx,"#b39a6b",x-77,ry,154,1);for(const dx of [-70,-32,32,70]){rect(ctx,"#483628",x+dx-2,ry-14,5,15);rect(ctx,"#9d8157",x+dx-2,ry-14,5,3)}}
  ctx.restore()
 }
}
function castTreeShadow52(){
 if(settings.quality==="low")return;const sun=clamp((worldTime-6)/12,0,1),night=getDaylightIntensity()<.55,dx=night?9:(sun-.5)*46,dy=night?6:11+Math.abs(sun-.5)*15;
 ctx.save();ctx.fillStyle=night?"#06141628":"#101a1648";for(const t of trees){if(!onScreen(t.x,t.y,100))continue;const s=t.radius/25,x=t.x-camera.x,y=t.y-camera.y;ctx.beginPath();ctx.ellipse(x+dx*s,y+dy*s,24*s,9*s,dx*.011,0,Math.PI*2);ctx.fill()}ctx.restore()
}
function groundDecor52(){
 const w=canvas.clientWidth,h=canvas.clientHeight;
 for(let y=Math.floor(camera.y/32)*32;y<camera.y+h+32;y+=32)for(let x=Math.floor(camera.x/32)*32;x<camera.x+w+32;x+=32){
  const r=hash(x,y,state.seed^52);if(r<.79||pathAt(x,y)||riverAt(x,y))continue;const b=biomeAt(x,y),p=biomeLook52[b]||biomeLook52.forest,xx=x-camera.x+(r-.5)*19,yy=y-camera.y+hash(y,x)*17;
  ctx.save();ctx.globalAlpha=.52;rect(ctx,p.dust,xx,yy,2,1);rect(ctx,p.shade,xx-2,yy+2,4,1);if(b==="forest"||b==="swamp"){rect(ctx,p.air,xx-1,yy-4,1,4);rect(ctx,p.air,xx+2,yy-2,1,2)}ctx.restore()
 }
}
function cryptGround52(){
 const w=canvas.clientWidth,h=canvas.clientHeight,cx=5020-camera.x,cy=410-camera.y;ctx.fillStyle="#111621";ctx.fillRect(0,0,w,h);ctx.save();ctx.beginPath();ctx.arc(cx,cy,191,0,Math.PI*2);ctx.clip();
 for(let y=Math.floor(camera.y/64)*64;y<camera.y+h+64;y+=64)for(let x=Math.floor(camera.x/64)*64;x<camera.x+w+64;x+=64)drawTerrain52(x,y,"cave");ctx.restore();
 ctx.save();ctx.strokeStyle="#8390a36e";ctx.lineWidth=5;ctx.beginPath();ctx.arc(cx,cy,187,0,6.283);ctx.stroke();ctx.strokeStyle="#b69edb80";ctx.lineWidth=2;for(let r of [74,148,158]){ctx.beginPath();ctx.arc(cx,cy,r,0,6.283);ctx.stroke()}ctx.restore()
}
drawGround=function(){
 if(state.dungeon==="crypt"){cryptGround52();return}
 const w=canvas.clientWidth,h=canvas.clientHeight,zone=state.insideCave?"cave":null;ctx.imageSmoothingEnabled=false;ctx.fillStyle=zone?"#222b3a":"#35452d";ctx.fillRect(0,0,w,h);
 for(let y=Math.floor(camera.y/64)*64;y<camera.y+h+64;y+=64)for(let x=Math.floor(camera.x/64)*64;x<camera.x+w+64;x+=64)drawTerrain52(x,y,zone);
 if(!zone){road52();groundDecor52();drawRiver52();castTreeShadow52()}
 else{ctx.save();ctx.strokeStyle="#9d86b894";ctx.lineWidth=2;for(const r of [158,185,195]){ctx.beginPath();ctx.arc(3280-camera.x,350-camera.y,r,0,6.283);ctx.stroke()}ctx.restore()}
};
const tree51World=treeSprite;
treeSprite=function(v,b){
 const c=tree51World(v,b),season=seasonIndex(),tint=b==="ash"?"#93678038":b==="grave"?"#8dabb238":b==="swamp"?"#6f9d8c32":b==="forest"?(state.quest>=20&&state.choices.ending==="liberty"?"#a2b85a28":season===2?"#b785492e":season===3?"#98b2ad32":"#67854d15"):null;
 if(!tint)return c;if(!treeSource52.has(c))treeSource52.set(c,++treeSourceId52);const k="tree:"+treeSource52.get(c)+":"+v+":"+b+":"+season+":"+tint;
 return lru52(worldProps52,k,()=>{const sp=canvas52(c.width,c.height),g=sp.getContext("2d");g.drawImage(c,0,0);g.globalCompositeOperation="source-atop";g.fillStyle=tint;g.fillRect(0,0,sp.width,sp.height);g.globalCompositeOperation="source-over";return sp},96)
};
function drawTree52(t){
 const p=treeSprite(t.variant||0,biomeAt(t.x,t.y)),s=t.radius/20,x=t.x-camera.x,y=t.y-camera.y;
 if(settings.motionReduced||settings.quality==="low")return drawPixel(p,x,y,s);
 const wind=weather==="storm"?.036:weather==="rain"?.021:.012,angle=Math.sin(performance.now()*.0017+hash(t.x,t.y)*6)*wind;
 ctx.save();ctx.translate(Math.round(x),Math.round(y+8));ctx.rotate(angle);ctx.imageSmoothingEnabled=false;ctx.drawImage(p,-p.width*s/2,-p.height*s,p.width*s,p.height*s);ctx.restore()
}
const landmarkSlots52={bell:0,cemeteryGate:1,cryptGate:2,cryptExit:2,chapelAltar:3,throneAltar:4,runeA:5,runeB:5,runeC:5};
function drawLandmark52(p){const sp=worldArt52.landmarks[landmarkSlots52[p.id]];if(!sp)return false;const x=p.x-camera.x,y=p.y-camera.y,small=p.kind==="rune";drawPixel(sp,x,y,small?1.16:1.48);return true}
const props51World=propsSprite;
propsSprite=function(kind,variant=0){
 const c=kind==="grave"?worldArt52.furniture[6]:kind==="gate"?worldArt52.landmarks[2]:kind==="rune"?worldArt52.landmarks[5]:kind==="bell"?worldArt52.landmarks[0]:kind==="throne"?worldArt52.landmarks[4]:null;
 if(!c)return props51World(kind,variant);
 return lru52(worldProps52,"prop:"+kind+":"+variant,()=>{const sp=canvas52(48,56),g=sp.getContext("2d"),s=Math.min(46/c.width,54/c.height),w=c.width*s,h=c.height*s;g.drawImage(c,(48-w)/2,56-h,w,h);return sp},96)
};
const decorations51=drawChronicleProps;
drawChronicleProps=function(add){
 decorations51(add);if(!surface45()||!worldArt52.furniture[7])return;
 const top=Math.max(0,Math.floor(camera.y/108)*108-108),bottom=Math.min(FINAL_SURFACE.height,camera.y+canvas.clientHeight+108);
 if(camera.x<1450&&camera.x+canvas.clientWidth>900)for(let y=top;y<bottom;y+=108)for(let side of [-1,1]){
  const yr=y+hash(y,side,62)*49,x=riverX(yr)+side*(52+hash(y,side,23)*16);
  if(bridgeAt(yr)||pathAt(x,yr)||worldBlocked(x,yr,6))continue;
  const sp=worldArt52.furniture[7];add(x,yr,()=>{const xx=x-camera.x,yy=yr-camera.y,k=.68+hash(x,yr)*.25;ctx.save();ctx.translate(xx,yy+5);if(!settings.motionReduced&&settings.quality!=="low")ctx.rotate(Math.sin(performance.now()*.002+hash(x,yr)*6)*.035);ctx.drawImage(sp,-sp.width*k/2,-sp.height*k,sp.width*k,sp.height*k);ctx.restore()})
 }
};
// Room-specific flooring and furnishings, without modifying the room's collision map.
const interiorFloor51=interiorFloorArt;
function roomFloor52(r){
 if(!worldArt52.terrain.length)return interiorFloor51(r);
 if(r===rooms.inn)return lru52(worldTiles52,"inn-floor",()=>{const c=canvas52(64,64),g=c.getContext("2d");g.fillStyle="#524232";g.fillRect(0,0,64,64);for(let y=0;y<64;y+=8){const grain=hash(y,6),base=grain>.52?"#806344":"#6c533b";rect(g,base,0,y+1,64,7);rect(g,"#a084583d",0,y+1,64,1);const split=y%16?21:43;rect(g,"#41352b",split,y+1,1,7);for(let j=0;j<3;j++)rect(g,"#48372944",hash(y,j)*52,y+3+j,13,1)}return c});
 return tileArt(r===rooms.forge?"fort":r===rooms.shrine?"ruin":r.ritual?"ash":"cave",2)
}
interiorFloorArt=roomFloor52;
const roomCell51=drawRoomCell;
drawRoomCell=function(r,col,row){
 if(!worldArt52.terrain.length)return roomCell51(r,col,row);
 const t=r.tile,x=Math.round(r.x+col*t-camera.x),y=Math.round(r.y+row*t-camera.y);if(x<-t||y<-t||x>canvas.clientWidth+t||y>canvas.clientHeight+t)return;
 if(roomWall(r,col,row)){
  ctx.drawImage(tileArt(r===rooms.inn?"village":r===rooms.forge?"fort":"cave",(col+row)%4),x,y,t+1,t+1);
  rect(ctx,"#1219238f",x,y,t+1,t+1);rect(ctx,"#9b9b8a4f",x+1,y+1,t-2,3);rect(ctx,"#070b128c",x+1,y+t-5,t,5);rect(ctx,"#09111766",x+t-3,y,3,t);return
 }
 ctx.drawImage(roomFloor52(r),x,y,t+1,t+1);
 if((r===rooms.inn||r===rooms.shrine)&&col>=5&&col<=8&&row>=3&&row<=6){
  const color=r===rooms.inn?"#824c3d88":"#62557e89";rect(ctx,color,x,y,t+1,t+1);if(col===5||col===8)rect(ctx,"#c0a36e90",col===5?x+3:x+t-5,y,2,t+1);if(row===3||row===6)rect(ctx,"#c0a36e90",x,row===3?y+3:y+t-5,t+1,2)
 }
 // Edges are dimmer to suggest depth rather than a flat wall tile grid.
 if(roomWall(r,col,row-1))rect(ctx,"#10131b56",x,y,t,7);
 if(roomWall(r,col-1,row))rect(ctx,"#10131b42",x,y,5,t)
};
const fixture51=fixture;
function glow52(x,y,r,color,opacity=.3){ctx.save();ctx.globalAlpha=opacity;const g=ctx.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,color);g.addColorStop(1,"#00000000");ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore()}
fixture=function(x,y,type){
 const slot=type==="table"?state.instance==="forge"?1:state.instance==="shrine"?2:0:type==="chest"?3:type==="door"?4:type==="lantern"?5:null;
 const sp=slot===null?type==="rune"?worldArt52.landmarks[5]:null:worldArt52.furniture[slot];if(!sp)return fixture51(x,y,type);
 const xx=x-camera.x,yy=y-camera.y,s=type==="door"?1:type==="table"?.95:type==="rune"?.72:.82;
 ctx.save();ctx.fillStyle="#07101373";ctx.beginPath();ctx.ellipse(xx,yy+4,sp.width*s*.33,5,0,6.283);ctx.fill();ctx.restore();drawPixel(sp,xx,yy,s);
 if((type==="lantern"||type==="table"&&state.instance==="forge")&&settings.quality!=="low")glow52(xx,yy-26,48,"#eabb66",.28)
};
// Climate, fog and light: cosmetic weather follows the existing clock and survival systems.
const weather52={flash:0,lightning:12,mix:0,rain:0,elapsed:0};
function resetAtmosphere52(){weather52.flash=0;weather52.lightning=12;weather52.elapsed=0;weather52.mix=weather==="mist"?1:weather==="storm"?.65:weather==="rain"?.26:0;weather52.rain=wet52()?1:0;ambientParticles.length=0}
const restore51World=restore,reset51World=resetWorld;
restore=function(data){const ok=restore51World(data);if(ok)resetAtmosphere52();return ok};
resetWorld=function(seed){reset51World(seed);resetAtmosphere52()};
function wet52(){return weather==="rain"||weather==="storm"}
function climateWeights52(b){return b==="swamp"?[.25,.34,.30,.11]:b==="ash"?[.47,.35,.13,.05]:b==="grave"?[.30,.44,.19,.07]:[.51,.19,.23,.07]}
function chooseClimate52(roll,b){const weights=climateWeights52(b),k=["clear","mist","rain","storm"];let p=roll;for(let i=0;i<weights.length;i++){p-=weights[i];if(p<=0)return k[i]}return "storm"}
updateWeather=function(dt){
 weatherTimer-=dt;if(weatherTimer<=0){weatherTimer=random(65,125);const b=climateBiome52(),next=chooseClimate52(Math.random(),b);if(weather!==next){weather=next;if(surface45()){showMessage({clear:"As nuvens se afastaram.",mist:"A névoa voltou às estradas.",rain:"A chuva começou a cair.",storm:"Uma tempestade se aproxima."}[next]);syncRain()}}}
 weather52.elapsed+=dt;weather52.mix+=( (weather==="mist"?1:weather==="storm"?.65:weather==="rain"?.26:0)-weather52.mix)*Math.min(1,dt*.75);
 weather52.rain+=((wet52()?1:0)-weather52.rain)*Math.min(1,dt*1.5);weather52.flash=Math.max(0,weather52.flash-dt);
 if(weather==="storm"&&surface45()){weather52.lightning-=dt;if(weather52.lightning<=0){weather52.lightning=12+Math.random()*17;if(!settings.motionReduced)weather52.flash=.72}}else{weather52.flash=0;weather52.lightning=12}
};
updateRain=function(dt){
 if(!surface45()||!wet52()||settings.motionReduced){ambientParticles.length=0;return}
 const limit=settings.quality==="low"?40:weather==="storm"?120:75,w=canvas.clientWidth,h=canvas.clientHeight;
 for(let i=0;i<Math.min(5,limit-ambientParticles.length);i++){ambientParticles.push({x:camera.x+random(-25,w+25),y:camera.y+random(-35,h+15),vx:weather==="storm"?-82:-32,vy:random(330,490),life:random(.25,.9),type:"rain"})}
 for(const p of ambientParticles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt}
 ambientParticles=ambientParticles.filter(p=>p.life>0&&p.y<camera.y+h+30&&p.x>camera.x-30)
};
function haze52(){
 const c=lru52(worldProps52,"haze",()=>{const a=canvas52(192,96),g=a.getContext("2d");g.clearRect(0,0,192,96);for(let i=0;i<6;i++){const x=18+i*32,y=45+Math.sin(i*2)*13,gr=g.createRadialGradient(x,y,3,x,y,44);gr.addColorStop(0,"#d1e4e38a");gr.addColorStop(.5,"#cfdddd40");gr.addColorStop(1,"#d1e4e300");g.fillStyle=gr;g.fillRect(x-44,y-44,88,88)}return a},96);
 return c
}
function fog52(b){
 const look=biomeLook52[b]||biomeLook52.forest,w=canvas.clientWidth,h=canvas.clientHeight,economy=settings.quality==="low",amount=(look.fog+weather52.mix*.115)*(economy?.44:1);
 if(amount<.025)return;ctx.save();ctx.globalAlpha=amount*.65;ctx.fillStyle=look.air;ctx.fillRect(0,0,w,h);
 if(!economy){const sp=haze52(),t=settings.motionReduced?0:weather52.elapsed*.027;ctx.globalAlpha=clamp(amount*1.7,.04,.45);for(let i=0;i<4;i++){const xx=((hash(i,91)*w+t*(45+i*13))%(w+340))-170,yy=hash(i,83)*h-60+Math.sin(t+i)*16;ctx.drawImage(sp,xx,yy,w*.91+110,96+i*14)}}ctx.restore()
}
function atmosphereParticles52(b){
 if(settings.quality==="low"||settings.motionReduced)return;
 const w=canvas.clientWidth,h=canvas.clientHeight,look=biomeLook52[b]||biomeLook52.forest,t=weather52.elapsed,night=getDaylightIntensity()<.60,count=b==="ash"?25:b==="swamp"||night?20:12;
 ctx.save();for(let i=0;i<count;i++){const seed=hash(i,25),x=(hash(i,18)*w+Math.sin(t*.19+i)*27+w)%w,y=((hash(i,30)*h+t*(b==="ash"?-9:2))%h+h)%h;ctx.globalAlpha=.21+.26*Math.sin(t*1.1+i)**2;ctx.fillStyle=b==="ash"?"#e3a576":night?"#e3d289":look.dust;ctx.fillRect(Math.floor(x),Math.floor(y),seed>.74?3:2,seed>.74?2:1)}ctx.restore()
}
function surfaceLights52(b){
 if(settings.quality==="low")return;const night=1-getDaylightIntensity(),strength=clamp(night+.15,0,.78);if(strength<.23)return;
 ctx.save();ctx.globalCompositeOperation="screen";let count=0;
 const list=[...state.structures.filter(p=>p.type==="campfire"),{x:850,y:810},{x:999,y:908},{x:1480,y:1145},{x:3830,y:1490},{x:4000,y:3250}];
 if(state.quest>=20&&master50().trial.revealed&&surface45())list.push(eclipseEntrance50());
 for(const p of list){if(!onScreen(p.x,p.y,145)||count>=10)continue;count++;const flicker=settings.motionReduced?1:.92+.08*Math.sin(weather52.elapsed*8+hash(p.x,p.y)*10);glow52(p.x-camera.x,p.y-camera.y-14,88*flicker,"#c98f48",strength*.29)}
 const color=(biomeLook52[b]||biomeLook52.forest).light;glow52(player.x-camera.x,player.y-camera.y-17,116,color,strength*.09);ctx.restore()
}
function rainDraw52(){
 if(!wet52())return;ctx.save();ctx.strokeStyle=weather==="storm"?"#bcd4e499":"#b4cdd078";ctx.lineWidth=1;ctx.beginPath();for(const p of ambientParticles){const x=p.x-camera.x,y=p.y-camera.y;ctx.moveTo(x,y);ctx.lineTo(x+p.vx*.04,y+p.vy*.035)}ctx.stroke();
 if(settings.quality!=="low"&&!settings.motionReduced){for(let i=0;i<12;i++){const a=(weather52.elapsed*.7+hash(i,17))%1,x=hash(i,28)*canvas.clientWidth,y=hash(i,39)*canvas.clientHeight;ctx.globalAlpha=(1-a)*.30;ctx.strokeStyle="#bddbd8";ctx.beginPath();ctx.ellipse(x,y,2+a*8,1+a*3,0,0,6.283);ctx.stroke()}}
 ctx.restore()
}
drawEnvironmentEffects=function(){
 const b=climateBiome52(),look=biomeLook52[b]||biomeLook52.forest,night=1-getDaylightIntensity(),w=canvas.clientWidth,h=canvas.clientHeight,inside=!surface45();
 ctx.save();const light=inside?.13:night*.29+(wet52()?.06:0);ctx.globalAlpha=light;ctx.fillStyle=inside?"#202743":"#132432";ctx.fillRect(0,0,w,h);ctx.globalAlpha=1;
 if(!inside&&worldTime>=5&&worldTime<8||!inside&&worldTime>=17&&worldTime<20){ctx.globalAlpha=.09;ctx.fillStyle="#eeb47c";ctx.fillRect(0,0,w,h);ctx.globalAlpha=1}
 // The finished campaign changes the atmosphere without changing gameplay or save data.
 if(!inside&&state.quest>=20){ctx.globalAlpha=.045;ctx.fillStyle=state.choices.ending==="liberty"?"#e5c786":state.choices.ending==="guardian"?"#b3a0d4":"#a2c3b8";ctx.fillRect(0,0,w,h);ctx.globalAlpha=1}
 ctx.restore();drawAtmosphericLighting();if(inside){atmosphereParticles52(b);return}
 fog52(b);surfaceLights52(b);atmosphereParticles52(b);rainDraw52();
 // Single, gentle cloud illumination rather than repeated flashing; disabled by reduced-motion.
 if(weather52.flash>0&&!settings.motionReduced){ctx.save();ctx.globalAlpha=Math.sin(weather52.flash/.72*Math.PI)*.085;ctx.fillStyle="#d3e3f4";ctx.fillRect(0,0,w,h);ctx.restore()}
};
const displayTime51=updateWorldTimeDisplay;
updateWorldTimeDisplay=function(){displayTime51();if(state?.instance||state?.dungeon||state?.insideCave)setText("weatherText","Interior");else if(weather==="storm")setText("weatherText","Tempestade")};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",bootRebirth,{once:true});else bootRebirth();
