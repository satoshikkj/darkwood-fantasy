// DARKWOOD FANTASY — FINAL EDITION | V26–V35
// Persistent adventure expansion: interiors, companion, gear, mount/fishing, quests,
// accessibility, player feedback and difficulty. Existing V17/V25 saves remain readable.
"use strict";
const FINAL_SURFACE={width:5200,height:4000},FINAL_WIDTH=6700;
const rooms={
 inn:{name:"Hospedaria da Última Chama",x:5460,y:200,w:14,h:10,tile:44,safe:true,door:{x:6,y:8},entrance:{x:980,y:855},npc:"innkeeper"},
 forge:{name:"Forja de Cinzabruma",x:5460,y:820,w:14,h:10,tile:44,safe:true,door:{x:6,y:8},entrance:{x:810,y:855},npc:"smith"},
 shrine:{name:"Capela da Memória",x:5460,y:1440,w:14,h:10,tile:44,safe:true,door:{x:6,y:8},entrance:{x:3980,y:3290},npc:"priest"},
 vault:{name:"Cofre das Raízes",x:5400,y:2250,w:26,h:23,tile:40,safe:false,door:{x:2,y:20},entrance:{x:4280,y:715},gate:true}
};
function roomPos(r,x,y){return {x:r.x+(x+.5)*r.tile,y:r.y+(y+.5)*r.tile}}
const interiorNPCs=[
 {id:"innkeeper",name:"Mara, a hospedeira",kind:"lia",portrait:"lia",room:"inn",...roomPos(rooms.inn,7,3)},
 {id:"smith",name:"Bram, o ferreiro",kind:"merchant",portrait:"orun",room:"forge",...roomPos(rooms.forge,7,3)},
 {id:"priest",name:"Ayla, guardiã das memórias",kind:"elder",portrait:"maelis",room:"shrine",...roomPos(rooms.shrine,7,3)}
];
const entryProps=[
 {id:"inn-entry",name:"Entrar na hospedaria",kind:"inn",room:"inn",...rooms.inn.entrance},
 {id:"forge-entry",name:"Entrar na forja",kind:"forge",room:"forge",...rooms.forge.entrance},
 {id:"shrine-entry",name:"Entrar na capela",kind:"shrine",room:"shrine",...rooms.shrine.entrance},
 {id:"vault-entry",name:"Cofre das Raízes",kind:"vault",room:"vault",...rooms.vault.entrance},
 {id:"fish-yard",name:"Pescar no rio",kind:"fish",x:riverX(1060)+69,y:1100},
 {id:"fish-swamp",name:"Pescar no remanso",kind:"fish",x:riverX(1810)+66,y:1850}
];
const vaultRunes=[
 {id:"sun",name:"Runa do Sol",...roomPos(rooms.vault,3,4)},
 {id:"root",name:"Runa da Raiz",...roomPos(rooms.vault,8,4)},
 {id:"moon",name:"Runa da Lua",...roomPos(rooms.vault,3,12)}
];
const vaultOrder=["sun","root","moon"],vaultChest=roomPos(rooms.vault,22,5),vaultGate=roomPos(rooms.vault,13,11);
const vaultLore=roomPos(rooms.vault,7,15),vaultBossPos=roomPos(rooms.vault,20,10);
const gearCatalog={
 rustSword:{name:"Espada de viajante",slot:"weapon",rarity:"Comum",type:"sword",damage:12,range:86,cooldown:.46,stamina:13,price:12},
 hunterKnife:{name:"Adaga de caça",slot:"weapon",rarity:"Comum",type:"dagger",damage:9,range:64,cooldown:.27,stamina:8,price:10},
 woodBow:{name:"Arco de teixo",slot:"weapon",rarity:"Incomum",type:"bow",damage:15,range:290,cooldown:.53,stamina:14,price:25},
 ironAxe:{name:"Machado de Ferrovelho",slot:"weapon",rarity:"Incomum",type:"axe",damage:24,range:95,cooldown:.69,stamina:20,price:34},
 silverSpear:{name:"Lança de prata",slot:"weapon",rarity:"Raro",type:"spear",damage:28,range:135,cooldown:.57,stamina:17,price:52},
 moonStaff:{name:"Cajado lunar",slot:"weapon",rarity:"Épico",type:"staff",damage:38,range:300,cooldown:.59,stamina:17,price:75},
 veilBlade:{name:"Lâmina do Arauto",slot:"weapon",rarity:"Lendário",type:"sword",damage:46,range:104,cooldown:.43,stamina:16,price:120},
 rootfang:{name:"Presas da Raiz Eterna",slot:"weapon",rarity:"Mítico",type:"dagger",damage:51,range:82,cooldown:.31,stamina:12,price:180},
 leatherVest:{name:"Colete de couro",slot:"armor",rarity:"Comum",def:8,price:18},
 rangerMail:{name:"Cota do peregrino",slot:"armor",rarity:"Incomum",def:15,price:30},
 ironPlate:{name:"Placas de Ferrovelho",slot:"armor",rarity:"Raro",def:22,price:54},
 moonArmor:{name:"Manto da lua",slot:"armor",rarity:"Épico",def:29,price:90},
 kingArmor:{name:"Armadura do Véu",slot:"armor",rarity:"Lendário",def:35,price:140},
 amberCharm:{name:"Pingente Âmbar",slot:"accessory",rarity:"Incomum",staminaRegen:3,price:25},
 foxRing:{name:"Anel da raposa",slot:"accessory",rarity:"Raro",speed:.07,price:45},
 moonCharm:{name:"Talismã lunar",slot:"accessory",rarity:"Épico",heal:.6,price:70},
 crownCharm:{name:"Sigilo da Coroa",slot:"accessory",rarity:"Lendário",speed:.10,staminaRegen:4,price:110}
};
const rarityColors={Comum:"#aaa99d",Incomum:"#86b595",Raro:"#82b6d4",Épico:"#bfa1df",Lendário:"#e4bd72",Mítico:"#ed839d"};
const enchantCatalog={ember:{name:"Brasa",desc:"Dano e queimadura.",damage:9,effect:"burn",cost:3},frost:{name:"Gelo",desc:"Reduz velocidade do alvo.",damage:5,effect:"frost",cost:3},venom:{name:"Veneno",desc:"Dano ao longo do tempo.",damage:4,effect:"bleed",cost:3}};
const state25=newState;
newState=function(seed){
 const a=state25(seed);return Object.assign(a,{gearBag:[],gear:{weapon:null,armor:null,accessory:null},enchantments:{},relationships:{lia:{trust:0,meetings:0,helped:false},mara:{trust:0},bram:{trust:0},ayla:{trust:0}},companion:null,fish:0,mountOwned:false,mounted:false,instance:null,returnPos:null,vault:{progress:0,opened:false,claimed:false},finalQuests:{},tutorialSeen:false,worldEvents:[],spiritFragments:0,lootHistory:[]})
};
const generate25=generateRebirthWorld;
generateRebirthWorld=function(){generate25();world.width=FINAL_WIDTH;world.height=FINAL_SURFACE.height};
const bossDefinition={name:"Guardião das Raízes",unlock:0,advance:0,x:vaultBossPos.x,y:vaultBossPos.y,rel:"rootHeart"};
enemyTypes.vaultKeeper={hp:650,speed:60,damage:25,range:63,detect:265,xp:240,gold:85};
eliteDetails.vaultKeeper=bossDefinition;relicCatalog.rootHeart={name:"Coração da Raiz",rarity:"Mítico",desc:"Antiga força viva; +8 dano em combate.",kind:"power"};
enemyLabels.vaultKeeper=["Guardião das Raízes","Protetor do cofre ancestral. Só desperta depois que as runas são reunidas."];
const init25=initializeEnemies;
initializeEnemies=function(){
 if(enemies.length)return;init25();for(const e of enemies)if(e.type==="vaultKeeper")e.instance="vault";
 for(const [i,p]of [[0,[4,8]],[1,[8,7]],[2,[5,16]],[3,[10,18]],[4,[17,7]],[5,[20,16]]]){
  const q=roomPos(rooms.vault,...p);const e=enemyAt(i%2?"shade":"knight",q.x,q.y,"vault-guard-"+i);e.instance="vault";enemies.push(e)
 }
};
function instanceRoom(){return state?.instance?rooms[state.instance]:null}
function roomCell(r,x,y){return {col:Math.floor((x-r.x)/r.tile),row:Math.floor((y-r.y)/r.tile)}}
function roomWall(r,col,row){
 if(col<0||row<0||col>=r.w||row>=r.h||col===0||row===0||col===r.w-1||row===r.h-1)return true;
 if(r.gate&&col===13){if(row>=10&&row<=12)return !state.vault.opened;return true}
 if(!r.gate&&row===2&&((col>=2&&col<=4)||(col>=9&&col<=11)))return true;
 return false
}
const blocked25=worldBlocked;
worldBlocked=function(x,y,rad=13){
 const r=instanceRoom();if(r){
  for(const [dx,dy]of [[0,0],[rad*.75,0],[-rad*.75,0],[0,rad*.75],[0,-rad*.75]]){const c=roomCell(r,x+dx,y+dy);if(roomWall(r,c.col,c.row))return true}
  return false
 }
 if(x>FINAL_SURFACE.width-rad)return true;return blocked25(x,y,rad)
};
collidesWithWorld=worldBlocked;
const canSee25=canSeeEnemy;
canSeeEnemy=function(e){if(state.instance)return e.instance===state.instance&&(e.type!=="vaultKeeper"||state.vault.opened);if(e.instance)return false;return canSee25(e)};
const safe25=isSafe;
isSafe=function(){return state.instance?!!rooms[state.instance].safe:safe25()};
function leaveInstance(){
 const old=state.instance;if(!old)return;const ret=state.returnPos||rooms[old].entrance;state.instance=null;state.returnPos=null;combat.hazards=[];projectiles.length=0;teleport(ret.x,ret.y+26);showMessage("Você retornou à superfície.");saveGame(true)
}
function enterInstance(id){
 const r=rooms[id];if(!r)return;
 if(id==="vault"&&state.quest<9){showMessage("O Cofre requer a passagem pelo Jardim dos Sepultados.");return}
 state.mounted=false;state.returnPos={x:r.entrance.x,y:r.entrance.y};state.instance=id;combat.hazards=[];projectiles.length=0;const dest=roomPos(r,r.door.x,r.door.y-1);teleport(dest.x,dest.y);if(state.companion){state.companion.x=player.x-33;state.companion.y=player.y+24}showMessage(r.name);saveGame(true)
}
function solveRune(id){
 if(state.vault.opened){showMessage("O portão está aberto.");return}
 const expected=vaultOrder[state.vault.progress];
 if(id!==expected){state.vault.progress=0;soundEffect("hit");showMessage("A sequência se desfez. Leia a inscrição e tente novamente.");return}
 state.vault.progress++;soundEffect("skill");showMessage("Runa reconhecida · "+state.vault.progress+"/3");
 if(state.vault.progress===3){state.vault.opened=true;createLevelUpParticles();showMessage("O portão das raízes se abriu!");saveGame(true)}
}
function claimVault(){
 const boss=enemies.find(e=>e.type==="vaultKeeper");if(!boss?.dead){showMessage("O Guardião ainda protege o baú.");return}if(state.vault.claimed){showMessage("O cofre já foi aberto.");return}
 state.vault.claimed=true;addGear("rootfang");state.gold+=85;state.spiritFragments+=4;awardRelic("rootHeart");achievement("vault");addXP(200);saveGame(true);showMessage("Tesouro mítico encontrado!")
}
const interactions25=interactions;
interactions=function(){
 if(state.instance){
  const r=rooms[state.instance],items=[{id:"room-exit",name:"Sair",...roomPos(r,r.door.x,r.door.y),action:leaveInstance}];
  for(const n of interiorNPCs.filter(n=>n.room===state.instance))items.push({...n,action:()=>talkInterior(n)});
  if(state.instance==="vault"){
    for(const v of vaultRunes)items.push({...v,action:()=>solveRune(v.id)});
    items.push({name:"Inscrição antiga",...vaultLore,action:()=>openDialogue({name:"Inscrição nas raízes",portrait:"echo"},"O SOL desperta a semente. A RAIZ sustenta o tronco. A LUA vela pelo seu descanso. Siga a ordem da vida para abrir o portão.")});
    items.push({name:"Baú das raízes",...vaultChest,action:claimVault})
  }
  return items
 }
 const surface=interactions25().filter(it=>!(state.companion&&it.id==="lia"));if(state.companion){const c=state.companion;surface.push({id:"lia-companion",name:"Conversar com Lia",x:c.x,y:c.y,action:()=>talk(npcs.find(n=>n.id==="lia"))})}return surface.concat(entryProps.filter(p=>distance(player,p)<95).map(p=>({...p,action:()=>p.room?enterInstance(p.room):openFishing()})))
};
// Companions and social memory. Keep campaign conversations intact and append options only after gates.
function relationship(id){return state.relationships[id]||(state.relationships[id]={trust:0,meetings:0,helped:false})}
function meet(id){const r=relationship(id);r.meetings=(r.meetings||0)+1;if(r.meetings===1)r.trust+=5;return r}
function companionStatus(){const c=state.companion;return c?c.hp<=0?"Ferida":c.mode==="wait"?"Aguardando":c.mode==="defend"?"Protegendo":"Seguindo":"Sem companheiro"}
function recruitLia(){
 const r=relationship("lia");if(state.quest<7){showMessage("Conclua a primeira parte da história de Lia.");return}if(r.trust<20){showMessage("Lia ainda precisa confiar em você.");return}
 state.companion={id:"lia",name:"Lia",kind:"lia",mode:"follow",hp:100,maxHp:100,x:player.x+30,y:player.y+25,cooldown:0,dirX:0,dirY:1,moving:false};closeDialogue();saveGame(true);showMessage("Lia agora acompanha sua jornada.")
}
function helpLia(){
 const r=relationship("lia");if(r.helped)return showMessage("Lia já se lembra da sua ajuda.");
 if(state.herbs<2)return showMessage("Você precisa de 2 ervas. Colete cogumelos e explore a mata.");
 state.herbs-=2;r.helped=true;r.trust+=25;addXP(45);saveGame(true);closeDialogue();showMessage("Lia se lembrou da sua bondade. Confiança aumentada.")
}
const openDialogue25=openDialogue;
openDialogue=function(npc,description,choices=[]){
 if(npc.id==="lia"&&state.quest>=3&&state.quest!==6){
  const r=relationship("lia");const extra=[];
  if(!r.helped)extra.push(["Entregar 2 ervas para Lia",helpLia]);
  if(!state.companion&&state.quest>=7&&r.trust>=20)extra.push(["Convidar Lia para viajar",recruitLia]);
  if(state.companion)extra.push(["Conversar sobre a jornada",()=>{r.trust=Math.min(100,r.trust+1);openDialogue25(npc,r.trust>=45?"Você me mostrou que a floresta ainda tem espaço para bondade. Vou lembrar de cada decisão que tomamos.":"Eu ainda sonho com as primeiras noites da névoa. Ter alguém ao lado torna a estrada menos solitária.",[["Voltar",()=>talk(npc)]])}]);
  choices=choices.concat(extra)
 }
 openDialogue25(npc,description,choices)
};
const talk25=talk;
talk=function(npc){if(npc.id==="lia")meet("lia");talk25(npc)};
function commandCompanion(mode){
 const c=state.companion;if(!c)return showMessage("Convide Lia depois de ganhar sua confiança.");
 c.mode=mode;if(mode==="dismiss"){state.companion=null;showMessage("Lia retornou à clareira.")}else showMessage("Lia: "+companionStatus());closeModal("adventurePanel");saveGame(true)
}
function companionUpdate(dt){
 const c=state.companion;if(!c)return;
 if(c.hp<=0){if(isSafe()){c.hp=Math.min(c.maxHp,c.hp+dt*15);if(c.hp>1)c.mode="follow"}else return}
 c.cooldown=Math.max(0,(c.cooldown||0)-dt);if(isSafe())c.hp=Math.min(c.maxHp,c.hp+dt*2.5);
 const playerDist=distance(c,player);if(playerDist>275&&c.mode!=="wait"){const p={x:player.x-33,y:player.y+25};if(!worldBlocked(p.x,p.y,10)){c.x=p.x;c.y=p.y}}
 const foe=enemies.filter(e=>!e.dead&&canSeeEnemy(e)&&distance(e,player)<150).sort((a,b)=>distance(a,c)-distance(b,c))[0];
 let tx=player.x-player.dirX*42,ty=player.y-player.dirY*42;
 if(c.mode!=="wait"&&foe&&c.mode!=="follow"||c.mode==="follow"&&foe&&playerDist<130){tx=foe.x;ty=foe.y}
 const d=Math.hypot(tx-c.x,ty-c.y);c.moving=c.mode!=="wait"&&d>(foe?38:35);
 if(c.moving){c.dirX=(tx-c.x)/d;c.dirY=(ty-c.y)/d;const speed=Math.min(160,d*3);let nx=c.x+c.dirX*speed*dt,ny=c.y+c.dirY*speed*dt;if(!worldBlocked(nx,c.y,10))c.x=nx;if(!worldBlocked(c.x,ny,10))c.y=ny}
 if(foe&&c.mode!=="wait"&&distance(c,foe)<75&&c.cooldown<=0){c.cooldown=.95;c.attackTimer=.25;const trust=relationship("lia").trust;damageEnemy(foe,13+Math.round(trust*.14));if(foe.attackTimer>0&&distance(foe,c)<foe.attackRange+10){c.hp=Math.max(0,c.hp-foe.damage*.7);if(c.hp===0)showMessage("Lia se feriu. Descanse com ela em um local seguro.")}}
 c.attackTimer=Math.max(0,(c.attackTimer||0)-dt);show("companionHud");setText("companionName","Lia · "+relationship("lia").trust+"% confiança");setText("companionMode",companionStatus());setWidth("companionLife",c.hp/c.maxHp*100)
}
// Item progression, equipment, rarity and enchantments.
function gearOwned(id){return state.gearBag.includes(id)}
function addGear(id){
 if(!gearCatalog[id])return false;if(gearOwned(id)){state.gold+=Math.floor(gearCatalog[id].price/3);return false}
 state.gearBag.push(id);state.lootHistory.push(id);if(state.lootHistory.length>15)state.lootHistory.shift();
 showMessage(gearCatalog[id].rarity.toUpperCase()+" · "+gearCatalog[id].name);soundEffect("level");achievement("collector");return true
}
function equipGear(id){const g=gearCatalog[id];if(!g||!gearOwned(id))return;state.gear[g.slot]=id;showMessage("Equipado: "+g.name);soundEffect("craft");renderArmory();updateHUD();saveGame(true)}
function activeGear(slot="weapon"){return gearCatalog[state.gear?.[slot]]||null}
function gearStat(g){if(g.slot==="weapon")return "Dano +"+g.damage+" · Alcance "+g.range+" · Vigor "+g.stamina;if(g.slot==="armor")return "Absorção "+g.def+"%";return [g.speed?("Velocidade +"+Math.round(g.speed*100)+"%"):"",g.staminaRegen?"Vigor +"+g.staminaRegen+"/s":"",g.heal?"Recuperação em refúgios":""].filter(Boolean).join(" · ")}
function buyGear(id){const g=gearCatalog[id];if(!g||gearOwned(id))return showMessage("Você já possui este item.");if(state.gold<g.price)return showMessage("Ouro insuficiente.");state.gold-=g.price;addGear(id);updateHUD();saveGame(true);talkInterior(interiorNPCs.find(n=>n.id==="smith"))}
function enchantGear(kind){
 const id=state.gear.weapon,c=enchantCatalog[kind];if(!id)return showMessage("Equipe uma arma no Arsenal.");if(!c||resources.strange<c.cost||state.gold<12)return showMessage("Precisa de 3 essências e 12 ouro.");
 resources.strange-=c.cost;state.gold-=12;state.enchantments[id]=kind;updateHUD();soundEffect("craft");saveGame(true);showMessage(gearCatalog[id].name+" recebeu "+c.name+".");closeDialogue()
}
function forgeMenu(n){
 openDialogue(n,"Aço, prata e magia. Uma arma bem trabalhada vale mais que uma centena de promessas. Ouro: "+state.gold+".",[
 ...["rustSword","hunterKnife","woodBow","ironAxe","silverSpear","leatherVest","rangerMail","ironPlate","amberCharm","foxRing"].filter(id=>!gearOwned(id)).slice(0,6).map(id=>[gearCatalog[id].name+" — "+gearCatalog[id].price+" ouro",()=>buyGear(id)]),
 ["Reparar os sinos — 4 ferro (missão)",()=>{if(state.finalQuests.bram)return showMessage("Os sinos já foram restaurados.");if(state.iron<4)return showMessage("Bram precisa de 4 ferro.");state.iron-=4;state.finalQuests.bram=true;relationship("bram").trust+=30;state.gold+=35;addGear("foxRing");addXP(100);closeDialogue();saveGame(true);showMessage("Os sinos de Cinzabruma voltarão a tocar.")}],
 ["Ver arsenal",()=>{closeDialogue();renderArmory();openModal("armoryPanel")}],
 ["Encantar arma",()=>openDialogue(n,"Escolha um encantamento. Custo: 3 essências e 12 ouro.",Object.entries(enchantCatalog).map(([id,g])=>[g.name+" — "+g.desc,()=>enchantGear(id)]))]
 ]);
}
function talkInterior(n){
 if(n.id==="smith"){meet("bram");forgeMenu(n);return}
 if(n.id==="innkeeper"){meet("mara");openDialogue(n,"A última chama nunca se apaga. Descanse, converse e siga quando estiver pronto.",[
 ["Descansar — 5 ouro",()=>{if(state.gold<5)return showMessage("Ouro insuficiente.");state.gold-=5;player.hp=player.maxHp;player.stamina=player.maxStamina;survival.hunger=Math.min(100,survival.hunger+25);survival.thirst=Math.min(100,survival.thirst+25);if(state.companion)state.companion.hp=state.companion.maxHp;worldDay++;worldTime=8;closeDialogue();saveGame(true);showMessage("Você descansou na hospedaria.")}],
 ["Comprar montaria — 65 ouro",()=>{if(state.mountOwned)return showMessage("Você já possui uma montaria.");if(state.gold<65)return showMessage("Ouro insuficiente.");state.gold-=65;state.mountOwned=true;achievement("rider");saveGame(true);closeDialogue();showMessage("Montaria adquirida! Use Ações para montar.")}],
 ["Entregar 3 peixes (missão)",()=>{if(state.finalQuests.mara)return showMessage("Você já ajudou a hospedaria.");if(state.fish<3)return showMessage("Pesque três peixes antes de voltar.");state.fish-=3;state.gold+=30;addXP(100);state.finalQuests.mara=true;relationship("mara").trust+=25;addGear("amberCharm");closeDialogue();saveGame(true);showMessage("Mara agradece sua ajuda.")}],
 ["Conversar",()=>openDialogue25(n,"Meu pai costumava dizer que cada pessoa que entra aqui traz o peso de uma história. A sua ainda está sendo escrita.",[])]
 ]);return}
 if(n.id==="priest"){meet("ayla");openDialogue(n,"A Memória do Véu ecoa nesse lugar. Nas cinzas dos antigos, ainda encontramos sinais de esperança.",[
 ["Entregar 4 essências (missão)",()=>{if(state.finalQuests.ayla)return showMessage("A missão já foi concluída.");if(resources.strange<4)return showMessage("Precisa de 4 essências.");resources.strange-=4;state.gold+=35;addGear("moonCharm");state.finalQuests.ayla=true;relationship("ayla").trust+=30;addXP(120);closeDialogue();saveGame(true)}],
 ["Ouvir a lenda do cofre",()=>openDialogue25(n,"Dizem que o Cofre das Raízes só se abre à sequência do Sol, da Raiz e da Lua. Seu guardião carrega uma relíquia mítica.",[])]
 ])}
}
const defeat25=defeatEnemy;
defeatEnemy=function(e){
 if(e.dead)return;defeat25(e);
 if(e.type==="boss")addGear("silverSpear");else if(e.type==="sentinel")addGear("ironPlate");else if(e.type==="vigil"){addGear("moonStaff");addGear("moonArmor")}else if(e.type==="herald")addGear("veilBlade");else if(e.type==="veilKing"){addGear("kingArmor");addGear("crownCharm")}else if(e.type==="vaultKeeper"){state.spiritFragments+=2;achievement("vaultBoss")}
 else if(Math.random()<.16){const ids={goblin:"rustSword",wolf:"hunterKnife",forestCreature:"leatherVest",wraith:"woodBow",shade:"rangerMail",knight:"ironAxe"};if(ids[e.type])addGear(ids[e.type])}
 if(Math.random()<.12)state.spiritFragments++;
 if(e.elite||e.type==="boss")saveGame(true);
};
let gearTab="weapon";
function renderArmory(){
 const list=$("gearList");list.replaceChildren();$("gearSummary").replaceChildren();
 for(const [slot,label]of [["weapon","Arma"],["armor","Armadura"],["accessory","Acessório"]]){const item=activeGear(slot);let d=document.createElement("div");d.className="gear-equipped";let small=document.createElement("small"),strong=document.createElement("strong");small.textContent=label;strong.textContent=item?.name||"Vazio";if(item)strong.style.color=rarityColors[item.rarity];d.append(small,strong);$("gearSummary").append(d)}
 document.querySelectorAll("[data-gear]").forEach(b=>b.classList.toggle("active",b.dataset.gear===gearTab));
 const available=state.gearBag.filter(id=>gearCatalog[id]?.slot===gearTab);
 if(!available.length){list.append(codexCard("Sem equipamento","Compre itens na Forja de Cinzabruma ou derrote inimigos para encontrar saque."));return}
 for(const id of available){const g=gearCatalog[id];let el=document.createElement("div");el.className="gear-item";el.style.borderLeftColor=rarityColors[g.rarity];let body=document.createElement("div"),h=document.createElement("strong"),rar=document.createElement("small"),stats=document.createElement("p");h.textContent=g.name;rar.textContent=g.rarity;rar.style.color=rarityColors[g.rarity];const enchant=state.enchantments[id];stats.textContent=gearStat(g)+(enchant?" · "+enchantCatalog[enchant]?.name:"");body.append(h,rar,stats);let b=document.createElement("button");b.className="secondary-button";b.textContent=state.gear[g.slot]===id?"Equipado":"Equipar";b.disabled=state.gear[g.slot]===id;b.onclick=()=>equipGear(id);el.append(body,b);list.append(el)}
}
// Combat feedback and weapon-specific attacks.
const relicPower25=relicPower;relicPower=function(){return state.equipped==="rootHeart"?8:relicPower25()};
const attack25=attack,damageE25=damageEnemy,damageP25=damagePlayer,special25=useSpecialAbility;
let finalCombat={swing:0,kind:"sword",angle:0,feedback:0,toasts:[],fx:[],frostTick:0};
function currentDifficulty(){return settings.difficulty||"normal"}
function weaponType(){return activeGear()?.type||(player.classId==="mage"?"staff":"sword")}
function pushFX(x,y,color,size=12){finalCombat.fx.push({x,y,color,size,life:.32})}
function attackWithGear(g){
 if(!activePlay()||player.attackCooldown>0)return;
 if(player.stamina<g.stamina){showMessage("Vigor insuficiente.");return}
 state.mounted=false;combat.combo=combat.comboTime>0?Math.min(3,combat.combo+1):1;combat.comboTime=1.12;
 player.stamina-=g.stamina;player.attackCooldown=g.cooldown*(combat.combo===3?.89:1);player.attackTimer=.23;finalCombat.swing=.23;finalCombat.kind=g.type;const angle=Math.atan2(player.dirY,player.dirX);finalCombat.angle=angle;
 const enchant=enchantCatalog[state.enchantments[state.gear.weapon]],damage=18+g.damage+(player.damageBonus||0)+state.talents.force*5+(enchant?.damage||0);
 if(settings.shake)camera.shake=g.type==="axe"?6:3;soundEffect("attack");
 if(["bow","staff"].includes(g.type)){projectiles.push({x:player.x,y:player.y,dx:Math.cos(angle),dy:Math.sin(angle),life:g.range/410,damage,enchantment:enchant?.effect});pushFX(player.x,player.y-10,g.type==="staff"?"#d4b3f6":"#d9ce9d");return}
 for(const e of enemies){if(e.dead||!canSeeEnemy(e))continue;const d=distance(player,e),dot=((e.x-player.x)*player.dirX+(e.y-player.y)*player.dirY)/(d||1);if(d<g.range&&dot>(g.type==="axe"?-.18:g.type==="spear"?.68:.02)){if(enchant){e.effect=enchant.effect;e.effectTime=3;e.effectTick=.6;}damageEnemy(e,damage);if(g.type==="axe")moveEnemy(e,player.dirX*20,player.dirY*20)}}
}
attack=function(){const gear=activeGear();if(gear)return attackWithGear(gear);let before=player.attackCooldown;attack25();if(before<=0&&player.attackCooldown>0){finalCombat.swing=.23;finalCombat.kind=weaponType();finalCombat.angle=Math.atan2(player.dirY,player.dirX);state.mounted=false}};
useSpecialAbility=function(){const before=specialCooldown;special25();if(before<=0&&specialCooldown>0){pushFX(player.x,player.y,player.classId==="mage"?"#b491e8":"#e1be85",52);state.mounted=false}};
damageEnemy=function(e,n){if(e?.dead)return;const difficulty=currentDifficulty();damageE25(e,Math.max(1,n*(difficulty==="story"?1.25:difficulty==="veteran"?.86:1)));if(e)pushFX(e.x,e.y-13,"#e6c99a",18)};
damagePlayer=function(n,e){const before=player.hp,armor=activeGear("armor"),factor=currentDifficulty()==="story"?.72:currentDifficulty()==="veteran"?1.25:1;damageP25(n*factor*(1-(armor?.def||0)/100),e);if(player.hp<before){state.mounted=false;finalCombat.feedback=.2;pushFX(player.x,player.y-12,"#d26c72",18)}};
const enemyUpdate25=updateEnemies;
updateEnemies=function(dt){
 // Preserve original movement and attack patterns; temporary frost slows affected enemies.
 const chilled=[];for(const e of enemies)if(e.effect==="frost"&&e.effectTime>0&&!e.dead){chilled.push([e,e.speed]);e.speed*=.55}
 try{enemyUpdate25(dt)}finally{for(const [e,s]of chilled)e.speed=s}
};
const damageBeforeProjectile=damageEnemy;
// Old projectile update reads damage and target; detect enchant hit with projectile position before base step.
function enchantProjectiles(dt){for(const p of projectiles){if(!p.enchantment||p.life<=0)continue;for(const e of enemies)if(!e.dead&&canSeeEnemy(e)&&Math.hypot(p.x+p.dx*410*dt-e.x,p.y+p.dy*410*dt-e.y)<(e.elite?32:21)){e.effect=p.enchantment;e.effectTime=3;e.effectTick=.7;break}}}
// Fishing and mount mechanics.
let fishing={active:false,start:0,frame:null};
function openFishing(){if(!activePlay())return;openModal("fishingPanel");fishing.active=false;$("fishCast").disabled=false;$("fishReel").disabled=true;setText("fishStatus","Lance a linha e recolha quando a marca estiver na área dourada.");}
function fishLoop(now){if(!fishing.active||!opened("fishingPanel"))return;const t=((now-fishing.start)/1700)%1;$("fishNeedle").style.left=(t*100)+"%";fishing.frame=requestAnimationFrame(fishLoop)}
function castFishing(){if(fishing.active)return;fishing.active=true;fishing.start=performance.now();$("fishCast").disabled=true;$("fishReel").disabled=false;setText("fishStatus","A água se move. Recolha no momento certo!");fishing.frame=requestAnimationFrame(fishLoop)}
function finishFishing(t){
 if(!fishing.active)return;const phase=Number.isFinite(t)?t:((performance.now()-fishing.start)/1700)%1;stopFishing();if(phase>=.61&&phase<=.85){state.fish++;addXP(12);soundEffect("collect");setText("fishStatus","Você pescou um peixe! Total: "+state.fish);achievement("angler");saveGame(true)}else{setText("fishStatus","O peixe escapou. Tente novamente.");soundEffect("hit")}
}
function stopFishing(){fishing.active=false;if(fishing.frame!==null)cancelAnimationFrame(fishing.frame);fishing.frame=null;$("fishCast").disabled=false;$("fishReel").disabled=true;$("fishNeedle").style.left="0%"}
function toggleMount(){
 if(!state.mountOwned)return showMessage("Compre uma montaria na hospedaria.");
 if(state.instance||state.dungeon||state.insideCave)return showMessage("A montaria aguarda na superfície.");
 if(enemies.some(e=>!e.dead&&canSeeEnemy(e)&&distance(e,player)<130))return showMessage("Perigo próximo: não é possível montar.");
 state.mounted=!state.mounted;soundEffect("collect");showMessage(state.mounted?"Você montou. Movimento +35%.":"Você desmontou.");if(opened("adventurePanel"))renderAdventure();
}
const move25=updatePlayerMovement;
updatePlayerMovement=function(dt){const original=player.speedMultiplier;const g=activeGear("accessory");player.speedMultiplier=original*(state.mounted?1.35:1)*(1+(g?.speed||0));try{move25(dt)}finally{player.speedMultiplier=original}};
const eat25=eatFood;
eatFood=function(){if((activePlay()||inventoryOpen)&&state.fish>0&&survival.hunger<90){state.fish--;survival.hunger=Math.min(100,survival.hunger+38);player.hp=Math.min(player.maxHp,player.hp+5);updateHUD();showMessage("Peixe consumido. +38 fome.");soundEffect("collect")}else eat25()};
eatMushroom=eatFood;
Object.assign(achievements,{vault:["Guardião do baú","Abra o Cofre das Raízes."],vaultBoss:["As raízes cedem","Derrote o Guardião das Raízes."],angler:["Pescador da névoa","Pesque seu primeiro peixe."],rider:["Estrada sem fim","Compre uma montaria."],collector:["Arsenal do viajante","Encontre seu primeiro equipamento."]});
const inventory25=updateInventoryUI;
updateInventoryUI=function(){inventory25();if(state)setText("finalSupplies","Peixes "+state.fish+" · Fragmentos "+state.spiritFragments+" · Armas/armaduras "+state.gearBag.length)};
function renderAdventure(){
 const list=$("adventureGrid");list.replaceChildren();
 list.append(cardButton("Arsenal","Equipe armas, armaduras e acessórios.",()=>{closeModal("adventurePanel");renderArmory();openModal("armoryPanel")}),cardButton(state.mounted?"Desmontar":"Montaria",state.mountOwned?"Viaje mais rápido.":"Compre na hospedaria.",()=>toggleMount()),cardButton("Lia: seguir","Companheira acompanha e ajuda.",()=>commandCompanion("follow"),!state.companion),cardButton("Lia: defender","Enfrenta ameaças próximas.",()=>commandCompanion("defend"),!state.companion),cardButton("Lia: aguardar","Permanece onde está.",()=>commandCompanion("wait"),!state.companion),cardButton("Lia: despedir","Acompanhará a clareira novamente.",()=>commandCompanion("dismiss"),!state.companion),cardButton("Guia rápido","Controles, exploração e sobrevivência.",()=>{closeModal("adventurePanel");openModal("tutorialPanel")}));
 setText("adventureStatus","Companheiro: "+companionStatus()+" · Confiança de Lia "+relationship("lia").trust+" · Montaria: "+(state.mountOwned?"adquirida":"não adquirida")+" · Peixes "+state.fish)
}
function openAdventure(){if(!activePlay())return;renderAdventure();openModal("adventurePanel")}
const journal25=renderJournal;
renderJournal=function(){journal25();let sec=$("sideJourney");if(!sec)return;sec.replaceChildren();for(const [done,name,desc] of [
 [relationship("lia").helped,"A promessa de Lia","Entregue 2 ervas a Lia na Clareira. Convide-a após o primeiro capítulo."],
 [state.finalQuests.mara,"A última chama","Leve 3 peixes à hospedeira em Cinzabruma."],
 [state.finalQuests.bram,"Os sinos de Cinzabruma","Entregue 4 ferro ao ferreiro."],
 [state.finalQuests.ayla,"Memórias em cinzas","Leve 4 essências à guardiã da capela."],
 [state.vault.claimed,"O Cofre das Raízes","Descubra o segredo no Jardim dos Sepultados."],
 ])sec.append(codexCard(name,desc,done?"Concluída":"Disponível",done?"raro":""))};
