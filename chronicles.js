// DARKWOOD FANTASY — AS CRÔNICAS DO VÉU | V18–V25
// Backward-compatible campaign, expanded world, combat, persistent choices, codex and UX.
"use strict";
const originalWorldWidth=3600, originalWorldHeight=2700;
const extraPoints=[
 {id:"crossroads",name:"Encruzilhada dos Sinos",x:3900,y:1400,radius:205,subtitle:"Uma estrada esquecida leva ao leste."},
 {id:"cemetery",name:"Jardim dos Sepultados",x:4180,y:640,radius:255,subtitle:"Os mortos guardam a segunda memória."},
 {id:"fort",name:"Fortaleza de Ferrovelho",x:4780,y:1230,radius:255,subtitle:"A Ordem e os Peregrinos disputam o último bastião."},
 {id:"temple",name:"Templo das Três Marcas",x:4530,y:2240,radius:260,subtitle:"Três runas aguardam a mão de um viajante."},
 {id:"chapel",name:"Capela Submersa",x:3950,y:3230,radius:220,subtitle:"O rio devolveu uma lembrança proibida."},
 {id:"crypt",name:"Cripta da Lua Cindida",x:5020,y:410,radius:155,subtitle:"A prisão de uma memória viva."},
 {id:"throne",name:"Trono do Silêncio",x:4680,y:3540,radius:250,subtitle:"O coração do Véu e a última escolha."}
];
const extraRoutes=[[2570,700,3400,1050],[3400,1050,3900,1400],[3900,1400,4180,640],[3900,1400,4780,1230],[4780,1230,4530,2240],[4530,2240,3950,3230],[3950,3230,4680,3540],[4530,2240,4680,3540],[3020,2060,3900,1400]];
const oldRoutesCount=routes.length;points.push(...extraPoints);routes.push(...extraRoutes);
const extraNPCs=[
 {id:"ivar",name:"Ivar, capitão do bastião",x:4740,y:1310,kind:"merchant",portrait:"ivar"},
 {id:"nyra",name:"Nyra, peregrina do Véu",x:4850,y:1310,kind:"lia",portrait:"lia"},
 {id:"soren",name:"Soren, cronista errante",x:3890,y:1470,kind:"elder",portrait:"maelis"},
 {id:"echo",name:"A Memória sem rosto",x:3960,y:3310,kind:"wraith",portrait:"echo"}
];npcs.push(...extraNPCs);
const npcHomes=new Map(npcs.map(n=>[n.id,{x:n.x,y:n.y}]));
const extraProps=[
 {id:"bell",name:"Sino partido",x:3910,y:1390,kind:"bell"},
 {id:"cemeteryGate",name:"Portão dos sepultados",x:4180,y:680,kind:"grave"},
 {id:"orderBanner",name:"Bandeira da Ordem",x:4700,y:1190,kind:"banner"},
 {id:"pilgrimBanner",name:"Bandeira dos Peregrinos",x:4850,y:1190,kind:"banner"},
 {id:"runeA",name:"Runa da Chama",x:4430,y:2245,kind:"rune"},
 {id:"runeB",name:"Runa do Vento",x:4530,y:2150,kind:"rune"},
 {id:"runeC",name:"Runa da Sombra",x:4630,y:2245,kind:"rune"},
 {id:"cryptGate",name:"Porta da Cripta",x:4525,y:2330,kind:"gate"},
 {id:"cryptExit",name:"Porta de retorno",x:5020,y:545,kind:"gate"},
 {id:"chapelAltar",name:"Altar submerso",x:3950,y:3230,kind:"ruin"},
 {id:"throneAltar",name:"Coração do Véu",x:4680,y:3525,kind:"throne"}
];
const chapterNames=["O Despertar","Os Ecos de Cinzabruma","A Floresta dos Esquecidos","O Reino Sepultado","A Maldição das Três Marcas","A Guerra dos Antigos","Além do Véu"];
function chapterOf(stage=state.quest){return stage<=6?0:stage<=8?1:stage<=10?2:stage<=12?3:stage<=15?4:stage<=18?5:6}
questData[7]=["O eco de Cinzabruma","Volte à vila e procure Maelis. O selo não apagou as vozes da floresta."];
questData.push(
 ["O sino partido","Viaje à Encruzilhada dos Sinos e interaja com o sino."], // 8
 ["Os que não descansam","Derrote o Sentinela Sepultado no cemitério."], // 9
 ["A memória dos mortos","Examine o portão do cemitério e decida o destino da memória."], // 10
 ["Um reino sem coroa","Encontre Ivar ou Nyra na Fortaleza de Ferrovelho."], // 11
 ["Um juramento","Escolha uma facção ou mantenha-se independente."], // 12
 ["As três marcas","Ative as runas da Chama, do Vento e da Sombra no Templo."], // 13
 ["A cripta aberta","Entre na Cripta da Lua Cindida e derrote a Vigília da Lua."], // 14
 ["O segredo da prece","Retorne pelo portal e procure a Memória na Capela Submersa."], // 15
 ["A última aliança","Escolha se revela ou guarda a verdade da maldição."], // 16
 ["O caminho do trono","Derrote o Arauto na região do Trono do Silêncio."], // 17
 ["O grande silêncio","Enfrente o Rei do Véu, o último guardião."], // 18
 ["Além do Véu","Toque o Coração do Véu e escolha o fim da história."], // 19
 ["O mundo que ficou","Campanha concluída. Explore, aperfeiçoe seus equipamentos e encontre as relíquias restantes."] // 20
);
const initialStateV17=newState;
newState=function(seed){
 const a=initialStateV17(seed);return Object.assign(a,{hero:"Viajante",origin:"wanderer",cloak:"moss",faction:"neutral",reputation:{order:0,pilgrims:0},choices:{},runes:[],defeated:[],bestiary:{},relics:[],equipped:null,achievements:[],chapterSeen:[],dungeon:null,travelled:0,sideQuests:{},talents:{...a.talents,discipline:0,echo:0,ward:0}});
};
const originalGenerate=generateRebirthWorld;
generateRebirthWorld=function(){
 // Keep the V17 generation seed and dimensions unchanged for all older coordinates.
 const extras=routes.splice(oldRoutesCount); world.width=originalWorldWidth;world.height=originalWorldHeight;
 try{originalGenerate()}finally{routes.push(...extras);world.width=5200;world.height=4000}
 const next=rng(state.seed^0x5eafe21),rand=(a,b)=>a+(b-a)*next();
 const allowed=(x,y)=>x>originalWorldWidth+55||y>originalWorldHeight+55;
 const clear=(x,y)=>allowed(x,y)&&!riverAt(x,y)&&!pathAt(x,y)&&!points.some(p=>distance(p,{x,y})<p.radius*.74)&&!extraProps.some(p=>distance(p,{x,y})<75);
 for(let i=0;i<216;i++){const x=rand(100,world.width-80),y=rand(100,world.height-80);if(clear(x,y))trees.push({id:"x-tree-"+i,x,y,radius:rand(23,37),variant:Math.floor(next()*4)})}
 for(let i=0;i<180;i++){const x=rand(100,world.width-80),y=rand(100,world.height-80);if(clear(x,y))rocks.push({id:"x-rock-"+i,x,y,radius:rand(13,28),variant:Math.floor(next()*3)})}
 for(let i=0;i<210;i++){const x=rand(100,world.width-80),y=rand(100,world.height-80);if(!clear(x,y)||worldBlocked(x,y,8))continue;const kind=i%3,arr=kind===0?woods:kind===1?stones:mushrooms;arr.push({id:"x-res-"+i,x,y,radius:8,collected:false,strange:kind===2&&next()<.34})}
};
const oldBiome=biomeAt;
biomeAt=function(x,y){const p=landmarkAt(x,y);if(p?.id==="cemetery")return "grave";if(p?.id==="fort")return "fort";if(p?.id==="temple"||p?.id==="crypt")return "ruin";if(p?.id==="chapel")return "swamp";if(p?.id==="throne")return "ash";if(x>3900&&y>2800)return "ash";return oldBiome(x,y)};
Object.assign(enemyTypes,{
 shade:{hp:115,speed:75,damage:15,range:37,detect:250,xp:45,gold:16},
 knight:{hp:160,speed:59,damage:20,range:41,detect:240,xp:55,gold:20},
 sentinel:{hp:380,speed:56,damage:19,range:55,detect:250,xp:160,gold:48},
 vigil:{hp:560,speed:58,damage:24,range:65,detect:240,xp:240,gold:75},
 herald:{hp:460,speed:72,damage:25,range:64,detect:260,xp:190,gold:64},
 veilKing:{hp:780,speed:64,damage:29,range:68,detect:300,xp:400,gold:120}
});
const eliteDetails={
 sentinel:{name:"Sentinela Sepultado",unlock:9,advance:10,x:4180,y:590,rel:"graveSeal"},
 vigil:{name:"Vigília da Lua",unlock:14,advance:15,x:5020,y:340,rel:"moonShard"},
 herald:{name:"Arauto do Sangue",unlock:17,advance:18,x:4660,y:3670,rel:"heraldRing"},
 veilKing:{name:"Rei do Véu",unlock:18,advance:19,x:4680,y:3390,rel:"veilHeart"}
};
const enemyAt17=enemyAt;
enemyAt=function(type,x,y,id){const e=enemyAt17(type,x,y,id);if(eliteDetails[type])Object.assign(e,{elite:true,name:eliteDetails[type].name,attackInterval:1.65,spellCooldown:2.5});return e};
const initEnemies17=initializeEnemies;
initializeEnemies=function(){
 if(enemies.length)return;initEnemies17();
 for(const [type,x,y,n] of [["shade",4180,640,7],["knight",4600,1830,5],["shade",4020,2980,5],["knight",4690,3540,4]])for(let i=0;i<n;i++){const id="east-"+type+"-"+x+"-"+i,pos=freeNear(x,y,330,state.seed^x^y^(i*91));if(pos&&pos.x>3550)enemies.push(enemyAt(type,pos.x,pos.y,id))}
 for(const [type,b]of Object.entries(eliteDetails))enemies.push(enemyAt(type,b.x,b.y,type));
};
const canSee17=canSeeEnemy;
canSeeEnemy=function(e){
 if(state.dungeon==="crypt")return e.type==="vigil"&&state.quest>=14;
 if(e.type==="vigil")return false;
 if(eliteDetails[e.type]&&state.quest<eliteDetails[e.type].unlock)return false;
 return canSee17(e)
};
const safe17=isSafe;
isSafe=function(){return safe17()||(!state.dungeon&&extraPoints.some(p=>["crossroads","fort"].includes(p.id)&&distance(player,p)<155))};
const blocked17=worldBlocked;
worldBlocked=function(x,y,r=13){
 if(state?.dungeon==="crypt")return Math.hypot(x-5020,y-410)>153||y<265||x>world.width-r;
 if(state?.insideCave)return Math.hypot(x-3280,y-350)>245||blocked17(x,y,r);
 if(Math.hypot(x-5020,y-410)<154)return true;
 return blocked17(x,y,r);
};
collidesWithWorld=worldBlocked;
const initialReset=resetWorld;
let combat={combo:0,comboTime:0,guard:0,guardCD:0,status:"",statusTime:0,hazards:[],lastMaxHP:0,seasonDay:0};
resetWorld=function(seed){combat={combo:0,comboTime:0,guard:0,guardCD:0,status:"",statusTime:0,hazards:[],lastMaxHP:0,seasonDay:0};initialReset(seed);for(const n of npcs){const home=npcHomes.get(n.id);if(home){n.x=home.x;n.y=home.y}}};
const relicCatalog={
 graveSeal:{name:"Selo Sepulcral",rarity:"Raro",desc:"+4 de dano",kind:"power"},
 moonShard:{name:"Fragmento Lunar",rarity:"Épico",desc:"Poções e recuperação reforçadas",kind:"heal"},
 heraldRing:{name:"Anel do Arauto",rarity:"Épico",desc:"Defesa aprimorada",kind:"guard"},
 veilHeart:{name:"Coração do Véu",rarity:"Lendário",desc:"+12 de dano",kind:"power"},
 lantern:{name:"Lanterna dos Peregrinos",rarity:"Raro",desc:"Vigor recuperado mais rápido",kind:"stamina"},
 ironCrest:{name:"Brasão de Ferro",rarity:"Raro",desc:"Recebe menos dano",kind:"guard"}
};
function awardRelic(id){if(!state.relics.includes(id)){state.relics.push(id);if(!state.equipped)state.equipped=id;showMessage("Relíquia descoberta: "+relicCatalog[id].name);soundEffect("level")}}
const questTo17=questTo;
questTo=function(stage){
 if(stage<=state.quest)return;const previous=chapterOf();questTo17(stage);const next=chapterOf();
 if(next>previous){const name=chapterNames[next];log("Capítulo "+(next+1)+": "+name);chapterBanner(next);state.chapterSeen.push(next);saveGame(true);playCinematic([{kicker:"CAPÍTULO "+roman(next+1),title:chapterNames[next],text:chapterNarration[next]}])}
 if(stage===20){achievement("end");saveGame(true)}
};
const chapterNarration=["","A aldeia acende suas últimas lanternas. No leste, o eco de um sino perdido promete respostas.","A névoa passa entre lápides sem nome. Cada túmulo guarda um pedaço da verdade.","Atrás dos muros de Ferrovelho, dois juramentos disputam o futuro dos últimos sobreviventes.","O Templo esconde um ritual que concedeu poder e condenou um reino. Três marcas esperam por você.","A Memória finalmente diz o nome do culpado. A estrada para o trono está aberta, mas o preço do poder ainda não foi pago.","O rei caiu. Diante de você, o Véu pulsa como um coração. Nenhuma escolha poderá desfazer tudo, mas a próxima definirá o futuro."];
function chapterBanner(i){setText("chapterNameHud","CAPÍTULO "+roman(i+1)+" — "+chapterNames[i]);const b=$("locationRibbon");if(b){b.classList.add("chapter-flash");setTimeout(()=>b.classList.remove("chapter-flash"),1800)}}
function roman(n){return ["","I","II","III","IV","V","VI","VII"][n]||n}
const quest17Update=updateQuest;
updateQuest=function(){quest17Update();if(state){setText("chapterNameHud","CAPÍTULO "+roman(chapterOf()+1)+" · "+chapterNames[chapterOf()]);setText("questStageLabel",Math.min(state.quest+1,21)+" / 21")}};
const dialogue17=openDialogue;
openDialogue=function(npc,text,choices=[]){
 dialogue17(npc,text,choices);let portrait=npc.portrait||({lia:"lia",elder:"maelis",merchant:"orun"})[npc.id]||"echo";
 const p=$("npcPortrait");if(p){p.className="npc-emblem portrait portrait-"+portrait;p.textContent=portrait==="echo"?"✧":""}
};
const talk17=talk;
talk=function(npc){
 if(npc.id==="elder"&&state.quest===7){openDialogue(npc,"Você devolveu o selo, mas isso só abriu a primeira porta. O Véu não é uma maldição comum: nas terras orientais, os sinos continuam chamando pelos mortos.",[["Vou à Encruzilhada",()=>{questTo(8);closeDialogue()}]]);return}
 if(npc.id==="lia"&&state.quest>=7){openDialogue(npc,"Você mudou desde que despertou, "+state.hero+". O Véu sussurra quando estamos sozinhos. Lembre-se: não é a marca que decide quem você será.",[["Descansar na clareira",()=>{player.hp=player.maxHp;player.stamina=player.maxStamina;closeDialogue()}]]);return}
 if(npc.id==="soren"){openDialogue(npc,"Coleto histórias de quem escapa da névoa. Procure o sino partido. Sua voz aponta para o Jardim dos Sepultados.",[["Entregar 3 essências (missão opcional)",()=>{if(state.sideQuests.soren){showMessage("Já entregou o material.");return}if(resources.strange<3){showMessage("Você precisa de 3 essências.");return}resources.strange-=3;state.gold+=25;addXP(100);state.sideQuests.soren=true;achievement("scholar");closeDialogue();showMessage("Soren registrou a sua história. +25 ouro")}]]);return}
 if(npc.id==="ivar"||npc.id==="nyra"){
  const isOrder=npc.id==="ivar",side=isOrder?"order":"pilgrims";
  if(state.quest===11){questTo(12);}
  if(state.quest===12){
   openDialogue(npc,isOrder?"O reino caiu por falta de disciplina. O Véu precisa de guardiões, não de profetas. Junte-se à Ordem e mantenha o domínio da magia sob controle.":"A Ordem chama de ameaça o que não compreende. As memórias têm direito de existir. Ajude-nos a libertá-las, sem repetir os crimes de nossos ancestrais.",[
     [isOrder?"Jurar lealdade à Ordem":"Unir-se aos Peregrinos",()=>chooseFaction(side)],
     ["Seguir independente",()=>chooseFaction("neutral")]
   ]);return
  }
  openDialogue(npc,state.faction===side?"O bastião reconhece sua ajuda. O Templo das Três Marcas fica ao sul.":"Seus passos ainda ecoam nas terras antigas.",[
   ["Comprar 2 poções — 12 ouro",()=>{if(state.gold<12){showMessage("Ouro insuficiente");return}state.gold-=12;craftedItems.potion+=2;updateHUD();closeDialogue()}],
   ["Reparar e descansar — 6 ouro",()=>{if(state.gold<6)return showMessage("Ouro insuficiente");state.gold-=6;player.hp=player.maxHp;player.stamina=player.maxStamina;updateHUD();closeDialogue()}],
   [isOrder?"Entregar 3 ferro (missão opcional)":"Entregar 4 ervas (missão opcional)",()=>{const k=isOrder?"iron":"herbs",n=isOrder?3:4;if(state.sideQuests[side])return showMessage("Missão já concluída.");if(state[k]<n)return showMessage("Recursos insuficientes.");state[k]-=n;state.sideQuests[side]=true;state.reputation[side]+=15;state.gold+=20;awardRelic(isOrder?"ironCrest":"lantern");addXP(80);closeDialogue();saveGame(true)}]
  ]);return
 }
 if(npc.id==="echo"){
  if(state.quest===15){openDialogue(npc,"Eu fui a primeira voz presa no Véu. Não havia monstros antes do ritual. O antigo rei permitiu que a floresta devorasse a memória do povo para manter sua coroa.",[["Ouvir a verdade",()=>{questTo(16);closeDialogue();showMessage("A Memória aguarda seu julgamento.")}]]);return}
  if(state.quest===16){openDialogue(npc,"Se revelar a verdade, as facções poderão romper seus juramentos. Se guardá-la, o reino manterá sua ordem — e suas mentiras. O que fará com essa lembrança?",[
   ["Revelar a verdade a todos",()=>chooseTruth(true)],["Ocultar a verdade",()=>chooseTruth(false)]
  ]);return}
  openDialogue(npc,"A memória é um fardo, não uma prisão. Você deve decidir o destino do Véu.");return
 }
 talk17(npc)
};
function chooseFaction(side){
 state.faction=side;state.choices.faction=side;if(side!=="neutral"){state.reputation[side]+=30;awardRelic(side==="order"?"ironCrest":"lantern")}
 else state.reputation.order+=5,state.reputation.pilgrims+=5;
 closeDialogue();questTo(13);saveGame(true);showMessage(side==="neutral"?"Você mantém sua própria trilha.":"O juramento foi selado.")
}
function chooseTruth(reveal){state.choices.truth=reveal?"reveal":"conceal";state.reputation.pilgrims+=reveal?20:-10;state.reputation.order+=reveal?-10:20;closeDialogue();questTo(17);saveGame(true)}
function storyProp(p){
 switch(p.id){
 case "bell": if(state.quest===8){questTo(9);showMessage("O sino chama os sepultados.")}else showMessage("Um eco antigo percorre a estrada.");break;
 case "cemeteryGate": if(state.quest<10){showMessage("O Sentinela guarda esta memória.");return}if(state.quest===10)openDialogue({name:"Memória dos mortos",portrait:"echo"},"A lembrança pertence aos mortos ou aos vivos? Dentro do portão repousa o nome de quem iniciou o ritual.",[["Libertar os nomes",()=>{state.choices.graves="free";state.reputation.pilgrims+=15;closeDialogue();questTo(11)}],["Preservar a cripta dos mortos",()=>{state.choices.graves="preserve";state.reputation.order+=15;closeDialogue();questTo(11)}]]);else showMessage("As lápides permanecem em silêncio.");break;
 case "runeA":case "runeB":case "runeC":
  if(state.quest!==13){showMessage("A runa vibra em silêncio.");return}
  if(!state.runes.includes(p.id)){state.runes.push(p.id);soundEffect("skill");createLevelUpParticles();showMessage("Runa ativada · "+state.runes.length+"/3");if(state.runes.length===3)questTo(14)}else showMessage("Esta runa já foi despertada.");break;
 case "cryptGate":
  if(state.quest<14){showMessage("Três runas selam a passagem.");return}state.dungeon="crypt";teleport(5020,540);showMessage("Cripta da Lua Cindida");break;
 case "cryptExit": if(state.dungeon){state.dungeon=null;teleport(4525,2380);state.discoveries=Array.from(new Set([...state.discoveries,"crypt"]));showMessage("Você retornou ao Templo.");}break;
 case "chapelAltar":showMessage("A água guarda o reflexo do passado. Converse com a Memória.");break;
 case "throneAltar":if(state.quest===19){openDialogue({name:"O Coração do Véu",portrait:"echo"},"O trono está vazio. A floresta aguarda. Pode quebrar o Véu e libertar as memórias, mantê-lo sob sua vigília, ou abandonar o poder e devolver a decisão ao mundo.",[
  ["Romper o Véu",()=>finishCampaign("liberty")],["Assumir a vigília",()=>finishCampaign("guardian")],["Abandonar o trono",()=>finishCampaign("wanderer")]
 ]);}else showMessage(state.quest===20?"A história foi escrita.":"O Coração ainda está protegido.");break;
 default:showMessage(p.name);
 }
}
const interaction17=interactions;
interactions=function(){
 let base=interaction17();
 if(state.dungeon==="crypt")return extraProps.filter(p=>p.id==="cryptExit").map(p=>({...p,action:()=>storyProp(p)}));
 return base.concat(extraProps.filter(p=>p.id!=="cryptExit"&&distance(p,player)<90).map(p=>({...p,action:()=>storyProp(p)})));
};
const storyEndings={liberty:"A Aurora Livre",guardian:"O Último Guardião",wanderer:"Estrada sem Dono"};
function finishCampaign(choice){
 state.choices.ending=choice;state.gold+=100;closeDialogue();questTo(20);saveGame(true);
 const consequence=state.choices.truth==="reveal"?" As facções tiveram de enfrentar a verdade do antigo ritual.":" O segredo do ritual ficou nas mãos de poucos.";
 const text=choice==="liberty"?"A luz revela os nomes perdidos. O Véu se abre, e as memórias finalmente voltam ao mundo.":choice==="guardian"?"Você assume a vigília sem reivindicar a coroa. A floresta permanece protegida, e as vozes encontram repouso.":"Você deixa o trono vazio. O mundo precisará decidir seu destino sem antigos reis.";
 playCinematic([{kicker:"EPÍLOGO",title:storyEndings[choice],text:text+consequence},{kicker:"AS CRÔNICAS DO VÉU",title:"Sua lenda continua",text:"A campanha terminou, mas Darkwood permanece vivo. Volte às estradas, descubra as relíquias e construa seu próprio destino."}]);
}
// Combat: telegraphed elite attacks, guard/parry, combo, status and class perks.
const power17=damageEnemy,damage17=damagePlayer,attack17=attack,special17=useSpecialAbility,enemyUpdate17=updateEnemies,defeat17=defeatEnemy;
function relicPower(){return state.equipped==="veilHeart"?12:state.equipped==="graveSeal"?4:0}
attack=function(){
 if(!activePlay()||player.attackCooldown>0||player.stamina<12)return attack17();
 combat.combo=combat.comboTime>0?Math.min(3,combat.combo+1):1;combat.comboTime=1.05;
 attack17();if(combat.combo===3){player.attackCooldown*=.86;showMessage("Combo ×3!");}
};
specialCooldown=0;
useSpecialAbility=function(){if(!activePlay()||specialCooldown>0||player.stamina<35||!player.classId)return special17();combat.status=player.classId==="mage"?"burn":player.classId==="rogue"?"bleed":"stagger";combat.statusTime=.22;special17();specialCooldown=Math.max(3,specialCooldown-(state.talents.discipline||0)*.7)};
function guard(){
 if(!activePlay()||combat.guardCD>0||player.stamina<12){if(activePlay())showMessage("Defesa recarregando.");return}
 combat.guard=.85;combat.guardCD=1.35;player.stamina-=12;soundEffect("attack");showMessage("Defesa erguida.");updateHUD()
}
damageEnemy=function(e,n){
 if(!e||e.dead||!canSeeEnemy(e))return;let bonus=relicPower()+(state.talents.echo||0)*2;
 let multiplier=combat.combo===3?1.22:combat.combo===2?1.1:1;
 if(Math.random()<.07+(state.talents.agility||0)*.018){multiplier*=1.6;floatingText.push({x:e.x,y:e.y-48,t:0,text:"CRÍTICO",color:"#ffdf94"})}
 const hit=Math.max(1,Math.round((n+bonus)*multiplier));
 if(combat.statusTime>0&&!e.elite&&hit<200){e.effect=combat.status;e.effectTime=2.5;e.effectTick=.75;}
 power17(e,hit);
};
damagePlayer=function(amount,enemy){
 if(!activePlay()||player.invulnerable>0||gameOver)return;
 let damage=amount;if(combat.guard>0&&enemy){if(combat.guard>.6){enemy.hitTimer=.5;enemy.windup=0;enemy.attackCooldown=1.6;player.stamina=Math.min(player.maxStamina,player.stamina+8);floatingText.push({x:player.x,y:player.y-44,t:0,text:"APARO!",color:"#f6d292"});soundEffect("skill");return}damage*=.32}
 if(state.equipped==="heraldRing"||state.equipped==="ironCrest")damage*=.83;damage*=1-.045*(state.talents.ward||0);
 damage17(Math.max(1,Math.round(damage)),enemy)
};
const enemyLabels={goblin:["Goblin da mata","Pequenos saqueadores da floresta."],forestCreature:["Criatura da floresta","Guardião de raízes e musgo."],wolf:["Lobo cinzento","Caçador veloz, ataca em aproximação direta."],wraith:["Espectro","Uma memória esquecida, enredada no Véu."],boss:["Guardião do Véu","O primeiro guardião do selo ancestral."],shade:["Sombra sepulcral","Rápida e agressiva, habita cemitérios."],knight:["Cavaleiro sem nome","A armadura permaneceu após o fim do juramento."],sentinel:["Sentinela Sepultado","Defensor dos nomes roubados."],vigil:["Vigília da Lua","Ataca com círculos arcanos na cripta."],herald:["Arauto do Sangue","Caçador de quem ousa disputar o trono."],veilKing:["Rei do Véu","O herdeiro de um ritual que destruiu seu reino."]};
defeatEnemy=function(e){
 if(e.dead)return;defeat17(e);state.bestiary[e.type]=(state.bestiary[e.type]||0)+1;
 if(e.elite){const spec=eliteDetails[e.type];if(!state.defeated.includes(e.type))state.defeated.push(e.type);awardRelic(spec.rel);if(state.quest===spec.unlock)questTo(spec.advance);achievement("elite");saveGame(true)}
 if(state.kills>=10)achievement("hunter");if(e.type==="boss")achievement("guardian");
};
function bossPattern(e){
 const phase=e.hp/e.maxHp<.34?3:e.hp/e.maxHp<.68?2:1;const radius=phase===1?50:phase===2?65:80;
 // Marks the ground first, then damages only if the player remains in the telegraphed area.
 combat.hazards.push({x:player.x,y:player.y,radius,remaining:phase===3?.62:.92,owner:e.id,damage:e.damage+5*phase});
 if(phase===3){const a=Math.atan2(player.y-e.y,player.x-e.x);for(let i of [-1,1])combat.hazards.push({x:player.x+Math.cos(a+i*1.65)*78,y:player.y+Math.sin(a+i*1.65)*78,radius:45,remaining:1.1,owner:e.id,damage:e.damage})}
 e.spellCooldown=phase===1?4.3:phase===2?3.2:2.4;soundEffect("skill");showMessage(phase===3?"O chefe entrou em Fúria!":"A energia do Véu se concentra.");
}
updateEnemies=function(dt){
 enemyUpdate17(dt);
 for(const e of enemies){if(e.dead||!canSeeEnemy(e))continue;if(e.effectTime>0){e.effectTime-=dt;e.effectTick-=dt;if(e.effectTick<0){e.effectTick=.75;if(e.effect==="bleed"||e.effect==="burn")power17(e,6+(state.talents.echo||0)*2)}if(e.effect==="stagger"&&e.windup>0)e.windup=0;}
  if(e.elite&&distance(e,player)<260){e.spellCooldown-=dt;if(e.spellCooldown<=0)bossPattern(e)}
 }
 for(const h of combat.hazards){h.remaining-=dt;if(h.remaining<=0&&distance(player,h)<h.radius){const owner=enemies.find(e=>e.id===h.owner);if(owner&&!owner.dead)damagePlayer(h.damage,owner)}}
 combat.hazards=combat.hazards.filter(h=>h.remaining>0);
 const elite=enemies.filter(e=>e.elite&&!e.dead&&canSeeEnemy(e)&&distance(e,player)<310).sort((a,b)=>distance(a,player)-distance(b,player))[0];
 if(elite){show("bossHud");setText("bossName",elite.name.toUpperCase()+" · FASE "+(elite.hp/elite.maxHp<.34?"III":elite.hp/elite.maxHp<.68?"II":"I"));setWidth("bossBar",elite.hp/elite.maxHp*100)}
 else if(state.insideCave)setText("bossName","GUARDIÃO DO VÉU");
};
let bossMusicActive=false;
const forestSync17=syncMusic;
syncMusic=function(){
 const b=$("bossMusic");if(!b){forestSync17();return}const a=$("forestMusic");const on=settings.music&&!titleActive&&!document.hidden;
 b.volume=settings.volume/100*.44;if(on&&bossMusicActive){a.pause();b.play().catch(()=>{})}else{b.pause();forestSync17()}
};
document.addEventListener("visibilitychange",()=>syncMusic());
function seasonIndex(){return Math.floor((worldDay-1)/5)%4}
function updateNpcRoutines(dt){for(const n of npcs){const h=npcHomes.get(n.id);if(!h||n.id==="echo")continue;const afterDark=worldTime<6||worldTime>19;const off=afterDark?(n.id==="lia"?-25:18):Math.sin(worldTime*.31+hash(h.x,h.y)*4)*32;const tx=h.x+off,ty=h.y+(afterDark?-18:Math.cos(worldTime*.26)*19);const d=Math.hypot(tx-n.x,ty-n.y);if(d>2){const k=Math.min(1,dt*18/d),x=n.x+(tx-n.x)*k,y=n.y+(ty-n.y)*k;if(!worldBlocked(x,y,7)){n.x=x;n.y=y}}}}
function musicState(){const yes=state.insideCave&&enemies.some(e=>e.type==="boss"&&!e.dead)||enemies.some(e=>e.elite&&!e.dead&&canSeeEnemy(e)&&distance(player,e)<280);if(bossMusicActive!==yes){bossMusicActive=yes;syncMusic()}}
const originalUpdate=updateGame;
updateGame=function(dt){
 if(!activePlay())return;
 combat.comboTime=Math.max(0,combat.comboTime-dt);if(!combat.comboTime)combat.combo=0;combat.guard=Math.max(0,combat.guard-dt);combat.guardCD=Math.max(0,combat.guardCD-dt);combat.statusTime=Math.max(0,combat.statusTime-dt);
 if(state.dungeon==="crypt"&&distance(player,{x:5020,y:410})>152)teleport(5020,535);
 // Existing update uses the same clock and movement: no second simulation.
 originalUpdate(dt);
 if(!activePlay())return;
 musicState();updateNpcRoutines(dt);
 if(seasonIndex()===3&&!isSafe()&&!state.dungeon&&getDaylightIntensity()<.5)player.stamina=Math.max(0,player.stamina-dt*1.2);
 if(state.equipped==="lantern")player.stamina=Math.min(player.maxStamina,player.stamina+dt*3);
 if(state.equipped==="moonShard"&&isSafe())player.hp=Math.min(player.maxHp,player.hp+dt*.55);
 if(state.discoveries.length>=9)achievement("traveler");
 if(state.structures.length>=5)achievement("builder");
 // Seasonal palette and refuge activity respond to day/night.
 if(worldDay!==combat.seasonDay){combat.seasonDay=worldDay;setText("seasonHud",["Primavera","Verão","Outono","Inverno"][seasonIndex()]);if(seasonIndex()===3&&worldDay>1)showMessage("O inverno se instala. Noites frias consomem mais vigor.");if(seasonIndex()===2&&worldDay>1){for(const item of mushrooms)if(item.collected&&hash(item.x,item.y,worldDay)>.67)item.collected=false;}}
};
const restart17=restartPlayer;
restartPlayer=function(){state.dungeon=null;combat.hazards=[];combat.guard=0;combat.combo=0;restart17()};
const titleScreen17=titleScreen;titleScreen=function(){bossMusicActive=false;titleScreen17()};
const enter17=enterGame;
enterGame=function(){combat.hazards=[];combat.combo=0;combat.guard=0;enter17();updateQuest();updateHUD()};
const baseJournal=renderJournal;
Object.assign(talents,{discipline:["Disciplina","Reduz recarga da habilidade da classe."],echo:["Ressonância","Dano arcano adicional em ataques."],ward:["Égide","Reduz dano recebido em 4,5% por ponto."]});
renderJournal=function(){
 baseJournal();let c=$("campaignProgress");c.replaceChildren();for(let i=0;i<chapterNames.length;i++){let row=document.createElement("div");row.className="chapter-row "+(i<chapterOf()||state.quest===20?"done":i===chapterOf()?"current":"locked");row.textContent=roman(i+1)+" · "+chapterNames[i];c.append(row)}
 setText("journalStory","CAPÍTULO "+roman(chapterOf()+1)+" · "+chapterNames[chapterOf()]+"\n"+questData[state.quest].join(" — "));
};
const achievements={
 guardian:["A primeira chama","Derrote o Guardião do Véu."],hunter:["Caçador da névoa","Derrote 10 criaturas."],elite:["Quebra de juramento","Derrote um chefe avançado."],traveler:["Cartógrafo","Descubra 9 locais."],builder:["Mestre do abrigo","Construa 5 estruturas."],scholar:["Guardião das histórias","Ajude Soren."],end:["Lenda do Véu","Conclua todos os capítulos."]
};
function achievement(id){if(!state.achievements.includes(id)){state.achievements.push(id);if(id!=="end")showMessage("Conquista: "+achievements[id][0]);}}
let codexTab="bestiary";
function openCodex(){if(!activePlay())return;renderCodex();openModal("codexPanel")}
function codexCard(name,detail,mark="",rarity=""){let el=document.createElement("div");el.className="codex-card "+rarity.toLowerCase();let h=document.createElement("strong"),p=document.createElement("small");h.textContent=name+(mark?" · "+mark:"");p.textContent=detail;el.append(h,p);return el}
function renderCodex(){const box=$("codexContent");box.replaceChildren();document.querySelectorAll("[data-codex]").forEach(b=>b.classList.toggle("active",b.dataset.codex===codexTab));
 if(codexTab==="bestiary"){for(const [id,[name,text]]of Object.entries(enemyLabels)){let n=state.bestiary[id]||0;box.append(codexCard(n?name:"Criatura desconhecida",n?text:"Derrote esta criatura para revelar seu registro.",n?"×"+n:"?"))}}
 if(codexTab==="achievements")for(const [id,[name,text]]of Object.entries(achievements))box.append(codexCard(name,text,state.achievements.includes(id)?"Conquistada":"Bloqueada",state.achievements.includes(id)?"raro":""));
 if(codexTab==="factions"){box.append(codexCard("Ordem de Ferro","Defende controle e estabilidade.","Reputação "+state.reputation.order),codexCard("Peregrinos do Véu","Defendem liberdade e memória.","Reputação "+state.reputation.pilgrims),codexCard("Jornada",state.faction==="neutral"?"Independente":state.faction==="order"?"Ordem de Ferro":"Peregrinos do Véu",state.choices.ending?storyEndings[state.choices.ending]:"Destino em aberto"))}
 if(codexTab==="relics"){for(const [id,r]of Object.entries(relicCatalog)){let card=codexCard(state.relics.includes(id)?r.name:"Relíquia desconhecida",state.relics.includes(id)?r.desc:"Descubra ao avançar na história.",state.equipped===id?"Equipada":state.relics.includes(id)?r.rarity:"?",state.relics.includes(id)?r.rarity:"");if(state.relics.includes(id)&&state.equipped!==id){let b=document.createElement("button");b.className="secondary-button";b.textContent="Equipar";b.onclick=()=>{state.equipped=id;updateHUD();renderCodex();saveGame(true)};card.append(b)}box.append(card)}}
}
function questTarget(){
 const q=state.quest;let id={0:"lia",3:"elder",4:"altar",5:state.insideCave?"boss":"entrance",6:state.insideCave?"exit":"lia",7:"elder",8:"bell",9:"sentinel",10:"cemeteryGate",11:"ivar",12:"ivar",14:state.dungeon?"vigil":"cryptGate",15:state.dungeon?"cryptExit":"echo",16:"echo",17:"herald",18:"veilKing",19:"throneAltar"}[q];
 if(q===13)id=["runeA","runeB","runeC"].find(k=>!state.runes.includes(k));
 if(!id)return null;return npcs.find(n=>n.id===id)||extraProps.find(n=>n.id===id)||enemies.find(e=>e.type===id&&!e.dead)||({altar:{x:2570,y:700},entrance:{x:3020,y:2060},exit:{x:3280,y:530}})[id]||null
}
function updateCompass(){const t=questTarget();if(!t){setText("questCompass",state.quest===20?"✦ Campanha concluída":state.quest===1?"Colete recursos da clareira":"Abra a mochila ou o menu de construção");return}const dx=t.x-player.x,dy=t.y-player.y,d=Math.round(Math.hypot(dx,dy)),dir=["L","SE","S","SO","O","NO","N","NE"][((Math.round(Math.atan2(dy,dx)/(Math.PI/4))+8)%8)];setText("questCompass",d<65?"✦ Objetivo próximo":"✦ "+dir+" · "+Math.round(d/10)+" m até o objetivo")}
const map17=renderMap;
renderMap=function(){map17();const t=questTarget();if(!t)return;const c=$("worldMap"),m=c.getContext("2d"),x=t.x/world.width*c.width,y=t.y/world.height*c.height;m.save();m.strokeStyle="#e7c68b";m.lineWidth=2;m.beginPath();m.arc(x,y,8,0,6.283);m.stroke();m.fillStyle="#e7c68b";m.font="9px sans-serif";m.fillText("OBJETIVO",x-18,y-11);m.restore()};
function openTravel(){if(!opened("mapPanel"))return;closeModal("mapPanel");openModal("travelPanel");let box=$("travelList");box.replaceChildren();if(state.dungeon||state.insideCave){box.append(codexCard("Viagem bloqueada","Saia da masmorra antes de viajar."));return}
 const nearby=enemies.some(e=>!e.dead&&canSeeEnemy(e)&&distance(player,e)<125);if(nearby){box.append(codexCard("Perigo próximo","Afaste-se dos inimigos para viajar."));return}
 for(const p of points.filter(p=>state.discoveries.includes(p.id)&&["shelter","village","crossroads","fort","ruin","temple"].includes(p.id)))box.append(cardButton(p.name,"Custo: 2 ouro",()=>{if(state.gold<2)return showMessage("Ouro insuficiente.");state.gold-=2;teleport(p.x,p.y+90);state.travelled++;closeModal("travelPanel");updateHUD();showMessage("Você viajou para "+p.name)},state.gold<2))
}
const hud17=updateHUD;
updateHUD=function(){hud17();if(!state)return;setText("heroNameHud",state.hero||"Viajante");setText("guardLabel",combat.guardCD>0?Math.ceil(combat.guardCD)+"s":"DEFESA");setText("relicHud",state.equipped?relicCatalog[state.equipped]?.name||"":"Sem relíquia");setText("chapterNameHud","CAPÍTULO "+roman(chapterOf()+1)+" · "+chapterNames[chapterOf()]);updateCompass();};
const title17=syncContinue;
syncContinue=function(){title17();if($("saveSlots"))renderSlots()};
function renderSlots(){
 const slots=$("saveSlots");slots.replaceChildren();for(let i=1;i<=3;i++){const save=safeJSON(i===1?SAVE_KEY:SAVE_KEY+"-slot"+i);let b=document.createElement("button");b.className="save-slot"+(i===saveSlot?" active":"");b.textContent="Jornada "+i;let small=document.createElement("small");small.textContent=save?(save.state?.hero||"Viajante")+" · Nv. "+(save.progress?.playerLevel||1):"Vazio";b.append(small);b.onclick=()=>{saveSlot=i;renderSlots();title17()};slots.append(b)}
}
const cloakNames={moss:"Musgo",wine:"Vinho",night:"Noite",ash:"Cinza"};
let creatorCloak="moss";
function previewHero(){drawHeroPreview($("characterPreview"),creatorCloak)}
function openCharacterCreator(){show("titlePanel",false);openModal("characterPanel");$("heroName").value="";$("heroOrigin").value="wanderer";creatorCloak="moss";renderCloakChoices()}
function renderCloakChoices(){const g=$("cloakChoices");g.replaceChildren();for(const [key,name]of Object.entries(cloakNames)){const b=document.createElement("button");b.textContent=name;b.className="cloak-swatch cloak-"+key+(creatorCloak===key?" active":"");b.onclick=()=>{creatorCloak=key;renderCloakChoices()};g.append(b)}previewHero()}
function beginJourney(){
 const hero=($("heroName").value||"Viajante").trim().slice(0,20)||"Viajante",origin=$("heroOrigin").value||"wanderer";resetWorld(Date.now());state.hero=hero;state.origin=origin;state.cloak=creatorCloak;if(origin==="hunter")state.meat+=2;else if(origin==="scholar")addXP(20);else state.water++;
 enterGame();playCinematic([{kicker:"PRÓLOGO",title:"Uma noite sem estrelas",text:"Você se lembra apenas do vento. Uma voz sussurra seu nome, "+hero+", e as raízes se contraem sob seus pés."},{kicker:"CAPÍTULO I",title:"O Despertar",text:"A clareira é o único lugar iluminado. Uma mulher oferece três cogumelos ancestrais. Cada um carrega uma marca. Encontre Lia antes que a névoa retorne."}])
}
let sceneQueue=[],sceneIndex=0;
function playCinematic(scenes){sceneQueue=scenes;sceneIndex=0;openModal("cinematicPanel");renderScene()}
function renderScene(){const s=sceneQueue[sceneIndex];if(!s)return closeModal("cinematicPanel");setText("cinematicKicker",s.kicker);setText("cinematicTitle",s.title);setText("cinematicText",s.text);setText("cinematicSteps",(sceneIndex+1)+" / "+sceneQueue.length);setText("cinematicNext",sceneIndex===sceneQueue.length-1?"Entrar no mundo →":"Continuar →")}
function closeChroniclesModal(){for(const id of ["cinematicPanel","codexPanel","travelPanel","characterPanel"]){if(opened(id)){closeModal(id);if(id==="characterPanel")titleScreen();return true}}return false}
menus.push("characterPanel","cinematicPanel","codexPanel","travelPanel");
const bind17=bindRebirthUI;
bindRebirthUI=function(){bind17();
 setBtn("characterCancel",()=>{closeModal("characterPanel");titleScreen()});setBtn("beginJourney",beginJourney);
 setBtn("cinematicNext",()=>{sceneIndex++;renderScene()});setBtn("cinematicSkip",()=>closeModal("cinematicPanel"));
 setBtn("codexButton",openCodex);setBtn("fastTravelButton",openTravel);setBtn("guardButton",guard);
 document.querySelectorAll("[data-codex]").forEach(b=>b.onclick=()=>{codexTab=b.dataset.codex;renderCodex()});
 $("guardButton").querySelector("small").id="guardLabel";
};
const baseRestore=restore;
restore=function(data){
 if(!baseRestore(data))return false;
 // Upgrade V17 nested fields and infer first-chapter bestiary, without wiping progress.
 if(!state.talents.discipline)state.talents.discipline=0;if(!state.talents.echo)state.talents.echo=0;if(!state.talents.ward)state.talents.ward=0;
 if(state.choices.ending&&state.quest>=20)achievement("end");
 if(state.bossDefeated){state.bestiary.boss=Math.max(1,state.bestiary.boss||0);achievement("guardian")}
 for(const e of enemies)if(state.defeated.includes(e.type)){e.dead=true;e.hp=0}
 return true
};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",bootRebirth,{once:true});else bootRebirth();
