const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');const {createCanvas}=require('@napi-rs/canvas');
const html=fs.readFileSync('index.html','utf8');let errors=[],nodes=new Map();let storage=new Map();
class Element {
 constructor(id='',tag='div'){this.id=id;this.tagName=tag;this.hidden=false;this.clientWidth=412;this.clientHeight=850;this.style={};this.dataset={};this.children=[];this.events={};this.classNames=new Set();this.classList={add:(...a)=>a.forEach(x=>this.classNames.add(x)),remove:(...a)=>a.forEach(x=>this.classNames.delete(x)),toggle:(x,b)=>{if(b===undefined)b=!this.classNames.has(x);b?this.classNames.add(x):this.classNames.delete(x);return b},contains:x=>this.classNames.has(x)};this.textContent='';this.value='';this.checked=false;this.disabled=false;if(tag==='canvas'){this.native=createCanvas(412,850)}}
 addEventListener(k,f){(this.events[k]??=[]).push(f)}
 append(...a){this.children.push(...a)}
 replaceChildren(...a){this.children=[...a]}
 querySelector(q){return new Element(q)}
 getBoundingClientRect(){return {width:this.clientWidth,height:this.clientHeight,left:0,top:0}}
 getContext(){const g=this.native?.getContext('2d');if(g&&!g.__wrapped){const draw=g.drawImage.bind(g);g.drawImage=(src,...args)=>draw(src.native||src,...args);g.__wrapped=true}return g;}
 get width(){return this.native?.width||this.clientWidth} set width(v){if(this.native)this.native.width=v}
 get height(){return this.native?.height||this.clientHeight} set height(v){if(this.native)this.native.height=v}
 click(){this.onclick?.({target:this});for(const f of this.events.click||[])f({target:this})}
 setPointerCapture(){}
 play(){return Promise.resolve()} pause(){}
}
for(const m of html.matchAll(/<(\w+)\b([^>]*\bid="([^"]+)"[^>]*)>/g)){let e=new Element(m[3],m[1]);e.hidden=/\bhidden\b/.test(m[2]);let r=m[2].match(/data-recipe="([^"]+)"/);if(r)e.dataset.recipe=r[1];nodes.set(e.id,e)}
let generic=new Map(),created=[];
const get=id=>nodes.get(id)||created.find(e=>e.id===id)||null;
const select=s=>{if(!generic.has(s))generic.set(s,new Element(s));return generic.get(s)}
const doc={getElementById:get,querySelector:select,querySelectorAll:s=>s.includes('craft')?[...nodes.values()].filter(e=>e.dataset.recipe):[],createElement:tag=>{const el=new Element('',tag);created.push(el);return el},addEventListener(){},readyState:'complete',hidden:false,documentElement:{clientWidth:412,clientHeight:850}};
const ctx={console:{log:console.log,error:(...a)=>errors.push(a.join(' '))},Math,Date,performance:{now:()=>1000},document:doc,devicePixelRatio:1,innerWidth:412,innerHeight:850,requestAnimationFrame:()=>1,cancelAnimationFrame(){},addEventListener(){},setTimeout(){},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},confirm:()=>true};
ctx.window=ctx;vm.createContext(ctx);for(let file of ['game.js','art.js','rebirth.js'])vm.runInContext(fs.readFileSync(file,'utf8'),ctx,{filename:file});
const run=s=>vm.runInContext(s,ctx);
assert.equal(run('titleActive'),true);
get('newGameButton').click();assert.equal(run('titleActive'),false);
run('teleport(npcs[0].x-30,npcs[0].y);interact()');assert.equal(get('dialoguePanel').hidden,false);
get('dialogueChoices').children[0].click();get('chooseWarrior').click();assert.equal(run('player.classId'),'warrior');
run("for(const it of woods.filter(i=>!i.collected).slice(0,5))gather(it,'wood');for(const it of stones.filter(i=>!i.collected).slice(0,3))gather(it,'stone')");
assert.equal(run('state.quest'),2);
get('inventoryButton').click();get('craftCampfire').click();assert.equal(run('craftedItems.campfire'),1);get('closeInventory').click();
run('teleport(1800,1396);player.dirX=0;player.dirY=1;openBuild();build("campfire")');assert.equal(run('state.quest'),3);
run('teleport(npcs[2].x+25,npcs[2].y);interact()');get('dialogueChoices').children[0].click();assert.equal(run('state.quest'),4);
run('teleport(2570,740);interact()');assert.equal(run('state.quest'),5);
run('teleport(3020,2110);interact()');assert.equal(run('state.insideCave'),true);
run('damageEnemy(enemies.find(e=>e.type==="boss"),9999)');assert.equal(run('state.quest'),6);
run('teleport(3280,530);interact()');assert.equal(run('state.insideCave'),false);
run('teleport(npcs[0].x-25,npcs[0].y);interact()');get('dialogueChoices').children[0].click();assert.equal(run('state.quest'),7);
run('saveGame(true)');let a=run('JSON.stringify({seed:state.seed,trees:trees.map(t=>[t.x,t.y]),gold:state.gold,quest:state.quest,build:state.structures.length,dead:enemies.find(e=>e.type==="boss").dead})');
run('titleScreen();loadGame()');let b=run('JSON.stringify({seed:state.seed,trees:trees.map(t=>[t.x,t.y]),gold:state.gold,quest:state.quest,build:state.structures.length,dead:enemies.find(e=>e.type==="boss").dead})');assert.equal(b,a);
run('mapOpen();closeModal("mapPanel");openJournal();closeModal("journalPanel")');
run('player.hp=1;player.invulnerable=0;damagePlayer(5)');assert.equal(get('deathPanel').hidden,false);get('restartButton').click();assert.equal(run('gameOver'),false);
run('for(let i=0;i<180;i++)updateGame(.016);renderGame();');console.log('Errors:',errors);assert.equal(errors.length,0);
if(process.env.DARKWOOD_SCREENSHOT)fs.writeFileSync(process.env.DARKWOOD_SCREENSHOT,get('gameCanvas').native.toBuffer('image/png'));
console.log('PASS: boot, original Canvas render, 8 story stages, class, crafting/build, NPC, cave, boss, save/load, map, journal, death/respawn and 180 frames.');
