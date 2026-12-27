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
ctx.window=ctx;vm.createContext(ctx);for(let file of ['game.js','art.js','rebirth.js','cinematic-art.js','chronicles.js','final-art.js','definitive.js','ascension.js','ascension-art.js','masterpiece.js','masterpiece-art.js','legendary-animation.js','legendary-world.js'])vm.runInContext(fs.readFileSync(file,'utf8'),ctx,{filename:file});
const run=s=>vm.runInContext(s,ctx);
const atlas=await loadImage('assets/forest-atlas.webp');ctx.atlas=atlas;run('prepareForestAtlas(atlas)');assert.equal(run('atlasTrees.filter(Boolean).length'),4);
for(const [n,path,alpha,dims] of [['terrain','terrain-atlas',false,[48,48]],['buildings','building-atlas',true,[86,88]],['figures','figure-atlas',true,[46,52]],['hero','hero-atlas',true,[38,48]]]){ctx.tmpAtlas=await loadImage('assets/'+path+'.webp');run('decodeFinalAtlas('+JSON.stringify(n)+',tmpAtlas,'+alpha+','+JSON.stringify(dims)+')');assert.equal(run('finalAtlas.'+n+'.filter(Boolean).length'),4)}
for(const [n,path] of [['bosses','ascension-bosses'],['creatures','ascension-creatures']]){ctx.tmpAtlas=await loadImage('assets/'+path+'.webp');run('decodeAscAtlas45('+JSON.stringify(n)+',tmpAtlas)');assert.equal(run('ascSprites45.'+n+'.filter(Boolean).length'),6)}
for(const n of ['npcs','props']){ctx.tmpAtlas=await loadImage('assets/masterpiece-'+n+'.webp');run('decodeAtlas50('+JSON.stringify(n)+',tmpAtlas)');assert.equal(run('masterpieceSprites50.'+n+'.filter(Boolean).length'),6)}
for(const n of ['turn','action']){ctx.tmpAtlas=await loadImage('assets/legendary-'+n+'.webp');run('decodeAnimationAtlas51('+JSON.stringify(n)+',tmpAtlas)');assert.equal(run('animationAtlas51.'+n+'.filter(Boolean).length'),8)}
const liaArt=await loadImage('assets/legendary-lia.webp');assert.equal(liaArt.width,640);
assert.equal(run('JSON.stringify([[0,1],[1,1],[1,0],[1,-1],[0,-1],[-1,-1],[-1,0],[-1,1]].map(d=>direction51(...d)))'),'[0,1,2,3,4,5,6,7]');
for(const [n,count] of [["terrain",8],["landmarks",6],["furniture",8]]){ctx.tmpAtlas=await loadImage('assets/legendary-'+n+'.webp');run('decodeWorld52('+JSON.stringify(n)+',tmpAtlas)');assert.equal(run('worldArt52.'+n+'.filter(Boolean).length'),count)}
// Spatial collision index agrees with the legacy implementation at sample points.
assert.equal(run('Array.from({length:180},(_,i)=>{const x=hash(i,3)*5200,y=hash(i,9)*4000;return isBlocked(x,y,15)===blockedOriginal45(x,y,15)}).every(Boolean)'),true);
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
run('teleport(2570,700);interact()');assert.equal(run('state.quest'),5);
run('teleport(3020,2060);interact()');assert.equal(run('state.insideCave'),true);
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
// V45: story choices, dynamic encounters, tactical geometry and class resolve.
run('state.quest=20;state.water=8;refreshEvents45(true);readMemory45(memorySites[0])');assert.equal(get('dialoguePanel').hidden,false);get('dialogueChoices').children[0].click();assert.equal(run('journey45().memories.letter'),'return');get('dialogueChoices').children[0].click();
run('readMemory45(memorySites[3])');get('dialogueChoices').children[0].click();get('dialogueChoices').children[0].click();assert.equal(run('journey45().stats.memories'),2);
run('talkEvent45(journey45().events.items[0])');get('dialogueChoices').children[0].click();assert.equal(run('journey45().events.items[0].resolved'),true);assert.equal(run('journey45().stats.events'),1);
run('openJournal();track45("ledger")');assert.equal(run('objective45().id'),"ledger");run('closeModal("journalPanel");renderGame()');
assert.equal(run('hazardContains45({shape:"circle",x:0,y:0,r:50},10,0)'),true);
assert.equal(run('hazardContains45({shape:"ring",x:0,y:0,r:100,inner:30},10,0)'),false);
assert.equal(run('hazardContains45({shape:"line",x:0,y:0,angle:0,length:100,width:20},50,15)'),true);
assert.equal(run('hazardContains45({shape:"cone",x:0,y:0,angle:0,r:100,span:.6},-30,0)'),false);
run('enterInstance("vault");const keeper45=enemies.find(e=>e.type==="vaultKeeper");keeper45.dead=false;keeper45.hp=keeper45.maxHp;state.vault.opened=true;teleport(vaultBossPos.x-80,vaultBossPos.y);bossPattern(keeper45);renderGame()');assert.equal(run('ascCombat45.hazards.length'),4);
run('clearAscCombat45();keeper45.hp=keeper45.maxHp*.5;bossPattern(keeper45)');assert.equal(run('ascCombat45.hazards.every(h=>h.shape==="line")'),true);
run('clearAscCombat45();keeper45.hp=keeper45.maxHp*.2;bossPattern(keeper45)');assert.equal(run('ascCombat45.hazards[0].shape'),'cone');
run('clearAscCombat45();journey45().resolve=100;player.stamina=100;specialCooldown=0;useSpecialAbility()');assert.equal(run('journey45().stats.empowered'),1);assert.equal(run('journey45().resolve'),0);
run('saveGame(true);titleScreen();loadGame()');assert.equal(run('journey45().memories.letter'),'return');assert.equal(run('journey45().stats.empowered'),1);assert.equal(run('state.instance'),'vault');
run('leaveInstance();worldDay++;refreshEvents45()');assert.equal(run('journey45().events.day'),run('worldDay'));assert.equal(run('journey45().events.items.length'),3);
run('renderGame()');
// V50: concealed entry, checkpoint persistence, all waves, rewards and replay.
run('enterInstance("eclipse")');assert.equal(run('state.instance'),null);
run('revealEclipse50();enterInstance("eclipse");renderGame()');assert.equal(run('state.instance'),'eclipse');
run('startEclipse50();renderGame()');assert.equal(run('enemies.filter(e=>e.trial50&&!e.dead).length'),3);
run('for(const e of [...enemies])if(e.trial50)damageEnemy(e,99999)');assert.equal(run('master50().trial.round'),1);
run('saveGame(true);titleScreen();loadGame();renderGame()');assert.equal(run('state.instance'),'eclipse');assert.equal(run('master50().trial.round'),1);assert.equal(run('master50().trial.active'),false);
run('startEclipse50();for(const e of [...enemies])if(e.trial50)damageEnemy(e,99999);startEclipse50();for(const e of [...enemies])if(e.trial50)damageEnemy(e,99999)');assert.equal(run('master50().trial.round'),3);assert.equal(run('state.quest'),20);
run('claimEclipse50()');assert.equal(run('gearOwned("eclipseBlade")&&gearOwned("eclipseSeal")'),true);let rewardGold50=run('state.gold');run('claimEclipse50()');assert.equal(run('state.gold'),rewardGold50);assert.equal(run('master50().trial.clears'),1);
run('replayEclipse50();startEclipse50();leaveInstance()');assert.equal(run('master50().trial.active'),false);assert.equal(run('enemies.some(e=>e.trial50)'),false);
run('enterInstance("eclipse");player.stamina=100;player.dodgeCooldown=0;player.dirX=1;player.dirY=0;dodge();const oldX50=player.x;for(let i=0;i<16;i++)updateGame(.016)');assert.equal(run('player.x>oldX50+30'),true);
run('player.stamina=100;player.attackCooldown=.15;attack()');assert.equal(run('input50.buffer>0'),true);run('for(let i=0;i<16;i++)updateGame(.016)');assert.equal(run('master50().stats.attacks>0'),true);
run('leaveInstance();openJournal();closeModal("journalPanel");renderGame()');
console.log('PASS V50: 12 original sprites, secret gating, 3 challenge rounds, checkpoint reload, one-time rewards, replay, directional dodge and buffered attacks.');
// V51: eight distinct views, six weapon types, class/armor variations, all pose states and bounded cache.
run('resetMotion51();player.attackTimer=0;player.hurtTimer=0;player.dodgeTimer=0;combat.guard=0;input50.roll=null;motion51.legs=2;player.moving=true;movementInput.running=false');assert.equal(run('heroPose51()'),'walk');
run('movementInput.running=true;player.stamina=100');assert.equal(run('heroPose51()'),'run');
run('player.moving=false;motion51.legs=0;player.attackCooldown=0;player.stamina=100;attack()');assert.equal(run('heroPose51()'),'attack');
run('renderGame();motion51.attack=0;player.attackTimer=0;combat.guard=0;combat.guardCD=0;guard()');assert.equal(run('heroPose51()'),'guard');run('renderGame()');
run('combat.guard=0;motion51.hurt=0;player.dodgeCooldown=0;player.stamina=100;dodge()');assert.equal(run('heroPose51()'),'dodge');run('renderGame();input50.roll=null;player.dodgeTimer=0');
run('player.invulnerable=0;player.hp=player.maxHp;damagePlayer(5)');assert.equal(run('heroPose51()'),'hurt');run('renderGame();motion51.hurt=0;player.hurtTimer=0');
assert.equal(run('liaMood51("Obrigada por me ajudar")'),'relief');assert.equal(run('liaMood51("É muito perigoso, tenha cuidado")'),'concern');assert.equal(run('liaMood51("Sinto a despedida")'),'grief');
run('openDialogue({id:"lia",name:"Lia"},"Obrigada por sua bondade.")');assert.equal(get('npcPortrait').classList.contains('lia-relief'),true);run('closeDialogue()');
run('for(const armor of [null,"ironPlate","moonArmor","kingArmor"])for(const dir of [0,1,2,3,4,5,6,7])for(const k of ["warrior","mage","rogue"])for(let f=0;f<8;f++)dressedFrame51(k,"moss",armor,dir,"walk",f,"sword");');assert.ok(run('heroFrames51.size<=192'));
run('motion51.hurt=0;player.hurtTimer=0;player.hp=player.maxHp;for(const weapon of ["sword","dagger","axe","spear","bow","staff"]){ctx.save();heroWeapon51(ctx,weapon,0,.5,"warrior",false);ctx.restore()}renderGame()');
console.log('PASS V51: 8 directional views, 8 action poses, expressive Lia portraits, class/gear rendering, motion states and bounded sprite cache.');
// V52: every biome, four climates, five interiors, terrain blending, visual-only positioning.
const sample52=[["forest",1800,1396],["swamp",720,2150],["ruin",2570,700],["village",910,830],["grave",4180,640],["fort",4780,1230],["ash",4680,3540]];
run('settings.quality="auto";worldTime=12;weather="clear";player.invulnerable=100;');
for(const [biome,x,y] of sample52){run('teleport('+x+','+y+');renderGame()');assert.equal(run('biomeAt('+x+','+y+')'),biome);if(process.env.DARKWOOD_REGION_SCREENSHOTS)fs.writeFileSync(process.env.DARKWOOD_REGION_SCREENSHOTS+'/'+biome+'.png',get('gameCanvas').native.toBuffer('image/png'))}
assert.equal(run('chooseClimate52(.99,"forest")'),'storm');
run('teleport(riverX(1500)+90,1500);worldTime=19;weather="storm";weatherTimer=100;weather52.lightning=0;settings.motionReduced=false;for(let i=0;i<30;i++)updateWeather(.016);for(let i=0;i<35;i++)updateRain(.016);renderGame()');assert.equal(run('wet52()'),true);assert.ok(run('ambientParticles.length>0&&ambientParticles.length<=120'));assert.ok(run('weather52.flash>0'));
if(process.env.DARKWOOD_REGION_SCREENSHOTS)fs.writeFileSync(process.env.DARKWOOD_REGION_SCREENSHOTS+'/river-storm.png',get('gameCanvas').native.toBuffer('image/png'));
run('settings.motionReduced=true;weather52.lightning=0;weather52.flash=0;updateWeather(.016);updateRain(.016);renderGame()');assert.equal(run('weather52.flash'),0);assert.equal(run('ambientParticles.length'),0);
run('settings.motionReduced=false;settings.quality="low";renderGame();settings.quality="auto"');
for(const id of ['inn','forge','shrine','vault','eclipse']){run('enterInstance('+JSON.stringify(id)+');renderGame()');assert.equal(run('state.instance'),id);assert.equal(run('worldBlocked(rooms.'+id+'.x+5,rooms.'+id+'.y+5)'),true);if(process.env.DARKWOOD_REGION_SCREENSHOTS)fs.writeFileSync(process.env.DARKWOOD_REGION_SCREENSHOTS+'/'+id+'.png',get('gameCanvas').native.toBuffer('image/png'));run('leaveInstance()')}
run('state.dungeon="crypt";teleport(5020,490);renderGame();state.dungeon=null;teleport(1800,1396);weather="clear";worldTime=12;renderGame()');assert.ok(run('worldTiles52.size<=420&&worldProps52.size<=96'));
console.log('PASS V52: 22 new assets, biome rendering, weather/rain accessibility, five furnished interiors, crypt, bounded texture cache.');
console.log('Errors:',errors);assert.equal(errors.length,0);
if(process.env.DARKWOOD_SCREENSHOT)fs.writeFileSync(process.env.DARKWOOD_SCREENSHOT,get('gameCanvas').native.toBuffer('image/png'));
console.log('PASS: boot, original Canvas render, 21 story stages across 7 chapters, class, crafting/build, NPC, cave, boss, save/load, map, journal, death/respawn atlas, parry, slots, V17 migration, 210 frames, all four V35 atlases, interior collision, mount, fishing, equipment, enchantment, companion, vault boss, rune puzzle, rewards and interior save/load, V45 atlas, collision index, memory decisions, encounter renewal, tracking, tactical hazards and class resolve.');

})().catch(err=>{console.error(err);process.exit(1)});
