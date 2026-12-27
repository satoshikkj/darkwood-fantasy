const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');const {createCanvas,loadImage}=require('@napi-rs/canvas');
(async()=>{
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
ctx.window=ctx;vm.createContext(ctx);for(let file of ['game.js','art.js','rebirth.js','cinematic-art.js','chronicles.js','final-art.js','definitive.js'])vm.runInContext(fs.readFileSync(file,'utf8'),ctx,{filename:file});
const run=s=>vm.runInContext(s,ctx);
const atlas=await loadImage('assets/forest-atlas.webp');ctx.atlas=atlas;run('prepareForestAtlas(atlas)');assert.equal(run('atlasTrees.filter(Boolean).length'),4);
for(const [n,path,alpha,dims] of [['terrain','terrain-atlas',false,[48,48]],['buildings','building-atlas',true,[86,88]],['figures','figure-atlas',true,[46,52]],['hero','hero-atlas',true,[38,48]]]){ctx.tmpAtlas=await loadImage('assets/'+path+'.webp');run('decodeFinalAtlas('+JSON.stringify(n)+',tmpAtlas,'+alpha+','+JSON.stringify(dims)+')');assert.equal(run('finalAtlas.'+n+'.filter(Boolean).length'),4)}
const skipScene=()=>{if(!get('cinematicPanel').hidden)get('cinematicSkip').click()};
assert.equal(run('titleActive'),true);
get('newGameButton').click();assert.equal(get('characterPanel').hidden,false);get('heroName').value='Aren';get('heroOrigin').value='hunter';get('beginJourney').click();get('cinematicSkip').click();get('tutorialStart').click();assert.equal(run('titleActive'),false);assert.equal(run('state.hero'),'Aren');
run('teleport(npcs[0].x,npcs[0].y);interact()');assert.equal(get('dialoguePanel').hidden,false);
get('dialogueChoices').children[0].click();get('chooseWarrior').click();assert.equal(run('player.classId'),'warrior');
run("for(const it of woods.filter(i=>!i.collected).slice(0,5))gather(it,'wood');for(const it of stones.filter(i=>!i.collected).slice(0,3))gather(it,'stone')");
assert.equal(run('state.quest'),2);
get('inventoryButton').click();get('craftCampfire').click();assert.equal(run('craftedItems.campfire'),1);get('closeInventory').click();
run('teleport(1800,1396);player.dirX=0;player.dirY=1;openBuild();build("campfire")');assert.equal(run('state.quest'),3);
run('teleport(npcs[2].x,npcs[2].y);interact()');get('dialogueChoices').children[0].click();assert.equal(run('state.quest'),4);
run('teleport(2570,740);interact()');assert.equal(run('state.quest'),5);
run('teleport(3020,2110);interact()');assert.equal(run('state.insideCave'),true);
run('damageEnemy(enemies.find(e=>e.type==="boss"),9999)');assert.equal(run('state.quest'),6);
run('teleport(3280,530);interact()');assert.equal(run('state.insideCave'),false);
run('teleport(npcs[0].x,npcs[0].y);interact()');get('dialogueChoices').children[0].click();assert.equal(run('state.quest'),7);skipScene();
run("teleport(npcs[2].x,npcs[2].y);interact()");get("dialogueChoices").children[0].click();assert.equal(run("state.quest"),8);
run("teleport(3910,1430);interact()");assert.equal(run("state.quest"),9);skipScene();
run("damageEnemy(enemies.find(e=>e.type==='sentinel'),9999)");assert.equal(run("state.quest"),10);
run("teleport(4180,720);interact()");get("dialogueChoices").children[0].click();assert.equal(run("state.quest"),11);skipScene();
run("teleport(4740,1335);interact()");get("dialogueChoices").children[0].click();assert.equal(run("state.quest"),13);skipScene();
run("for (const id of ['runeA','runeB','runeC']) storyProp(extraProps.find(p=>p.id===id))");assert.equal(run("state.quest"),14);
run("storyProp(extraProps.find(p=>p.id==='cryptGate'))");assert.equal(run("state.dungeon"),"crypt");
run("damageEnemy(enemies.find(e=>e.type==='vigil'),9999)");assert.equal(run("state.quest"),15);
run("storyProp(extraProps.find(p=>p.id==='cryptExit'))");assert.equal(run("state.dungeon"),null);
run("talk(npcs.find(n=>n.id==='echo'))");get("dialogueChoices").children[0].click();assert.equal(run("state.quest"),16);skipScene();
run("talk(npcs.find(n=>n.id==='echo'))");get("dialogueChoices").children[0].click();assert.equal(run("state.quest"),17);
run("damageEnemy(enemies.find(e=>e.type==='herald'),9999)");assert.equal(run("state.quest"),18);
run("damageEnemy(enemies.find(e=>e.type==='veilKing'),9999)");assert.equal(run("state.quest"),19);skipScene();
run("storyProp(extraProps.find(p=>p.id==='throneAltar'))");get("dialogueChoices").children[0].click();get("cinematicSkip").click();assert.equal(run("state.quest"),20);assert.equal(run("state.choices.ending"),"liberty");assert.equal(run("state.relics.length>=4"),true);
run('saveGame(true)');let a=run('JSON.stringify({seed:state.seed,trees:trees.map(t=>[t.x,t.y]),gold:state.gold,quest:state.quest,build:state.structures.length,dead:enemies.find(e=>e.type==="boss").dead})');
run('titleScreen();loadGame()');let b=run('JSON.stringify({seed:state.seed,trees:trees.map(t=>[t.x,t.y]),gold:state.gold,quest:state.quest,build:state.structures.length,dead:enemies.find(e=>e.type==="boss").dead})');assert.equal(b,a);
run('mapOpen();closeModal("mapPanel");openJournal();closeModal("journalPanel")');
run('player.hp=1;player.invulnerable=0;damagePlayer(5)');assert.equal(get('deathPanel').hidden,false);get('restartButton').click();assert.equal(run('gameOver'),false);
run('for(let i=0;i<180;i++)updateGame(.016);renderGame();');
run('player.invulnerable=0;guard()');let hp=run('player.hp');run('damagePlayer(30,enemies[0])');assert.equal(run('player.hp'),hp);
run('saveGame(true);saveSlot=2');assert.equal(run('safeJSON(activeSaveKey())'),null);run('saveGame(true)');assert.equal(run('safeJSON(activeSaveKey()).state.hero'),'Aren');run('saveSlot=1');
run("openCodex();codexTab='relics';renderCodex();closeModal('codexPanel')");
const legacy=JSON.parse(run('JSON.stringify(safeJSON(SAVE_KEY))')); for(const k of ['hero','origin','cloak','faction','reputation','choices','runes','defeated','bestiary','relics','equipped','achievements','chapterSeen','dungeon','travelled','sideQuests'])delete legacy.state[k];legacy.state.quest=7;legacy.state.talents={force:0,heart:0,agility:0};ctx.legacy=legacy;assert.equal(run('restore(legacy)'),true);assert.equal(run('state.quest'),7);assert.equal(run('state.hero'),'Viajante');assert.equal(run('state.talents.discipline'),0);
run('loadGame();renderGame()');
// V35 expansion — exercise physical entry, room walls, companion, armory, fishing and save migration.
run('state.gold=500;state.herbs=5;resources.strange=12;teleport(rooms.inn.entrance.x,rooms.inn.entrance.y);interact()');assert.equal(run('state.instance'),'inn');
assert.equal(run('worldBlocked(rooms.inn.x+8,rooms.inn.y+8)'),true);run('renderGame();drawMinimap();mapOpen();closeModal("mapPanel")');
run('talkInterior(interiorNPCs[0])');get('dialogueChoices').children[1].click();assert.equal(run('state.mountOwned'),true);
run('leaveInstance();toggleMount()');assert.equal(run('state.mounted'),true);run('toggleMount()');
run('openFishing();castFishing();finishFishing(.73)');assert.equal(run('state.fish'),1);run('castFishing();finishFishing(.1)');assert.equal(run('state.fish'),1);get('fishClose').click();
run('enterInstance("forge");buyGear("woodBow");closeDialogue();equipGear("woodBow")');assert.equal(run('state.gear.weapon'),'woodBow');run('enchantGear("ember");renderArmory()');assert.equal(run('state.enchantments.woodBow'),'ember');
run('player.stamina=100;player.attackCooldown=0;attack()');assert.equal(run('projectiles.length>0'),true);run('leaveInstance();projectiles.length=0');
run('relationship("lia").trust=30;recruitLia();commandCompanion("defend")');assert.equal(run('state.companion.mode'),'defend');
run('enterInstance("vault");drawMinimap();renderGame()');assert.equal(run('state.instance'),'vault');assert.equal(run('worldBlocked(vaultGate.x,vaultGate.y)'),true);
run('solveRune("moon");solveRune("sun");solveRune("root");solveRune("moon")');assert.equal(run('state.vault.opened'),true);assert.equal(run('worldBlocked(vaultGate.x,vaultGate.y)'),false);
run('teleport(vaultBossPos.x-60,vaultBossPos.y);for(let i=0;i<30;i++)updateGame(.016);renderGame()');assert.equal(run('canSeeEnemy(enemies.find(e=>e.type==="vaultKeeper"))'),true);
run('damageEnemy(enemies.find(e=>e.type==="vaultKeeper"),9999);claimVault()');assert.equal(run('state.vault.claimed'),true);assert.equal(run('gearOwned("rootfang")'),true);
run('saveGame(true);titleScreen();loadGame();renderGame()');assert.equal(run('state.instance'),'vault');assert.equal(run('state.vault.opened'),true);assert.equal(run('state.companion.id'),'lia');assert.equal(run('state.gear.weapon'),'woodBow');
run('leaveInstance();openAdventure();closeModal("adventurePanel");renderGame()');
console.log('Errors:',errors);assert.equal(errors.length,0);
if(process.env.DARKWOOD_SCREENSHOT)fs.writeFileSync(process.env.DARKWOOD_SCREENSHOT,get('gameCanvas').native.toBuffer('image/png'));
console.log('PASS: boot, original Canvas render, 21 story stages across 7 chapters, class, crafting/build, NPC, cave, boss, save/load, map, journal, death/respawn atlas, parry, slots, V17 migration, 210 frames, all four V35 atlases, interior collision, mount, fishing, equipment, enchantment, companion, vault boss, rune puzzle, rewards and interior save/load.');

})().catch(err=>{console.error(err);process.exit(1)});
