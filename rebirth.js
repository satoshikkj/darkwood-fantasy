// DARKWOOD FANTASY — REBIRTH (V11–V17)
// Game state, deterministic world, story, combat, survival and persistent progression.
"use strict";
const VERSION = 45, SAVE_KEY = "darkwood-fantasy-save-v17", SETTINGS_KEY = "darkwood-settings-v17";
const initialPlayer = {...player};
const points = [
  {id:"shelter", name:"Clareira do Despertar", x:1800,y:1350, radius:210, subtitle:"O último refúgio seguro."},
  {id:"village", name:"Vila de Cinzabruma", x:910,y:830,radius:260,subtitle:"Mercadores e antigos juramentos."},
  {id:"swamp", name:"Pântano das Lanternas", x:720,y:2150,radius:340,subtitle:"O brejo guarda suas próprias criaturas."},
  {id:"ruin", name:"Ruínas de Veyra", x:2570,y:700,radius:260,subtitle:"Um altar que murmura na escuridão."},
  {id:"cave", name:"Gruta do Véu", x:3020,y:2060,radius:220,subtitle:"A passagem para o coração da floresta."},
  {id:"sanctum", name:"Santuário subterrâneo", x:3280,y:350,radius:240,subtitle:"Onde o Guardião aguarda."}
];
const npcs = [{id:"lia",name:"Lia, a guardiã",x:1890,y:1425,kind:"lia"},{id:"merchant",name:"Orun, o mercador",x:940,y:885,kind:"merchant"},{id:"elder",name:"Maelis, a anciã",x:840,y:885,kind:"elder"}];
const routes = [[1800,1350,1400,1160],[1400,1160,910,830],[1800,1350,2280,1050],[2280,1050,2570,700],[1800,1350,2340,1640],[2340,1640,3020,2060],[1800,1350,1250,1770],[1250,1770,720,2150]];
const defaultSettings = {music:true,effects:true,volume:50,quality:"auto",shake:true};
let settings={...defaultSettings}, state, dialogueChoices=[], lastSaveTime=0, audioContext, titleActive=true, menuBeforeSettings=false;
let buildRecipeSelected=null, tabSelected="resources";
let saveSlot=1;
function activeSaveKey(){return saveSlot===1?SAVE_KEY:SAVE_KEY+"-slot"+saveSlot;}
let projectiles=[], floatingText=[];
const clamp = (v,lo,hi)=>Math.max(lo,Math.min(hi,v));
window.rebirthPixelRatio = max=>settings.quality==="low"?1:settings.quality==="high"?Math.min(window.devicePixelRatio||1,2):Math.min(window.devicePixelRatio||1,max);
const $ = id=>document.getElementById(id);
const show = (id, yes=true)=>{const el=$(id); if(el){el.hidden=!yes;el.classList.toggle("open",yes)}};
const opened = id=>!!$(id)&&!$(id).hidden;
const menus = ["titlePanel","classSelection","dialoguePanel","inventoryPanel","mapPanel","journalPanel","buildPanel","settingsPanel","pausePanel","deathPanel"];
function modalOpen(){return menus.some(opened)}
function activePlay(){return !paused&&!gameOver&&!modalOpen()}
function clearInput(){keysDown.clear(); movementInput.x=movementInput.y=0;movementInput.running=false;joystickActive=false;joystickPointerId=null;const knob=$("joystickKnob");if(knob)knob.style.transform="translate(0,0)";player.moving=false}
function openModal(id){clearInput();show(id)}
function closeModal(id){show(id,false);clearInput()}
function setBtn(id,fn){$(id)?.addEventListener("click",fn)}
function safeJSON(key){try{return JSON.parse(localStorage.getItem(key)||"null")}catch{return null}}
function setStore(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}}
function newState(seed=(Date.now()>>>0)){
 return {seed:seed>>>0,gold:0,skillPoints:0,talents:{force:0,heart:0,agility:0},quest:0,discoveries:["shelter"],kills:0,bossDefeated:false,seal:false,insideCave:false,structures:[],water:3,berries:0,meat:0,herbs:0,leather:0,iron:0,questLog:[],lastDay:1,playSeconds:0,spawnCooldown:0};
}
function rng(seed){return ()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
function hash(x,y,s=0){let n=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295}
function riverX(y){return 1190+Math.sin(y*.003)*135}
function bridgeAt(y){return Math.abs(y-1060)<85||Math.abs(y-1810)<85}
function riverAt(x,y){return Math.abs(x-riverX(y))<43&&!bridgeAt(y)}
function segmentDistance(x,y,a,b,c,d){const t=clamp(((x-a)*(c-a)+(y-b)*(d-b))/((c-a)**2+(d-b)**2||1),0,1);return Math.hypot(x-a-(c-a)*t,y-b-(d-b)*t)}
function pathAt(x,y){return routes.some(r=>segmentDistance(x,y,...r)<28)}
function landmarkAt(x,y){return points.find(p=>Math.hypot(x-p.x,y-p.y)<p.radius)}
function biomeAt(x,y){const p=landmarkAt(x,y);if(p?.id==="sanctum")return "cave";if(p?.id==="ruin")return "ruin";if(x<1170&&y>1740)return "swamp";if(p?.id==="village")return "village";return "forest"}
function worldBlocked(x,y,r=13){
 if(x<r||y<r||x>world.width-r||y>world.height-r)return true;
 if(riverAt(x,y))return true;
 if(isBlocked(x,y,r))return true;
 return state?.structures.some(b=>b.type==="wall"&&Math.hypot(x-b.x,y-b.y)<r+20)||false;
}
collidesWithWorld=worldBlocked;
function generateRebirthWorld(){
  const next=rng(state.seed), range=(a,b)=>a+(b-a)*next();
  for(const a of [trees,rocks,mushrooms,woods,stones,enemies,particles])a.length=0;
  const clear=(x,y)=>!riverAt(x,y)&&!pathAt(x,y)&&!points.some(p=>Math.hypot(p.x-x,p.y-y)<(p.id==="sanctum"?250:145));
  for(let i=0;i<440;i++){let x=range(55,world.width-55),y=range(55,world.height-55);if(clear(x,y))trees.push({id:"t"+i,x,y,radius:range(19,33),variant:Math.floor(next()*4)})}
  for(let i=0;i<132;i++){let x=range(60,world.width-60),y=range(60,world.height-60);if(clear(x,y))rocks.push({id:"r"+i,x,y,radius:range(13,22),variant:Math.floor(next()*3)})}
  // Stable identities and true positions; include reachable supplies near the opening.
  const add=(array,id,x,y,extra={})=>{if(!worldBlocked(x,y,8))array.push({id,x,y,radius:8,collected:false,...extra})};
  for(let i=0;i<95;i++)add(woods,"w"+i,range(60,world.width-60),range(60,world.height-60));
  for(let i=0;i<85;i++)add(stones,"s"+i,range(60,world.width-60),range(60,world.height-60));
  for(let i=0;i<70;i++)add(mushrooms,"m"+i,range(60,world.width-60),range(60,world.height-60),{strange:next()<.23});
  [[-75,85],[-115,55],[105,55],[115,-80],[70,-105],[-115,-75],[-65,128]].forEach(([dx,dy],i)=>{add(woods,"starter-w"+i,1800+dx,1350+dy);add(stones,"starter-s"+i,1800+dy,1350+dx)});
  add(mushrooms,"starter-essence",1760,1430,{strange:true});add(mushrooms,"starter-food",1700,1410,{strange:false});
  projectiles=[]; floatingText=[];
}
const enemyTypes={
 goblin:{hp:55,speed:63,damage:8,range:31,detect:220,xp:25,gold:5},
 forestCreature:{hp:90,speed:49,damage:14,range:40,detect:245,xp:40,gold:9},
 wraith:{hp:78,speed:77,damage:12,range:33,detect:250,xp:37,gold:11},
 wolf:{hp:65,speed:95,damage:10,range:31,detect:240,xp:30,gold:7},
 boss:{hp:500,speed:70,damage:24,range:65,detect:300,xp:250,gold:80}
};
function enemyAt(type,x,y,id){let c=enemyTypes[type];return {id,type,x,y,homeX:x,homeY:y,hp:c.hp,maxHp:c.hp,speed:c.speed,damage:c.damage,detectionRange:c.detect,attackRange:c.range,attackCooldown:0,attackInterval:type==="boss"?1.6:1.2,windup:0,attackTimer:0,hitTimer:0,directionX:0,directionY:1,state:"idle",wanderAngle:hash(x,y)*Math.PI*2,wanderTimer:2,dead:false}}
function freeNear(x,y,rad,seed){let rand=rng(seed);for(let i=0;i<100;i++){let a=rand()*6.283,r=rand()*rad,px=clamp(x+Math.cos(a)*r,40,world.width-40),py=clamp(y+Math.sin(a)*r,40,world.height-40);if(!worldBlocked(px,py,16)&&!points.some(p=>["shelter","village"].includes(p.id)&&distance({x:px,y:py},p)<190))return {x:px,y:py}}return null}
initializeEnemies=function(){
 if(enemies.length)return;
 const groups=[["goblin",2050,900,450,6],["wolf",2300,1750,400,5],["forestCreature",720,2150,300,5],["wraith",2570,700,240,5]];
 for(const [type,x,y,rad,count] of groups)for(let i=0;i<count;i++){const pos=freeNear(x,y,rad,state.seed^Math.floor(x*17+y*31+i*121));if(pos)enemies.push(enemyAt(type,pos.x,pos.y,type+"-"+i))}
 enemies.push(enemyAt("boss",3300,320,"veil-guardian"));
};
function soundEffect(type){
 if(!settings.effects)return;
 try{
  audioContext ||= new (window.AudioContext||window.webkitAudioContext)();if(audioContext.state==="suspended")audioContext.resume().catch(()=>{});
  const o=audioContext.createOscillator(),g=audioContext.createGain(),now=audioContext.currentTime;
  const cfg={attack:[170,55,.1,"triangle"],hit:[100,45,.13,"triangle"],collect:[450,720,.09,"sine"],skill:[320,110,.25,"triangle"],craft:[220,480,.12,"sine"],level:[400,880,.25,"sine"],death:[130,32,.4,"triangle"],drink:[310,180,.12,"sine"]}[type]||[260,340,.075,"sine"];
  o.type=cfg[3];o.frequency.setValueAtTime(cfg[0],now);o.frequency.exponentialRampToValueAtTime(cfg[1],now+cfg[2]);g.gain.setValueAtTime(.035*(settings.volume/100),now);g.gain.exponentialRampToValueAtTime(.0001,now+cfg[2]);o.connect(g);g.connect(audioContext.destination);o.start();o.stop(now+cfg[2]+.015);
 }catch{}
}
function syncMusic(){const a=$("forestMusic");if(!a)return;a.volume=settings.volume/100*.48;if(settings.music&&!titleActive&&!document.hidden)a.play().catch(()=>{});else a.pause()}
document.addEventListener("visibilitychange",syncMusic);
const questData=[
 ["O despertar","Fale com Lia na clareira e escolha um cogumelo ancestral."],
 ["Primeiros passos","Colete 5 madeiras e 3 pedras. Recursos próximos brilham discretamente."],
 ["A primeira chama","Fabrique uma fogueira na mochila e coloque-a no mundo pelo menu Construção."],
 ["A estrada de Cinzabruma","Converse com Maelis na vila a noroeste."],
 ["O selo perdido","Explore as Ruínas de Veyra e interaja com o altar."],
 ["O Guardião do Véu","Entre na Gruta do Véu e derrote o Guardião."],
 ["De volta à luz","Retorne à clareira e entregue o selo a Lia."],
 ["O destino é seu","Capítulo concluído. Explore, construa, aprimore seus talentos e sobreviva."]
];
function log(text){state.questLog.push(text);if(state.questLog.length>14)state.questLog.shift()}
function questTo(stage){if(stage<=state.quest)return;state.quest=stage;questStage=stage;log(questData[stage][0]);addXP(stage===7?150:30);soundEffect("level");updateQuest();showMessage("Nova missão: "+questData[stage][0]);}
updateQuest=function(){if(!state)return;const q=questData[state.quest]||questData[0];setText("questText",q[0]+" — "+q[1])};
checkQuestProgress=function(){if(state.quest===1&&resources.wood>=5&&resources.stone>=3)questTo(2);if(state.quest===2&&state.structures.some(b=>b.type==="campfire"))questTo(3)};
function isSafe(){return distance(player,points[0])<160||distance(player,points[1])<175}
const originalChoose=choosePlayerClass;
choosePlayerClass=function(id){if(player.classId)return;originalChoose(id);questTo(1);log("A marca "+player.className+" foi despertada.");soundEffect("level");clearInput();saveGame(true)};
openClassSelection=function(){if(!player.classId&&state.quest===0){openModal("classSelection")}else if(player.classId)showMessage("Sua marca ancestral: "+player.className)};
function openDialogue(npc,text,choices=[]){
  show("dialoguePanel",true);clearInput();setText("dialogueSpeaker",npc.name);setText("dialogueText",text);
  const box=$("dialogueChoices");box.replaceChildren();
  for(const [label,fn] of choices){const b=document.createElement("button");b.className="secondary-button";b.textContent=label;b.onclick=()=>{fn()};box.append(b)}
  $("dialogueContinue").textContent="Encerrar";
}
function closeDialogue(){closeModal("dialoguePanel")}
function talk(npc){
 if(npc.id==="lia"){
  if(!player.classId)openDialogue(npc,"Você despertou na fronteira do Véu. Três cogumelos guardam marcas antigas. Escolha a força que carregará.",[["Escolher minha marca",()=>{closeDialogue();openClassSelection()}]]);
  else if(state.quest===6)openDialogue(npc,"O Guardião caiu, e o selo voltou a brilhar. A floresta se lembra de você. O primeiro capítulo termina aqui.",[["Entregar o selo",()=>{questTo(7);state.gold+=40;closeDialogue();saveGame();showMessage("Capítulo I concluído · +40 ouro")}]]);
  else openDialogue(npc,"Permaneça atento. A vila a noroeste reúne os últimos viajantes. Não deixe a escuridão consumir suas forças.",[["Descansar (recuperar vida)",()=>{player.hp=player.maxHp;player.stamina=player.maxStamina;closeDialogue();showMessage("Você descansou na clareira.")}]]);
 }else if(npc.id==="elder"){
  if(state.quest===3)openDialogue(npc,"As ruínas de Veyra guardam o selo do Véu. Procure o altar de pedra a nordeste. Não entre na gruta sem o selo.",[["Aceitar missão",()=>{questTo(4);closeDialogue()}]]);
  else openDialogue(npc,"As raízes conhecem o passado. Procure o altar quando estiver preparado.");
 }else openDialogue(npc,"Troco suprimentos por ouro. Você tem "+state.gold+" moedas.",[
 ["Água ×3 — 5 ouro",()=>buy(5,"water",3,npc)],["Ervas ×2 — 8 ouro",()=>buy(8,"herbs",2,npc)],["Ferro ×2 — 14 ouro",()=>buy(14,"iron",2,npc)],["Vender couro ×1 — +6 ouro",()=>{if(state.leather){state.leather--;state.gold+=6;soundEffect("collect");talk(npc)}else showMessage("Sem couro para vender.")}]]
 );
}
function buy(cost,key,n,npc){if(state.gold<cost){showMessage("Ouro insuficiente.");return}state.gold-=cost;state[key]+=n;soundEffect("collect");updateHUD();talk(npc)}
let interactions=()=>[
 ...npcs.map(n=>({...n,action:()=>talk(n)})),
 {id:"altar",name:"Altar de Veyra",x:2570,y:700,action:()=>{if(state.quest===4){state.seal=true;questTo(5);showMessage("Selo de Veyra encontrado. A gruta agora está aberta.")}else showMessage(state.seal?"O altar está em silêncio.":"A anciã da vila sabe o significado das runas.")}},
 {id:"entrance",name:"Entrada da gruta",x:3020,y:2060,action:()=>{if(!state.seal){showMessage("A passagem está selada. Encontre o selo de Veyra.");return}state.insideCave=true;teleport(3280,520);showMessage("O Guardião repousa no santuário.")}},
 {id:"exit",name:"Saída da gruta",x:3280,y:530,action:()=>{state.insideCave=false;teleport(2980,2120)}},
 ...state.structures.map(b=>({...b,name:buildNames[b.type],action:()=>useStructure(b)})),
 ...woods.filter(i=>!i.collected&&Math.abs(i.x-player.x)<80&&Math.abs(i.y-player.y)<80).map(i=>({...i,name:"Madeira",action:()=>gather(i,"wood")})),
 ...stones.filter(i=>!i.collected&&Math.abs(i.x-player.x)<80&&Math.abs(i.y-player.y)<80).map(i=>({...i,name:"Pedra",action:()=>gather(i,"stone")})),
 ...mushrooms.filter(i=>!i.collected&&Math.abs(i.x-player.x)<80&&Math.abs(i.y-player.y)<80).map(i=>({...i,name:i.strange?"Essência":"Cogumelo",action:()=>gather(i,i.strange?"strange":"mushroom")}))
];
function teleport(x,y){player.x=x;player.y=y;camera.x=clamp(x-canvas.clientWidth/2,0,world.width-canvas.clientWidth);camera.y=clamp(y-canvas.clientHeight/2,0,world.height-canvas.clientHeight);clearInput();}
function gather(item,key){const arr=key==="wood"?woods:key==="stone"?stones:mushrooms;const target=arr.find(i=>i.id===item.id);if(!target||target.collected)return;target.collected=true;const n=(key==="wood"||key==="stone")?1+(player.gatherBonus||0):1;resources[key]+=n;if(key==="mushroom"&&hash(target.x,target.y,state.seed)>.62)state.herbs++;createCollectionParticles(item.x,item.y);soundEffect("collect");updateHUD();checkQuestProgress();showMessage("+"+n+" "+({wood:"madeira",stone:"pedra",strange:"essência",mushroom:"cogumelo"})[key])}
function nearestInteraction(){let best=null,dist=68;for(const it of interactions()){let d=distance(player,it);if(d<dist){best=it;dist=d}}return best}
interact=function(){if(!activePlay())return;const it=nearestInteraction();if(it){it.action();return}if(Math.abs(player.x-riverX(player.y))<95){state.water=Math.min(30,state.water+3);showMessage("Cantil abastecido. +3 porções de água.");soundEffect("drink");return}if(distance(player,points[0])<155){player.hp=Math.min(player.maxHp,player.hp+15);showMessage("Você recuperou forças no abrigo.");return}showMessage("Aproxime-se de um recurso, pessoa ou estrutura.")};
let hintAccumulator=0, currentInteract=null;
updateInteractionHint=function(){hintAccumulator+=.016;if(hintAccumulator<.12)return;hintAccumulator=0;currentInteract=nearestInteraction();const hint=$("interaction");let text=currentInteract?"USAR · "+currentInteract.name:Math.abs(player.x-riverX(player.y))<95?"USAR · Encher cantil":"";hint.textContent=text;hint.classList.toggle("visible",!!text)};
const baseCraft=craft;
craft=function(id,recipe){if(!inventoryOpen)return;const old=craftedItems[id]||0;baseCraft(id,recipe);if(state.blade)player.weaponBonus=Math.max(player.weaponBonus||0,22);if((craftedItems[id]||0)>old){soundEffect("craft");checkQuestProgress()}};
const buildNames={campfire:"Fogueira",wall:"Muralha",bed:"Leito",garden:"Horta",well:"Poço"};
const buildCosts={campfire:{kit:1},wall:{wood:4,stone:3},bed:{wood:5,leather:1},garden:{wood:3,mushroom:2},well:{wood:5,stone:8}};
const buildDesc={campfire:"Recupera vigor e vida.",wall:"Bloqueia movimento; protege passagem.",bed:"Descanso e ponto de retorno.",garden:"Produz cogumelos e ervas a cada dia.",well:"Abastece o cantil sem precisar do rio."};
function costText(cost){return Object.entries(cost).map(([k,n])=>({kit:"Fogueira fabricada",wood:"Madeira",stone:"Pedra",leather:"Couro",mushroom:"Cogumelo",iron:"Ferro",herbs:"Ervas"})[k]+" ×"+n).join(" · ")}
function storeCount(k){return k==="kit"?craftedItems.campfire:resources[k]??state[k]??0}
function canPay(cost){return Object.entries(cost).every(([k,n])=>storeCount(k)>=n)}
function pay(cost){for(const [k,n]of Object.entries(cost)){if(k==="kit")craftedItems.campfire-=n;else if(k in resources)resources[k]-=n;else state[k]-=n}}
function openBuild(){if(!activePlay())return;renderBuild();openModal("buildPanel")}
function cardButton(label,description,fn,disabled=false){const b=document.createElement("button");b.className="rebirth-card";b.disabled=disabled;const strong=document.createElement("strong"),small=document.createElement("small");strong.textContent=label;small.textContent=description;b.append(strong,small);b.onclick=fn;return b}
function renderBuild(){const grid=$("buildGrid");grid.replaceChildren();for(const type of Object.keys(buildNames)){grid.append(cardButton(buildNames[type],buildDesc[type]+" • "+costText(buildCosts[type]),()=>build(type),!canPay(buildCosts[type])))}}
function build(type){
 const cost=buildCosts[type];if(!cost||!canPay(cost))return;
 const x=player.x+player.dirX*55,y=player.y+player.dirY*55;if(worldBlocked(x,y,23)||state.structures.some(b=>distance({x,y},b)<50)||npcs.some(n=>distance({x,y},n)<65)||state.insideCave){showMessage("Escolha um ponto livre na superfície.");return}
 pay(cost);state.structures.push({id:"build-"+Date.now()+"-"+state.structures.length,type,x:Math.round(x),y:Math.round(y),day:worldDay});soundEffect("craft");closeModal("buildPanel");createCraftParticles();updateHUD();checkQuestProgress();showMessage(buildNames[type]+" construída.")
}
function useStructure(b){
 if(b.type==="campfire"){player.hp=Math.min(player.maxHp,player.hp+30);player.stamina=player.maxStamina;showMessage("A chama restaurou suas forças.")}
 if(b.type==="bed"){state.respawn={x:b.x,y:b.y+35};worldTime=8;worldDay++;player.hp=player.maxHp;player.stamina=player.maxStamina;survival.hunger=Math.max(0,survival.hunger-8);showMessage("Descansado. Ponto de retorno atualizado.")}
 if(b.type==="garden"){if(worldDay<=b.day){showMessage("As plantas ainda estão crescendo.");return}b.day=worldDay;resources.mushroom+=3;state.herbs+=2;showMessage("Colheita: +3 cogumelos e +2 ervas.")}
 if(b.type==="well"){state.water=Math.min(30,state.water+5);showMessage("Cantil abastecido.")}
 if(b.type==="wall"){showMessage("Muralha de proteção.")}
 updateHUD();soundEffect("collect");
}
function equipUpgrade(type){const cost=type==="blade"?{iron:3,wood:2}:{leather:3,iron:2};if(state[type]){showMessage("Equipamento já aprimorado.");return}if(!canPay(cost)){showMessage("Recursos insuficientes.");return}pay(cost);state[type]=true;if(type==="blade")player.weaponBonus=Math.max(player.weaponBonus||0,22);soundEffect("craft");updateHUD();showMessage(type==="blade"?"Lâmina de ferro equipada.":"Armadura de couro equipada.")}
const baseInventoryUpdate=updateInventoryUI;
updateInventoryUI=function(){baseInventoryUpdate();if(!state)return;setText("rebirthSupplies","Água "+state.water+" · Couro "+state.leather+" · Ferro "+state.iron+" · Ervas "+state.herbs+" · Carne "+state.meat);};
toggleInventory=function(){if(!inventoryOpen&&modalOpen())return;inventoryOpen=!inventoryOpen;show("inventoryPanel",inventoryOpen);clearInput();updateInventoryUI();switchTab(tabSelected)};
function switchTab(tab){tabSelected=tab;document.querySelectorAll("[data-tab]").forEach(b=>b.classList.toggle("active",b.dataset.tab===tab));document.querySelector(".inventory-grid").hidden=tab!=="resources";$("inventoryEquipment").hidden=tab!=="equipment";$("rebirthConsumables").hidden=tab!=="consumables";document.querySelector(".crafting-section").hidden=tab==="consumables"}
const baseHUD=updateHUD;
updateHUD=function(){baseHUD();if(!state)return;setText("v5Gold",state.gold);setText("specialButtonLabel",specialCooldown>0?Math.ceil(specialCooldown)+"s":"ESPECIAL");};
const baseXP=addXP;
addXP=function(n){let before=playerLevel;baseXP(n);if(playerLevel>before){state.skillPoints+=playerLevel-before;soundEffect("level")}};
const talents={force:["Fúria","Dano +5 por ponto."],heart:["Vitalidade","Vida máxima +15 por ponto."],agility:["Passo leve","Velocidade +5% por ponto."]};
function renderJournal(){
 $("journalStory").textContent="CAPÍTULO I · "+questData[state.quest][0]+": "+questData[state.quest][1];
 $("talentStats").textContent="Nível "+playerLevel+" · "+state.skillPoints+" ponto(s) de talento · "+state.kills+" inimigos vencidos";
 const g=$("talentGrid");g.replaceChildren();for(const [id,[name,desc]]of Object.entries(talents))g.append(cardButton(name+" "+state.talents[id]+"/5",desc,()=>unlockTalent(id),state.skillPoints<1||state.talents[id]>=5));
 $("discoveryList").textContent=points.filter(p=>state.discoveries.includes(p.id)).map(p=>p.name).join(" · ")+"\n"+state.questLog.slice(-5).join(" • ");
}
function unlockTalent(id){if(state.skillPoints<1||state.talents[id]>=5)return;state.skillPoints--;state.talents[id]++;if(id==="heart"){player.maxHp+=15;player.hp=Math.min(player.maxHp,player.hp+15)}if(id==="agility")player.speedMultiplier+=.05;renderJournal();updateHUD();soundEffect("level")}
function openJournal(){if(!activePlay())return;renderJournal();openModal("journalPanel")}
function drink(){if(!activePlay()&&!inventoryOpen)return;if(!state.water){showMessage("Cantil vazio. Abasteça perto do rio ou poço.");return}if(survival.thirst>=99){showMessage("Você não está com sede.");return}state.water--;survival.thirst=Math.min(100,survival.thirst+37);soundEffect("drink");updateHUD();showMessage("Água consumida.")}
function eatFood(){if(!activePlay()&&!inventoryOpen)return;if(state.meat>0){state.meat--;survival.hunger=Math.min(100,survival.hunger+42);player.hp=Math.min(player.maxHp,player.hp+8);soundEffect("collect");updateHUD();showMessage("Carne consumida.")}else if(resources.mushroom>0){resources.mushroom--;survival.hunger=Math.min(100,survival.hunger+32);survival.thirst=Math.min(100,survival.thirst+7);updateHUD();showMessage("Cogumelo consumido.")}else showMessage("Sem alimentos.")}
eatMushroom=eatFood;
const originalPotion=usePotion;
usePotion=function(){if(!activePlay())return;originalPotion()};
function safeDamageEnemy(e,n){if(e.dead)return;e.hp=Math.max(0,e.hp-n);e.hitTimer=.2;floatingText.push({x:e.x,y:e.y-22,t:0,text:String(Math.round(n)),color:"#e9cc85"});createHitParticles(e.x,e.y);if(e.hp<=0)defeatEnemy(e);else soundEffect("hit")}
damageEnemy=safeDamageEnemy;
defeatEnemy=function(e){if(e.dead)return;e.dead=true;e.hp=0;const c=enemyTypes[e.type];state.kills++;state.gold+=c.gold;resources.wood++;if(e.type==="wolf"){state.meat+=2;state.leather++}if(e.type==="forestCreature")state.herbs+=2;if(e.type==="wraith")state.iron++;if(e.type==="boss"){state.bossDefeated=true;state.iron+=5;if(state.quest===5)questTo(6)}addXP(c.xp);createDeathParticles(e.x,e.y);soundEffect("level");showMessage((e.type==="boss"?"Guardião derrotado!":"Inimigo derrotado")+" +"+c.gold+" ouro");updateHUD()};
attack=function(){
 if(!activePlay()||player.attackCooldown>0)return;if(player.stamina<12){showMessage("Vigor insuficiente.");return}
 player.stamina-=12;player.attackCooldown=player.classId==="rogue"?.34:.48;player.attackTimer=.18;if(settings.shake)camera.shake=4;soundEffect("attack");
 const damage=25+(player.weaponBonus||0)+(player.damageBonus||0)+state.talents.force*5;
 const angle=Math.atan2(player.dirY,player.dirX);
 if(player.classId==="mage"){projectiles.push({x:player.x,y:player.y,dx:Math.cos(angle),dy:Math.sin(angle),life:.7,damage});return}
 for(const e of enemies){if(e.dead||!canSeeEnemy(e))continue;const d=distance(player,e),dot=((e.x-player.x)*player.dirX+(e.y-player.y)*player.dirY)/(d||1);if(d<82&&dot>.02){damageEnemy(e,damage);moveEnemy(e,player.dirX*18,player.dirY*18)}}
};
const originalDodge=dodge;
dodge=function(){if(!activePlay())return;const before=player.dodgeCooldown;originalDodge();if(before<=0&&player.dodgeCooldown>0){soundEffect("attack");if(!player.moving){const x=player.x+player.dirX*45,y=player.y+player.dirY*45;if(!worldBlocked(x,y))teleport(x,y)}}};
useSpecialAbility=function(){
 if(!activePlay())return;
 if(!player.classId){showMessage("Escolha sua marca com Lia.");return}
 if(specialCooldown>0||player.stamina<35){showMessage("Habilidade recarregando ou vigor insuficiente.");return}
 player.stamina-=35;specialCooldown=player.classId==="rogue"?7:10;player.attackTimer=.28;let bonus=state.talents.force*4;soundEffect("skill");if(settings.shake)camera.shake=6;
 if(player.classId==="warrior"){for(const e of enemies)if(!e.dead&&canSeeEnemy(e)&&distance(player,e)<=110)damageEnemy(e,52+bonus);createDeathParticles(player.x,player.y);showMessage("Impacto do Guerreiro!")}
 else if(player.classId==="mage"){const target=enemies.filter(e=>!e.dead&&canSeeEnemy(e)&&distance(player,e)<250).sort((a,b)=>distance(player,a)-distance(player,b))[0];if(target){damageEnemy(target,65+bonus);createHitParticles(target.x,target.y);showMessage("Explosão arcana!")}else showMessage("Energia arcana liberada.")}
 else{for(let i=0;i<10;i++){const x=player.x+player.dirX*10,y=player.y+player.dirY*10;if(worldBlocked(x,y))break;player.x=x;player.y=y}for(const e of enemies)if(!e.dead&&canSeeEnemy(e)&&distance(player,e)<70)damageEnemy(e,38+bonus);player.invulnerable=.7;createDodgeParticles();showMessage("Passo espectral!")}
 updateHUD();
};
damagePlayer=function(amount,enemy){
 if(!activePlay()||player.invulnerable>0||gameOver)return;
 player.hp=Math.max(0,player.hp-Math.max(1,Math.round(amount*(state.armor?.75:1))));player.invulnerable=.65;player.hurtTimer=.25;if(settings.shake)camera.shake=7;const flash=$("damageFlash");flash.classList.add("active");setTimeout(()=>flash.classList.remove("active"),130);soundEffect("hit");
 if(enemy){const dx=player.x-enemy.x,dy=player.y-enemy.y,len=Math.hypot(dx,dy)||1;let nx=player.x+dx/len*20,ny=player.y+dy/len*20;if(!worldBlocked(nx,ny)){player.x=nx;player.y=ny}}
 if(player.hp<=0){gameOver=true;paused=true;clearInput();showDeathPanel();soundEffect("death");showMessage("A floresta venceu. Retorne ao refúgio.")}
 updateHUD();
};
restartPlayer=function(){gameOver=false;paused=false;player.hp=player.maxHp;player.stamina=player.maxStamina;player.invulnerable=2;survival.hunger=Math.max(survival.hunger,45);survival.thirst=Math.max(survival.thirst,45);state.insideCave=false;state.gold=Math.floor(state.gold*.85);teleport(state.respawn?.x??shelter.x,state.respawn?.y??(shelter.y+46));hideDeathPanel();updateHUD();showMessage("Você voltou ao refúgio. Perdeu 15% do ouro.")};
function canSeeEnemy(e){return state.insideCave?e.type==="boss":e.type!=="boss"}
updateEnemies=function(dt){
 for(const e of enemies){if(e.dead||!canSeeEnemy(e))continue;e.hitTimer=Math.max(0,e.hitTimer-dt);e.attackTimer=Math.max(0,e.attackTimer-dt);e.attackCooldown=Math.max(0,e.attackCooldown-dt);let d=distance(e,player);
 if(e.windup>0){e.windup-=dt;e.state="windup";if(e.windup<=0){e.attackTimer=.2;e.attackCooldown=e.attackInterval;if(d<e.attackRange+(e.type==="boss"?20:13))damagePlayer(e.damage,e)}continue}
 if(isSafe()&&!state.insideCave){e.state="idle";continue}
 if(d<e.detectionRange){e.directionX=(player.x-e.x)/(d||1);e.directionY=(player.y-e.y)/(d||1);if(d>e.attackRange){e.state="chase";moveEnemy(e,e.directionX*e.speed*dt,e.directionY*e.speed*dt)}else if(e.attackCooldown<=0){e.windup=e.type==="boss"?.75:.38;e.state="windup"}}
 else if(distance(e,{x:e.homeX,y:e.homeY})>160){let d0=distance(e,{x:e.homeX,y:e.homeY});moveEnemy(e,(e.homeX-e.x)/d0*e.speed*.5*dt,(e.homeY-e.y)/d0*e.speed*.5*dt)}
 else if(e.type!=="boss")updateEnemyWander(e,dt);
 }
 for(const p of projectiles){p.x+=p.dx*410*dt;p.y+=p.dy*410*dt;p.life-=dt;if(worldBlocked(p.x,p.y,3))p.life=0;for(const e of enemies)if(p.life>0&&!e.dead&&canSeeEnemy(e)&&distance(p,e)<(e.type==="boss"?32:19)){damageEnemy(e,p.damage);p.life=0;break}}
 projectiles=projectiles.filter(p=>p.life>0);
 for(const t of floatingText){t.t+=dt;t.y-=dt*18}floatingText=floatingText.filter(t=>t.t<.7);
 const b=enemies.find(e=>e.type==="boss");show("bossHud",state.insideCave&&b&&!b.dead);if(b)setWidth("bossBar",b.hp/b.maxHp*100);
};
updateSurvival=function(dt){
 survival.hunger=Math.max(0,survival.hunger-dt*.075);survival.thirst=Math.max(0,survival.thirst-dt*.115);
 if(survival.hunger<=0||survival.thirst<=0){survival.damageTimer+=dt;if(survival.damageTimer>5){survival.damageTimer=0;damagePlayer(5)}}else survival.damageTimer=0;
 if(isSafe()){survival.thirst=Math.min(100,survival.thirst+dt*.18);player.hp=Math.min(player.maxHp,player.hp+.65*dt)}
};
updatePlayerRecovery=function(){};
function mapOpen(){if(!activePlay())return;openModal("mapPanel");renderMap()}
function renderMap(){
 const c=$("worldMap"),r=c.getBoundingClientRect(),w=Math.max(240,r.width),h=Math.max(180,r.height);c.width=w;c.height=h;let m=c.getContext("2d");const sx=w/world.width,sy=h/world.height;m.fillStyle="#24362e";m.fillRect(0,0,w,h);
 for(let y=0;y<world.height;y+=100)for(let x=0;x<world.width;x+=100){m.fillStyle=biomeAt(x,y)==="swamp"?"#35433b":biomeAt(x,y)==="ruin"?"#55534a":hash(x,y)>.5?"#2c4034":"#24372d";m.fillRect(x*sx,y*sy,100*sx+1,100*sy+1)}
 m.strokeStyle="#6f7860";m.lineWidth=2;for(const r of routes){m.beginPath();m.moveTo(r[0]*sx,r[1]*sy);m.lineTo(r[2]*sx,r[3]*sy);m.stroke()}
 m.beginPath();for(let y=0;y<=world.height;y+=20){let x=riverX(y)*sx;if(y===0)m.moveTo(x,0);else m.lineTo(x,y*sy)}m.strokeStyle="#537d88";m.lineWidth=5;m.stroke();
 for(const p of points){if(p.id==="sanctum"&&!state.insideCave)continue;const known=state.discoveries.includes(p.id);m.fillStyle=known?"#e2c78a":"#b0ad93";m.beginPath();m.arc(p.x*sx,p.y*sy,known?4:3,0,Math.PI*2);m.fill();m.font="9px sans-serif";m.fillText(known?p.name.split(" ").slice(0,2).join(" "):"?",p.x*sx+5,p.y*sy-5)}
 for(const b of state.structures){m.fillStyle="#e49b6a";m.fillRect(b.x*sx-2,b.y*sy-2,4,4)}
 m.fillStyle="#f4efe0";m.beginPath();m.arc(player.x*sx,player.y*sy,5,0,Math.PI*2);m.fill();m.strokeStyle="#d6a75c";m.stroke();
}
const oldUpdate=updateGame;
updateGame=function(dt){
 if(!activePlay())return;state.playSeconds+=dt;oldUpdate(dt);if(!settings.shake)camera.shake=0;
 const p=landmarkAt(player.x,player.y);if(p&&(!state.insideCave&&p.id!=="sanctum"||state.insideCave)){setText("locationName",p.name);setText("locationSubtitle",p.subtitle);if(!state.discoveries.includes(p.id)){state.discoveries.push(p.id);addXP(25);showMessage("Local descoberto: "+p.name);log("Descobriu "+p.name)}}
 else{setText("locationName",biomeAt(player.x,player.y)==="swamp"?"Pântano das Lanternas":"Floresta Sombria");setText("locationSubtitle","Explore com cautela.")}
 if(state.insideCave&&distance(player,points[5])>245)teleport(3280,520);
 if(!state.insideCave&&distance(player,points[5])<240)teleport(3010,520);
 if(worldDay>state.lastDay){state.lastDay=worldDay;for(const a of [woods,stones,mushrooms])for(const it of a)if(it.collected&&hash(it.x,it.y,worldDay)>.65)it.collected=false;for(const e of enemies)if(e.dead&&e.type!=="boss"&&!e.elite&&hash(e.homeX,e.homeY,worldDay)>.45){Object.assign(e,enemyAt(e.type,e.homeX,e.homeY,e.id))}}
 if(state.playSeconds-lastSaveTime>45){lastSaveTime=state.playSeconds;saveGame(true)}
};
drawPauseOverlay=function(){};
function saveGameV17(silent=false){
 if(!state||titleActive||!player.classId||gameOver)return false;
 const data={version:17,seed:state.seed,player:{...player},resources:{...resources},craftedItems:{...craftedItems},survival:{...survival},state:{...state},progress:{experience,playerLevel,experienceRequired,worldTime,worldDay,weather},collected:[...woods,...stones,...mushrooms].filter(i=>i.collected).map(i=>i.id),enemies:enemies.map(e=>({...e}))};
 const ok=setStore(activeSaveKey(),data);if(!silent){setText("saveStatus",ok?"Jornada salva neste dispositivo.":"Não foi possível salvar.");showMessage(ok?"Jornada salva.":"Falha no armazenamento.");}syncContinue();return ok;
}
saveGame=saveGameV17;
function resetWorld(seed){
 state=newState(seed);Object.assign(player,initialPlayer);player.weaponBonus=player.gatherBonus=0;player.moving=false;
 resources={wood:0,stone:0,mushroom:0,strange:0};craftedItems={campfire:0,axe:0,sword:0,potion:0};Object.assign(survival,{hunger:100,thirst:100,damageTimer:0});
 experience=0;playerLevel=1;experienceRequired=100;questStage=0;specialCooldown=0;lastSaveTime=0;worldTime=8;worldDay=1;weather="clear";weatherTimer=60;gameOver=false;paused=false;inventoryOpen=false;generateRebirthWorld();initializeEnemies();teleport(shelter.x,shelter.y+46);clearInput();
}
function restore(data){
 if(!data||data.version!==17||!data.state||!data.player||!data.resources||!data.progress)return false;
 resetWorld(data.seed);Object.assign(state,data.state);Object.assign(player,data.player);Object.assign(resources,data.resources);Object.assign(craftedItems,data.craftedItems);Object.assign(survival,data.survival);
 const pr=data.progress;experience=pr.experience||0;playerLevel=pr.playerLevel||1;experienceRequired=pr.experienceRequired||100;questStage=state.quest;worldTime=Number.isFinite(pr.worldTime)?pr.worldTime:8;worldDay=pr.worldDay||1;weather=pr.weather||"clear";
 const collected=new Set(data.collected||[]);for(const it of [...woods,...stones,...mushrooms])it.collected=collected.has(it.id);
 const saved=new Map((data.enemies||[]).map(e=>[e.id,e]));for(const e of enemies)if(saved.has(e.id))Object.assign(e,saved.get(e.id));if(state.bossDefeated){let b=enemies.find(e=>e.type==="boss");if(b){b.dead=true;b.hp=0}}
 player.hp=clamp(player.hp||player.maxHp,1,player.maxHp);if(!Number.isFinite(player.x)||!Number.isFinite(player.y)||worldBlocked(player.x,player.y,10)){state.insideCave=false;teleport(shelter.x,shelter.y+46)}else teleport(player.x,player.y);lastSaveTime=state.playSeconds;return true;
}
function closeAll(){for(const id of menus)show(id,false);inventoryOpen=false;clearInput()}
function enterGame(){titleActive=false;closeAll();paused=false;gameOver=false;updateHUD();updateQuest();updateWorldTimeDisplay();syncMusic();if(!player.classId)showMessage("Fale com Lia, logo ao lado do abrigo.",4)}
function syncContinue(){$("continueGameButton").disabled=!safeJSON(activeSaveKey())&&!(saveSlot===1&&safeJSON("darkwood-fantasy-save-v4"))}
loadGame=function(){const data=safeJSON(activeSaveKey());if(restore(data)){enterGame();showMessage("Jornada restaurada.");return true}
 // Preserve essential progression from the old V4 format. Old maps had no stable seed.
 const old=saveSlot===1?safeJSON("darkwood-fantasy-save-v4"):null;if(old?.version===4&&old.player&&old.resources){resetWorld(Date.now());Object.assign(player,old.player);Object.assign(resources,old.resources);Object.assign(craftedItems,old.craftedItems||{});Object.assign(survival,old.survival||{});experience=old.progression?.experience||0;playerLevel=old.progression?.playerLevel||1;experienceRequired=old.progression?.experienceRequired||100;state.quest=player.classId?1:0;state.skillPoints=Math.max(0,playerLevel-1);teleport(shelter.x,shelter.y+46);enterGame();saveGame(true);showMessage("Progresso antigo migrado. O mapa foi reconstruído.");return true}
 showMessage("Nenhum salvamento compatível.");return false};
function titleScreen(){closeAll();titleActive=true;paused=true;show("titlePanel");show("bossHud",false);syncContinue();syncMusic();if(typeof drawTitleArt==="function")drawTitleArt()}
togglePause=function(){if(titleActive||gameOver)return;if(opened("pausePanel")){resumeGame();return}if(modalOpen())return;paused=true;openModal("pausePanel")};
resumeGame=function(){closeModal("pausePanel");paused=false;clearInput();syncMusic()};
function openSettings(){menuBeforeSettings=titleActive;closeModal(titleActive?"titlePanel":"pausePanel");openModal("settingsPanel");$("musicEnabled").checked=settings.music;$("effectsEnabled").checked=settings.effects;$("volumeControl").value=settings.volume;$("qualityControl").value=settings.quality;$("shakeEnabled").checked=settings.shake}
function closeSettings(){closeModal("settingsPanel");show(menuBeforeSettings?"titlePanel":"pausePanel");}
const oldRender=renderGame;
renderGame=function(){if(!settings.shake)camera.shake=0;oldRender()};
function bindRebirthUI(){
 const details=document.createElement("p");details.className="story-block";details.id="rebirthSupplies";document.querySelector(".inventory-content").append(details);
 const upgrades=document.createElement("div");upgrades.className="rebirth-grid";upgrades.append(cardButton("Lâmina de ferro","Ferro ×3 · Madeira ×2 · +22 dano",()=>equipUpgrade("blade")),cardButton("Armadura de couro","Couro ×3 · Ferro ×2 · −25% dano recebido",()=>equipUpgrade("armor")));$("inventoryEquipment").append(upgrades);
 const consumables=document.createElement("div");consumables.id="rebirthConsumables";consumables.className="rebirth-grid";consumables.append(cardButton("Beber água","Restaura sede.",drink),cardButton("Comer","Carne ou cogumelos.",eatFood),cardButton("Usar poção","Recupera 45 de vida.",()=>{if(craftedItems.potion>0&&player.hp<player.maxHp){craftedItems.potion--;player.hp=Math.min(player.maxHp,player.hp+45);updateHUD();showMessage("Poção usada.")}else showMessage("Sem poção ou vida cheia.")}));document.querySelector(".inventory-content").append(consumables);consumables.hidden=true;
 document.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>switchTab(b.dataset.tab));
 $("specialButton").querySelector("small").id="specialButtonLabel";
 setBtn("newGameButton",()=>{if(safeJSON(activeSaveKey())&&!confirm("Iniciar nova jornada? O salvamento anterior será substituído após escolher a classe."))return;if(typeof openCharacterCreator==="function")openCharacterCreator();else{resetWorld(Date.now());enterGame()}});
 setBtn("continueGameButton",loadGame);setBtn("titleButton",()=>{saveGame(true);titleScreen()});
 setBtn("settingsButton",openSettings);setBtn("titleSettingsButton",openSettings);
 setBtn("journalButton",openJournal);setBtn("buildButton",openBuild);setBtn("drinkButton",drink);setBtn("dialogueClose",closeDialogue);setBtn("dialogueContinue",closeDialogue);
 document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>{if(b.dataset.close==="settingsPanel")closeSettings();else closeModal(b.dataset.close)});
 // Existing map button handler is replaced with this wrapper by the base setup guard below.
 const mapButton=$("mapButton");mapButton.addEventListener("click",()=>{if(opened("mapPanel")){clearInput();renderMap()}else mapOpen()});
 for(const [id,key]of [["musicEnabled","music"],["effectsEnabled","effects"],["volumeControl","volume"],["qualityControl","quality"],["shakeEnabled","shake"]])$(id).addEventListener("input",e=>{settings[key]=e.target.type==="checkbox"?e.target.checked:key==="volume"?Number(e.target.value):e.target.value;setStore(SETTINGS_KEY,settings);syncMusic()});
 window.addEventListener("keydown",e=>{
  const k=e.key.toLowerCase();if(["arrowup","arrowdown","arrowleft","arrowright"," "].includes(k))e.preventDefault();
  if(k==="escape"){e.preventDefault();if(e.repeat)return;if(opened("settingsPanel"))closeSettings();else if(opened("inventoryPanel"))toggleInventory();else if(opened("mapPanel"))closeModal("mapPanel");else if(opened("journalPanel"))closeModal("journalPanel");else if(opened("buildPanel"))closeModal("buildPanel");else if(opened("dialoguePanel"))closeDialogue();else if(opened("classSelection"))closeModal("classSelection");else if(typeof closeFinalModal==="function"&&closeFinalModal()){}else if(typeof closeChroniclesModal==="function"&&closeChroniclesModal()){}else togglePause();return}
  if(k==="i"||k==="b"){if(!e.repeat&&(activePlay()||inventoryOpen))toggleInventory();return}
  if(!activePlay())return;keysDown.add(k);if(e.repeat)return;
  const actions={g:()=>typeof openAdventure==="function"&&openAdventure(),h:()=>typeof toggleMount==="function"&&toggleMount(),n:()=>typeof openCodex==="function"&&openCodex(),r:()=>typeof guard==="function"&&guard(),e:interact," ":attack,j:attack,k:dodge,q:useSpecialAbility,m:mapOpen,l:openJournal,c:openBuild,t:drink,p:usePotion,f:eatFood};
  if(actions[k])actions[k]();
 },{passive:false});
 // Releasing run outside its button must not leave sprint stuck.
 window.addEventListener("pointerup",e=>{if(e.target!==$("joystick")&&e.target!==$("joystickKnob"))movementInput.running=false});
 window.addEventListener("pagehide",()=>{if(!titleActive&&!gameOver)saveGame(true)});
 window.addEventListener("resize",()=>{if(opened("mapPanel"))renderMap();if(titleActive&&typeof drawTitleArt==="function")drawTitleArt()});
}
function bootRebirth(){
 settings={...defaultSettings,...(safeJSON(SETTINGS_KEY)||{})};
 state=newState(73129);generateRebirthWorld();initializeDarkwood();bindRebirthUI();show("classSelection",false);titleScreen();updateHUD();updateQuest();
}
// V25 loads the Chronicles modules before booting.
