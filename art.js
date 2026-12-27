// Original pixel-art renderer. Cached tiles and sprites, directional animation and Y-depth ordering.
// All graphics are procedurally authored for Darkwood; no third-party assets.
"use strict";
const artCache=new Map();
function artSprite(key,w,h,draw){
 if(artCache.has(key))return artCache.get(key);
 const c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d");g.imageSmoothingEnabled=false;draw(g,w,h);artCache.set(key,c);return c;
}
function rect(g,color,x,y,w,h){g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function poly(g,color,pts){g.fillStyle=color;g.beginPath();g.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)g.lineTo(...pts[i]);g.closePath();g.fill()}
function disk(g,col,x,y,rx,ry){g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill()}
function onScreen(x,y,margin=100){return x>=camera.x-margin&&x<=camera.x+canvas.clientWidth+margin&&y>=camera.y-margin&&y<=camera.y+canvas.clientHeight+margin}
function drawPixel(c,x,y,scale=2){ctx.imageSmoothingEnabled=false;ctx.drawImage(c,Math.round(x-c.width*scale/2),Math.round(y-c.height*scale+8),c.width*scale,c.height*scale)}
const terrainPal={
 forest:["#273c2f","#2b4232","#20372a","#36513a","#4d5a39"],
 swamp:["#263d3b","#304a44","#1e3534","#41594a","#59664a"],
 ruin:["#42453d","#4a4b40","#383d39","#56584a","#686857"],
 village:["#434839","#4e5140","#343e33","#5d6048","#777153"],
 cave:["#252934","#303443","#1b222e","#393e4e","#514967"]
};
function tileArt(biome,v){return artSprite("tile:"+biome+":"+v,32,32,(g,w,h)=>{
 const p=terrainPal[biome];rect(g,p[0],0,0,w,h);
 for(let i=0;i<45;i++){const x=Math.floor(hash(i,v,3)*32),y=Math.floor(hash(i,v,6)*32),n=1+Math.floor(hash(i,v,8)*4);rect(g,p[1+(i%3)],x,y,n,1+(i%2));if(i%7===0){rect(g,p[4],x+1,y-2,1,3);rect(g,p[3],x,y,3,1)}}
 if(biome==="ruin"||biome==="cave"){for(let i=0;i<3;i++){let x=(v*3+i*12)%30,y=(v*5+i*9)%28;rect(g,p[2],x,y,10,3);rect(g,p[4],x,y,7,1)}}
})}
function drawGround(){
 const w=canvas.clientWidth,h=canvas.clientHeight,t=64;ctx.imageSmoothingEnabled=false;
 const sx=Math.floor(camera.x/t)*t,sy=Math.floor(camera.y/t)*t;ctx.fillStyle="#203027";ctx.fillRect(0,0,w,h);
 for(let y=sy;y<camera.y+h+t;y+=t)for(let x=sx;x<camera.x+w+t;x+=t){let b=state.insideCave?"cave":biomeAt(x+32,y+32),v=Math.floor(hash(x/64,y/64,5)*12);ctx.drawImage(tileArt(b,v),Math.round(x-camera.x),Math.round(y-camera.y),64,64)}
 if(!state.insideCave){
  ctx.save();ctx.lineCap="round";ctx.lineJoin="round";for(const r of routes){ctx.beginPath();ctx.moveTo(r[0]-camera.x,r[1]-camera.y);ctx.lineTo(r[2]-camera.x,r[3]-camera.y);ctx.lineWidth=52;ctx.strokeStyle="#4e4b37";ctx.stroke();ctx.lineWidth=42;ctx.strokeStyle=typeof pathPattern==="function"?pathPattern(ctx):"#635a40";ctx.stroke();ctx.lineWidth=2;ctx.setLineDash([4,20]);ctx.strokeStyle="#75684a";ctx.stroke();ctx.setLineDash([])}
  const y0=Math.max(0,Math.floor(camera.y/8)*8),y1=Math.min(world.height,camera.y+h+15);ctx.beginPath();for(let y=y0;y<=y1;y+=8){let x=riverX(y)-camera.x;if(y===y0)ctx.moveTo(x,y-camera.y);else ctx.lineTo(x,y-camera.y)}ctx.strokeStyle="#1b332e";ctx.lineWidth=106;ctx.stroke();ctx.strokeStyle="#345b5c";ctx.lineWidth=88;ctx.stroke();ctx.strokeStyle="#416f70";ctx.lineWidth=72;ctx.stroke();
  const time=performance.now()*.001;for(let y=Math.floor(camera.y/18)*18;y<camera.y+h;y+=18){let x=riverX(y)+Math.sin(y*.07+time)*18;rect(ctx,"#6d9291",x-camera.x-12,y-camera.y,12+Math.sin(y*.19)*5,2)}
  for(const by of [1060,1810])if(onScreen(riverX(by),by,140)){let x=riverX(by)-camera.x,y=by-camera.y;rect(ctx,"#2d3028",x-69,y-32,138,74);for(let i=0;i<21;i++){rect(ctx,i%2?"#8d7450":"#796044",x-66+i*6.3,y-26,5,60);rect(ctx,"#a28a61",x-66+i*6.3,y-26,5,2)}rect(ctx,"#392f25",x-72,y-32,144,5);rect(ctx,"#392f25",x-72,y+33,144,5)}
  ctx.restore();
 }else{ctx.strokeStyle="#765b8e";ctx.lineWidth=3;ctx.beginPath();ctx.arc(3280-camera.x,350-camera.y,195,0,Math.PI*2);ctx.stroke();for(let i=0;i<12;i++){let a=i*Math.PI/6;rect(ctx,"#725984",3280+Math.cos(a)*175-camera.x,350+Math.sin(a)*175-camera.y,5,5)}}
}
function treeSprite(variant,biome){return artSprite("tree"+variant+biome,52,70,(g)=>{
 const wood=["#31291f","#4a3928","#6b4c31"],p=biome==="swamp"?["#1b3431","#29473d","#42604b","#65764e"]:["#142e25","#234232","#385c3d","#52754a"];
 disk(g,"#111c1988",27,66,22,4);poly(g,wood[0],[[21,66],[23,25],[31,25],[32,60],[38,66],[29,66],[26,60],[22,66],[13,68]]);rect(g,wood[1],25,28,5,34);rect(g,wood[2],25,42,2,18);
 if(variant===3){poly(g,p[0],[[3,38],[26,2],[49,38],[38,38],[51,56],[3,56],[15,38]]);poly(g,p[1],[[8,37],[26,4],[43,37],[33,34],[47,52],[10,52]]);poly(g,p[2],[[14,29],[26,5],[31,31],[26,27],[20,37]]);}
 else {const lobes=[[25,16,18,15],[14,28,14,14],[36,29,14,15],[24,39,20,15],[31,14,13,12]];for(const [x,y,rx,ry]of lobes){disk(g,p[0],x,y,rx,ry);disk(g,p[1],x-1,y-2,rx-2,ry-3);disk(g,p[2],x-3,y-5,rx-6,ry-7)}
 for(let i=0;i<84;i++){let x=Math.floor(hash(i,variant,21)*48)+2,y=Math.floor(hash(i,variant,22)*43)+4;if(((x-26)/23)**2+((y-28)/24)**2<.85)rect(g,i%3?p[2]:p[3],x,y,2+(i%2),1)}
 }
 for(let i=0;i<4;i++)rect(g,"#8f7444",24+i%2,47+i*4,1,2)
})}
function rockSprite(v,biome){return artSprite("rock"+v+biome,30,22,(g)=>{disk(g,"#14231e99",16,19,13,3);poly(g,"#252d2b",[[1,15],[5,5],[13,1],[24,4],[29,14],[24,20],[7,20]]);poly(g,"#626d65",[[4,14],[8,5],[14,2],[23,5],[25,12],[17,14]]);poly(g,"#434f49",[[17,14],[25,12],[27,16],[23,19],[9,19]]);rect(g,"#89917c",9,5,5,1);rect(g,"#425d45",5,15,8,3);rect(g,"#536b49",7,14,4,2)})}
function resourceSprite(kind){return artSprite("resource"+kind,18,18,g=>{
 disk(g,"#17241c88",9,15,7,2);
 if(kind==="wood"){poly(g,"#4d382a",[[1,10],[13,4],[17,9],[4,16]]);poly(g,"#936341",[[1,9],[13,4],[15,7],[3,14]]);rect(g,"#c39461",2,10,4,4);rect(g,"#6a4732",4,11,1,2)}
 else if(kind==="stone"){poly(g,"#424d4c",[[2,12],[4,6],[10,3],[15,6],[17,13],[11,16],[4,15]]);poly(g,"#a0a59a",[[5,6],[11,4],[14,7],[10,11],[4,10]])}
 else{rect(g,"#c8baa0",8,9,3,6);rect(g,kind==="strange"?"#6d428b":"#793d37",2,8,14,4);poly(g,kind==="strange"?"#b58cd6":"#c36959",[[2,8],[5,4],[12,4],[16,8],[16,10],[2,10]]);rect(g,"#eee1bd",6,5,2,2);rect(g,"#eee1bd",12,7,2,2)}
})}
function characterSprite(kind,dir,frame,weapon=false){
 const k=kind+":"+dir+":"+frame+":"+weapon;return artSprite("character"+k,28,38,(g)=>{
 const pal={warrior:["#682e36","#b26a5a","#d1a576"],mage:["#42365f","#795eaa","#c8b4dc"],rogue:["#2e493c","#71946b","#b3bd8d"],lia:["#344d4d","#6bada4","#d5c3a5"],merchant:["#553d2d","#b78c4e","#d7b17e"],elder:["#4e4d54","#a7a28b","#e8d6c1"],traveler:["#394657","#8092a2","#cbbb9f"],goblin:["#3a4b29","#80945c","#b4b77d"],forestCreature:["#34423e","#637e68","#adb9a5"],wolf:["#484449","#8c8d87","#c9bfb2"],wraith:["#403250","#8a68a4","#d2a8e7"],boss:["#392a40","#86619d","#c7a6dc"]};
 const [dark,mid,light]=pal[kind]||pal.traveler,enemy=["goblin","forestCreature","wolf","wraith","boss"].includes(kind);
 disk(g,"#111a1999",14,35,10,3);
 if(kind==="wolf"){
  rect(g,dark,4,20,19,9);rect(g,mid,6,18,16,8);rect(g,mid,18,13,8,9);rect(g,"#292f32",22,16,5,3);rect(g,light,23,17,2,1);rect(g,"#d6ac62",22,14,1,1);rect(g,dark,7,27,4,6+frame%2);rect(g,dark,18,27,4,7-frame%2);poly(g,mid,[[4,24],[0,15],[2,12],[7,21]]);return;
 }
 // Four-direction hand-authored body, hood/helmet, cloak, alternating boots.
 const step=frame===1?2:frame===3?-2:0;rect(g,"#1a2020",8,28+step,5,7);rect(g,"#1a2020",16,28-step,5,7);rect(g,"#523e32",7,33+step,7,3);rect(g,"#523e32",16,33-step,6,3);
 poly(g,dark,[[7,14],[21,14],[24,29],[18,32],[6,29],[4,21]]);rect(g,mid,8,15,12,12);rect(g,light,9,16,2,9);rect(g,dark,7,25,15,3);rect(g,"#b69a61",13,25,3,2);
 rect(g,dark,5,15,4,11);rect(g,mid,5,17,3,7);rect(g,dark,21,15,4,11);rect(g,mid,21,17,3,7);
 rect(g,"#2a2625",7,4,15,12);rect(g,enemy?mid:kind==="mage"?mid:"#6b5140",8,3,13,12);
 if(dir===3){rect(g,dark,8,6,13,10);rect(g,mid,9,5,10,3);}
 else {rect(g,enemy?light:"#d8b895",10,7,10,8);if(dir===1){rect(g,"#2b2529",9,6,4,9);rect(g,enemy?"#efb375":"#302925",18,10,2,1)}else if(dir===2){rect(g,"#2b2529",17,6,4,9);rect(g,enemy?"#efb375":"#302925",10,10,2,1)}else{rect(g,enemy?"#e5b36a":"#302925",11,10,2,1);rect(g,enemy?"#e5b36a":"#302925",17,10,2,1)}}
 if(kind==="warrior"||kind==="boss"){rect(g,"#474b4b",7,3,15,5);rect(g,"#b4b8aa",9,3,10,2);rect(g,"#797e76",14,7,2,5);if(kind==="boss"){poly(g,light,[[7,7],[3,0],[10,4]]);poly(g,light,[[20,4],[25,0],[22,8]])}}
 if(kind==="mage"||kind==="wraith"){poly(g,dark,[[6,13],[8,4],[14,0],[21,5],[23,13],[19,7],[9,7]]);rect(g,mid,10,4,9,2)}
 if(weapon||kind==="warrior"){rect(g,"#b9c5c1",24,12,2,13);rect(g,"#ece7cf",24,12,1,11);rect(g,"#b09a61",22,24,6,2);rect(g,"#624a35",24,26,2,4)}
 else if(kind==="mage"||kind==="elder"){rect(g,"#7c593c",25,8,2,25);rect(g,"#c9a0df",23,5,5,5);rect(g,"#eee3c4",24,6,2,2)}
 }) }