const finish25=finishCampaign;
finishCampaign=function(choice){const r=relationship("lia");r.trust=Math.max(0,Math.min(100,r.trust+(choice==="liberty"?15:choice==="guardian"?5:-5)));log("Lia recordará a sua escolha final: "+storyEndings[choice]);finish25(choice)};
const map25=renderMap;
renderMap=function(){
 if(state.instance){drawInteriorMap($("worldMap"),false);return}
 const w=world.width;world.width=FINAL_SURFACE.width;try{map25();const c=$("worldMap"),g=c.getContext("2d");g.save();g.fillStyle="#dbc388";g.font="9px sans-serif";for(const p of entryProps){const x=p.x/FINAL_SURFACE.width*c.width,y=p.y/FINAL_SURFACE.height*c.height;g.fillRect(x-2,y-2,4,4);if(p.id==="inn-entry")g.fillText("Hospedaria / Forja",x+6,y+10);else if(p.id==="shrine-entry")g.fillText("Capela",x-26,y-5);else if(p.id==="vault-entry")g.fillText("Cofre",x-20,y-6);else if(p.id==="fish-yard")g.fillText("Pesca",x+5,y+5)}g.restore()}finally{world.width=w}
};
const travel25=openTravel;
openTravel=function(){if(state.instance){showMessage("Saia do interior antes de viajar.");return}travel25()};
function drawInteriorMap(c,mini){if(!c)return;const r=rooms[state.instance],rect=c.getBoundingClientRect(),w=mini?120:Math.max(200,rect.width),h=mini?120:Math.max(160,rect.height);c.width=w;c.height=h;const g=c.getContext("2d"),s=Math.min(w/r.w,h/r.h),ox=(w-r.w*s)/2,oy=(h-r.h*s)/2;g.fillStyle="#101c1b";g.fillRect(0,0,w,h);for(let y=0;y<r.h;y++)for(let x=0;x<r.w;x++){g.fillStyle=roomWall(r,x,y)?"#59615a":"#293f3a";g.fillRect(ox+x*s,oy+y*s,s+1,s+1)}const p=roomCell(r,player.x,player.y);g.fillStyle="#ebc785";g.fillRect(ox+p.col*s,oy+p.row*s,s,s);if(r.gate){g.fillStyle="#ab92c5";for(const v of vaultRunes){let p=roomCell(r,v.x,v.y);g.fillRect(ox+p.col*s,oy+p.row*s,s,s)}}}
function drawMinimap(){
 const c=$("miniMapCanvas");if(!c||!settings.minimap)return;if(state.instance){drawInteriorMap(c,true);setText("miniMapZone",rooms[state.instance].name);return}
 const g=c.getContext("2d"),w=c.width=120,h=c.height=120,rad=400,scale=w/(2*rad),left=player.x-rad,top=player.y-rad;
 g.fillStyle="#132421";g.fillRect(0,0,w,h);
 for(let y=Math.floor(top/66)*66;y<top+2*rad;y+=66)for(let x=Math.floor(left/66)*66;x<left+2*rad;x+=66){if(x<0||y<0||x>FINAL_SURFACE.width||y>FINAL_SURFACE.height)continue;g.fillStyle=biomeAt(x,y)==="swamp"?"#355354":hash(x,y)>.5?"#365244":"#2c4439";g.fillRect((x-left)*scale,(y-top)*scale,11,11)}
 g.strokeStyle="#9a8b61";g.lineWidth=2;for(const r of routes){g.beginPath();g.moveTo((r[0]-left)*scale,(r[1]-top)*scale);g.lineTo((r[2]-left)*scale,(r[3]-top)*scale);g.stroke()}
 g.strokeStyle="#658c94";g.lineWidth=5;g.beginPath();for(let y=top;y<top+2*rad;y+=13){let xx=(riverX(y)-left)*scale,yy=(y-top)*scale;if(y===top)g.moveTo(xx,yy);else g.lineTo(xx,yy)}g.stroke();
 for(const e of enemies)if(!e.dead&&canSeeEnemy(e)&&distance(e,player)<rad){g.fillStyle="#b46666";g.fillRect((e.x-left)*scale-1,(e.y-top)*scale-1,3,3)}
 const t=questTarget();if(t){const dx=t.x-player.x,dy=t.y-player.y,l=Math.max(rad,Math.hypot(dx,dy)),x=w/2+dx/l*(w/2-5),y=h/2+dy/l*(h/2-5);g.fillStyle="#e2b86f";g.beginPath();g.arc(x,y,3.2,0,6.283);g.fill()}
 g.fillStyle="#eee4cf";g.beginPath();g.arc(w/2,h/2,3.5,0,6.283);g.fill();g.strokeStyle="#d0bc89";g.strokeRect(.5,.5,w-1,h-1);setText("miniMapZone",landmarkAt(player.x,player.y)?.name||"Darkwood")
}
let rainPlaying=false;
function syncRain(){const a=$("rainAmbience");if(!a)return;const yes=!!(settings.effects&&!titleActive&&!document.hidden&&!state?.instance&&!state?.dungeon&&!state?.insideCave&&(weather==="rain"||weather==="storm"));a.volume=settings.volume/100*.26;if(yes!==rainPlaying){rainPlaying=yes;if(yes)a.play().catch(()=>{rainPlaying=false});else a.pause()}}
const music35=syncMusic;syncMusic=function(){music35();syncRain()};
document.addEventListener("visibilitychange",syncRain);
let minimapTimer=0;
const update25=updateGame;
updateGame=function(dt){
 if(!activePlay())return;enchantProjectiles(dt);update25(dt);if(!activePlay())return;
 finalCombat.swing=Math.max(0,finalCombat.swing-dt);finalCombat.feedback=Math.max(0,finalCombat.feedback-dt);finalCombat.fx=finalCombat.fx.filter(f=>(f.life-=dt)>0);
 if(state.instance){setText("locationName",rooms[state.instance].name);setText("locationSubtitle",rooms[state.instance].safe?"Refúgio interior":"O cofre guarda um segredo.");}
 if(state.companion)companionUpdate(dt);else show("companionHud",false);
 const g=activeGear("accessory");if(g?.staminaRegen)player.stamina=Math.min(player.maxStamina,player.stamina+g.staminaRegen*dt);if(g?.heal&&isSafe())player.hp=Math.min(player.maxHp,player.hp+g.heal*dt);
 minimapTimer+=dt;if(minimapTimer>.3){minimapTimer=0;syncRain();show("miniMapShell",settings.minimap);drawMinimap()}
};
const restore25=restore;
restore=function(data){if(!restore25(data))return false;state.gearBag=Array.isArray(state.gearBag)?state.gearBag:[];state.gear={weapon:null,armor:null,accessory:null,...state.gear};state.enchantments=state.enchantments||{};state.relationships=state.relationships||{};state.vault={progress:0,opened:false,claimed:false,...state.vault};if(state.instance&&!rooms[state.instance]){state.instance=null;teleport(shelter.x,shelter.y+46)}if(state.companion){state.companion.x=player.x-30;state.companion.y=player.y+25}return true};
const restart25=restartPlayer;
restartPlayer=function(){state.instance=null;state.returnPos=null;state.mounted=false;restart25()};
const enter25=enterGame;
enterGame=function(){enter25();show("miniMapShell",settings.minimap);drawMinimap();if(state.companion)show("companionHud");else show("companionHud",false)};
const title25=titleScreen;
titleScreen=function(){title25();show("miniMapShell",false);show("companionHud",false)};
const hud25=updateHUD;
updateHUD=function(){hud25();if(!state)return;setText("heroNameHud",(state.hero||"Viajante")+(state.mounted?" · Montado":""))};
Object.assign(defaultSettings,{difficulty:"normal",minimap:true,leftHanded:false});
const settings25=openSettings;
openSettings=function(){settings25();$("difficultyControl").value=settings.difficulty;$("minimapEnabled").checked=settings.minimap;$("leftHandedEnabled").checked=settings.leftHanded};
function applyAccessibility(){const game=$("game");if(game)game.classList.toggle("left-handed",settings.leftHanded);show("miniMapShell",!titleActive&&settings.minimap)}
const begin25=beginJourney;
beginJourney=function(){begin25();if(!state.tutorialSeen){state.tutorialSeen=true;state.pendingGuide=true}};
const scene25=renderScene;
renderScene=function(){scene25();if(!opened("cinematicPanel")&&state?.pendingGuide){state.pendingGuide=false;openModal("tutorialPanel")}};
function closeFinalModal(){for(const id of ["adventurePanel","armoryPanel","fishingPanel","tutorialPanel"]){if(opened(id)){if(id==="fishingPanel")stopFishing();closeModal(id);return true}}return false}
menus.push("adventurePanel","armoryPanel","fishingPanel","tutorialPanel");
const bind25=bindRebirthUI;
bindRebirthUI=function(){
 bind25();
 setBtn("adventureButton",openAdventure);setBtn("fishCast",castFishing);setBtn("fishReel",()=>finishFishing());setBtn("fishClose",()=>{stopFishing();closeModal("fishingPanel")});setBtn("tutorialStart",()=>closeModal("tutorialPanel"));
 setBtn("cinematicSkip",()=>{if(state?.pendingGuide){state.pendingGuide=false;openModal("tutorialPanel")}});
 document.querySelectorAll("[data-gear]").forEach(b=>b.onclick=()=>{gearTab=b.dataset.gear;renderArmory()});
 for(const [id,k]of [["difficultyControl","difficulty"],["minimapEnabled","minimap"],["leftHandedEnabled","leftHanded"]])$(id).addEventListener("input",e=>{settings[k]=e.target.type==="checkbox"?e.target.checked:e.target.value;setStore(SETTINGS_KEY,settings);applyAccessibility()});
 let gearBtn=document.createElement("button");gearBtn.className="secondary-button";gearBtn.textContent="Abrir arsenal avançado";gearBtn.onclick=()=>{toggleInventory();renderArmory();openModal("armoryPanel")};$("inventoryEquipment").append(gearBtn);
 let supplies=document.createElement("p");supplies.id="finalSupplies";supplies.className="story-block";document.querySelector(".inventory-content").append(supplies);applyAccessibility();
};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",bootRebirth,{once:true});else bootRebirth();