function headingDir(dx,dy){return Math.abs(dx)>Math.abs(dy)?dx>0?1:2:dy<0?3:0}
function houseSprite(v=0){return artSprite("house"+v,70,67,g=>{
 disk(g,"#15251c99",35,62,33,5);rect(g,"#3b2a23",8,28,54,32);rect(g,"#71553d",10,30,50,28);for(let y=31;y<58;y+=6){rect(g,"#8c6c49",10,y,50,1);rect(g,"#4e3d31",10,y+5,50,1)}rect(g,"#2d2b27",28,41,14,19);rect(g,"#91724b",30,42,10,17);rect(g,"#4d382a",31,44,2,14);rect(g,"#d0a663",37,51,2,2);
 for(let x of [14,46]){rect(g,"#322e28",x,39,11,12);rect(g,"#b38b50",x+2,41,7,8);rect(g,"#f3c879",x+3,42,2,3);rect(g,"#563f2c",x+5,40,1,10)}
 poly(g,"#252823",[[1,29],[32,2],[39,2],[69,29],[66,35],[3,35]]);poly(g,v?"#4f5344":"#4e3b36",[[5,28],[34,4],[65,28],[63,31],[6,31]]);for(let i=0;i<6;i++){let yy=9+i*4,l=32-i*4.7;rect(g,v?"#646854":"#705044",l,yy,70-2*l,2);for(let j=0;j<10;j++){let xx=8+j*6+(i%2)*3;if(xx>l&&xx<70-l)rect(g,"#302c28",xx,yy+2,1,3)}}rect(g,"#a6a085",33,3,4,3);rect(g,"#2b2924",0,33,69,3);rect(g,"#a69b73",8,61,55,2);
})}
function landmarkSprite(type){return artSprite("landmark"+type,70,65,g=>{
 disk(g,"#19241f88",35,60,30,4);
 if(type==="cave"){poly(g,"#1e2527",[[1,58],[6,24],[20,7],[45,5],[62,19],[69,58]]);poly(g,"#565d59",[[3,54],[9,26],[22,10],[45,8],[59,23],[66,54],[55,54],[48,32],[22,32],[14,54]]);poly(g,"#10151e",[[15,58],[22,31],[31,24],[43,24],[53,32],[58,58]]);rect(g,"#8b699f",29,27,2,8);rect(g,"#8b699f",42,22,2,9)}
 else if(type==="ruin"){for(let x of [4,52]){rect(g,"#3c443d",x,11,13,46);rect(g,"#85877a",x+2,11,9,43);rect(g,"#acaa90",x,8,13,4);for(let y=17;y<54;y+=8)rect(g,"#565e56",x+2,y,9,1)}poly(g,"#4a5050",[[16,47],[52,47],[61,60],[9,60]]);rect(g,"#90928b",20,30,30,19);rect(g,"#5d566a",26,26,19,8);rect(g,"#c6a0e0",32,29,7,5);rect(g,"#9f82bb",34,19,2,9)}
 else{rect(g,"#58545e",22,44,26,15);poly(g,"#302937",[[26,44],[24,15],[34,5],[45,15],[45,44]]);poly(g,"#776386",[[28,41],[28,15],[34,9],[41,16],[41,41]]);rect(g,"#c69ce4",33,16,3,18)}
})}
function drawStructure(b){
 const x=b.x-camera.x,y=b.y-camera.y;let c=artSprite("struct:"+b.type,36,36,g=>{
 disk(g,"#14221c88",18,32,16,3);
 if(b.type==="campfire"){rect(g,"#6a4b30",5,27,25,4);rect(g,"#9b7244",8,28,18,2);for(let i=0;i<7;i++)rect(g,"#7d8174",5+i*4,31-(i%2),4,3)}
 if(b.type==="wall"){rect(g,"#343d39",1,7,34,26);for(let r=0;r<4;r++)for(let j=0;j<4;j++)rect(g,(j+r)%2?"#81847b":"#626d64",j*9+(r%2)*3,8+r*6,8,5)}
 if(b.type==="garden"){rect(g,"#493a2d",2,17,32,17);for(let i=0;i<5;i++){rect(g,"#84694b",3+i*6,18,3,14);rect(g,"#72a45e",4+i*6,17,3,6);rect(g,"#a4c37e",3+i*6,17,5,2)}}
 if(b.type==="bed"){rect(g,"#6e4d34",3,11,30,22);rect(g,"#b0a184",5,13,26,19);rect(g,"#ddd2b4",6,14,8,17);rect(g,"#69836c",14,13,17,19);rect(g,"#a5ae83",15,14,2,17)}
 if(b.type==="well"){disk(g,"#606a64",18,22,15,10);disk(g,"#2d4d50",18,20,11,6);rect(g,"#886143",5,6,3,20);rect(g,"#886143",28,6,3,20);poly(g,"#4b3930",[[1,10],[18,0],[35,10]])}
 });drawPixel(c,x,y,1.7);
 if(b.type==="campfire"){const flicker=Math.sin(performance.now()*.02)*3;ctx.save();let g=ctx.createRadialGradient(x,y-5,0,x,y-5,62);g.addColorStop(0,"#ffb44c48");g.addColorStop(1,"#ff9b3500");ctx.fillStyle=g;ctx.fillRect(x-63,y-68,126,126);poly(ctx,"#b35136",[[x-10,y-4],[x-6,y-20],[x,y-30-flicker],[x+4,y-15],[x+10,y-7],[x+4,y]]);poly(ctx,"#ffc260",[[x-4,y-3],[x-2,y-18-flicker],[x+5,y-7],[x+4,y]]);ctx.restore()}
}
function drawCharacter(ent,kind,enemy=false){
 let x=ent.x-camera.x,y=ent.y-camera.y,dx=enemy?ent.directionX:ent.dirX,dy=enemy?ent.directionY:ent.dirY;
 if(enemy&&ent.state==="windup"){ctx.save();ctx.fillStyle="#cb68422c";ctx.strokeStyle="#e4a06a";ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,ent.attackRange,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.restore()}
 const frame=(enemy?ent.state==="chase":ent.moving)?Math.floor(performance.now()/120)%4:0,dir=headingDir(dx||0,dy||1),scale=kind==="boss"?3:1.8;
 ctx.save();if(!enemy&&kind===player.classId&&player.invulnerable>0&&Math.floor(performance.now()/80)%2)ctx.globalAlpha=.5;
 const sp=characterSprite(kind,dir,frame,!enemy&&!!craftedItems.sword);drawPixel(sp,x,y,scale);ctx.restore();
 if(enemy){let width=ent.type==="boss"?68:32,top=y-sp.height*scale+3;rect(ctx,"#241d21",x-width/2,top,width,4);rect(ctx,"#b95a58",x-width/2,top,width*ent.hp/ent.maxHp,4);if(ent.type==="boss"||ent.elite)drawText(ent.name||"Guardião",x,top-8,11,"#d5b2e1","center")}
}
function renderWorldArt(){
 drawGround();
 const list=[];
 const add=(x,y,fn)=>{if(onScreen(x,y,150))list.push({y,fn})};
 if(state.dungeon==="crypt"){if(typeof drawChronicleProps==="function")drawChronicleProps(add)}else if(!state.insideCave){
  for(const t of trees)add(t.x,t.y,()=>typeof drawTree52==="function"?drawTree52(t):drawPixel(treeSprite(t.variant||0,biomeAt(t.x,t.y)),t.x-camera.x,t.y-camera.y,t.radius/20));
  for(const r of rocks)add(r.x,r.y,()=>drawPixel(rockSprite(r.variant||0,biomeAt(r.x,r.y)),r.x-camera.x,r.y-camera.y,r.radius/10));
  for(const [a,k]of [[woods,"wood"],[stones,"stone"],[mushrooms,"mushroom"]])for(const item of a){if(item.collected)continue;add(item.x,item.y,()=>{drawPixel(resourceSprite(k==="mushroom"&&item.strange?"strange":k),item.x-camera.x,item.y-camera.y,1.5);if(k==="mushroom"&&item.strange){ctx.globalAlpha=.45+.2*Math.sin(performance.now()*.004);rect(ctx,"#ce9de8",item.x-camera.x+9,item.y-camera.y-17,2,2);ctx.globalAlpha=1}})}
  for(const [x,y,v]of [[1800,1340,0],[835,800,1],[980,800,2],[912,745,1]])add(x,y,()=>drawPixel(houseSprite(v),x-camera.x,y-camera.y,1.8));
  for(const [x,y,type]of [[2570,700,"ruin"],[3020,2060,"cave"]])add(x,y,()=>drawPixel(landmarkSprite(type),x-camera.x,y-camera.y,2));
  for(const n of npcs)if(!(n.id==="lia"&&state?.companion))add(n.x,n.y,()=>{drawCharacter({...n,dirX:n.dirX||0,dirY:n.dirY||1,moving:n.moving},n.kind);drawText(n.name.split(",")[0],n.x-camera.x,n.y-camera.y-84,10,"#f2dfab","center");rect(ctx,"#e9be77",n.x-camera.x-2,n.y-camera.y-94,4,4)});
  for(const b of state.structures)add(b.x,b.y,()=>drawStructure(b));
  if(typeof drawChronicleProps==="function")drawChronicleProps(add);
 }else{add(3280,530,()=>drawPixel(landmarkSprite("portal"),3280-camera.x,530-camera.y,1.6));for(let i=0;i<10;i++){let a=i*Math.PI*.2,x=3280+Math.cos(a)*205,y=350+Math.sin(a)*205;add(x,y,()=>drawPixel(rockSprite(i%3,"cave"),x-camera.x,y-camera.y,2.4))}}
 if(typeof drawFallen51==="function")drawFallen51(add);
 for(const e of enemies)if(!e.dead&&canSeeEnemy(e))add(e.x,e.y,()=>drawCharacter(e,e.type,true));
 add(player.x,player.y,()=>{drawCharacter(player,player.classId||"traveler");if(player.attackTimer>0&&typeof drawHero51!=="function"){let x=player.x-camera.x,y=player.y-camera.y,ang=Math.atan2(player.dirY,player.dirX);ctx.strokeStyle=player.classId==="mage"?"#c9a2ff":"#f4ddb0";ctx.lineWidth=4;ctx.beginPath();ctx.arc(x,y-15,35,ang-1,ang+1);ctx.stroke()}});
 list.sort((a,b)=>a.y-b.y);for(const item of list)item.fn();
 for(const p of projectiles){let x=p.x-camera.x,y=p.y-camera.y;ctx.save();ctx.shadowColor="#c69ce4";ctx.shadowBlur=12;rect(ctx,"#e5c7ff",x-3,y-6,6,6);rect(ctx,"#9b6dc4",x-6,y-4,3,3);ctx.restore()}
 drawParticles();
 if(state.insideCave){ctx.fillStyle="#33274335";ctx.fillRect(0,0,canvas.clientWidth,canvas.clientHeight);drawAtmosphericLighting()}else drawEnvironmentEffects();
 for(const t of floatingText){ctx.globalAlpha=Math.max(0,1-t.t/.7);drawText(t.text,t.x-camera.x,t.y-camera.y,15,t.color,"center");ctx.globalAlpha=1}
 // Night-time glow around the player; no full-screen expensive post processing on low mode.
 if(typeof surfaceLights52!=="function"&&!state.insideCave&&getDaylightIntensity()<.5&&settings.quality!=="low"){ctx.save();let x=player.x-camera.x,y=player.y-camera.y;const g=ctx.createRadialGradient(x,y,10,x,y,150);g.addColorStop(0,"#c9ac6c20");g.addColorStop(1,"#c9ac6c00");ctx.fillStyle=g;ctx.fillRect(x-150,y-150,300,300);ctx.restore()}
}
renderWorld=renderWorldArt;
function drawTitleArt(){
 const c=document.getElementById("titleArt");if(!c)return;const w=Math.max(300,c.clientWidth),h=Math.max(320,c.clientHeight);c.width=Math.ceil(w/2);c.height=Math.ceil(h/2);let g=c.getContext("2d"),W=c.width,H=c.height;const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,"#101a20");gr.addColorStop(.55,"#33473f");gr.addColorStop(1,"#111c18");g.fillStyle=gr;g.fillRect(0,0,W,H);
 disk(g,"#adba9a",W*.72,H*.22,32,32);disk(g,"#697f6c",W*.735,H*.21,27,27);
 for(let layer=0;layer<4;layer++){const base=H*(.52+layer*.15),col=["#30463e","#20382f","#132920","#0c1b15"][layer];for(let i=0;i<24;i++){let x=hash(i,layer,74)*W,y=base+hash(i,layer,79)*H*.08,th=H*(.26+layer*.09)*( .7+hash(i,layer,17)*.55),tw=th*.25;rect(g,col,x-2,y-th*.65,4,th*.65);poly(g,col,[[x-tw,y-th*.2],[x-tw*.63,y-th*.49],[x-tw*.31,y-th*.62],[x,y-th],[x+tw*.33,y-th*.64],[x+tw*.66,y-th*.48],[x+tw,y-th*.2]])}rect(g,col,0,base,W,H-base)}
 for(let i=0;i<35;i++){let x=hash(i,9,8)*W,y=hash(i,9,6)*H*.85;rect(g,"#bdc69150",x,y,1,1)}
}
