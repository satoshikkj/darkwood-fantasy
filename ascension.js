// DARKWOOD FANTASY — ASCENSION (V36–V45)
// Extends the shipped game without replacing or invalidating the V17 save schema.
"use strict";
const V45_DEFAULT=()=>({memories:{},decisions:{},chronicle:[],events:{day:0,items:[]},resolve:0,stats:{parries:0,dodges:0,events:0,memories:0,empowered:0},waypoint:null,endingWitness:null});
const newState35=newState;
newState=function(seed){const s=newState35(seed);s.ascension=V45_DEFAULT();return s};
function journey45(){if(!state.ascension)state.ascension=V45_DEFAULT();return state.ascension}
function remember45(line){const a=journey45();if(!a.chronicle.includes(line)){a.chronicle.push(line);a.chronicle=a.chronicle.slice(-24)}}
function trust45(id,delta){const r=relationship(id);r.trust=clamp((r.trust||0)+delta,0,100)}
const memorySites=[
 {id:"letter",name:"Carta que não chegou",x:1840,y:1510,unlock:2,region:"Clareira do Despertar",speaker:"Uma carta manchada",title:"A última promessa",intro:"O papel foi costurado ao couro de uma velha bolsa. A caligrafia é de Lia. Ela prometeu trazer o irmão de volta antes da primeira neve. Abaixo, uma frase foi riscada: «Se eu esquecer seu rosto, procure a lanterna.»",options:[
 {id:"return",label:"Entregar a carta a Lia",result:"Lia segura a carta com as duas mãos. Pela primeira vez, diz o nome do irmão: Eron. Ela não deseja vingança; deseja lembrar.",trust:18,gold:0},
 {id:"keep",label:"Guardar a carta para investigar sozinho",result:"Você guarda o nome de Eron. Talvez a verdade seja perigosa demais para ser prometida antes de ser encontrada.",trust:0,gold:10}]},
 {id:"ledger",name:"Livro dos desaparecidos",x:890,y:946,unlock:7,region:"Vila de Cinzabruma",speaker:"O livro de Maelis",title:"Quem foi apagado",intro:"Entre nomes riscados, você encontra Eron, seguido por famílias inteiras. Uma assinatura da Ordem aparece ao lado de pedidos de abrigo rejeitados. Maelis confessa que escondeu o registro durante anos.",options:[
 {id:"publish",label:"Expor o registro aos moradores",result:"Os nomes são lidos na praça. Algumas famílias choram; outras pedem justiça. Os Peregrinos oferecem proteção à vila.",pilgrims:18,order:-8,trust:8,gold:12},
 {id:"protect",label:"Entregar o registro a Maelis em segredo",result:"Maelis promete reconstruir os nomes sem colocar os sobreviventes em risco. A Ordem concede provisões, mas a vila ainda desconhece parte da verdade.",pilgrims:-3,order:14,trust:3,gold:25}]},
 {id:"oath",name:"Pedra do juramento",x:3850,y:1510,unlock:9,region:"Encruzilhada dos Sinos",speaker:"Um soldado sem rosto",title:"A testemunha",intro:"Uma lembrança do soldado mostra o instante em que recebeu a ordem de abandonar uma família no bosque. Ele não obedeceu. O Véu consumiu seu nome por isso. Agora pede que alguém escolha o destino de sua história.",options:[
 {id:"mercy",label:"Preservar o nome do soldado",result:"Você grava um nome que ninguém mais pode ler. Um pequeno círculo de luz nasce sob a pedra. Sua história não será reduzida à culpa.",pilgrims:12,trust:8,gold:0},
 {id:"evidence",label:"Levar a lembrança como prova contra o reino",result:"A lembrança se cristaliza. Ivar recebe a evidência e não consegue mais negar que seu juramento teve um preço.",order:10,trust:1,gold:20}]},
 {id:"echo",name:"Lanterna de Eron",x:4010,y:3355,unlock:16,region:"Capela Submersa",speaker:"A lembrança de Eron",title:"Não me procure na escuridão",intro:"Na água parada, o rosto do jovem se parece com Lia. Eron revela que não foi morto pelo Véu: ofereceu sua memória para fechar a passagem e salvar outros viajantes. A lanterna ainda guarda sua última vontade.",options:[
 {id:"release",label:"Libertar a memória de Eron",result:"A lanterna se apaga devagar. Eron pede que Lia continue vivendo, sem esperar por um retorno impossível.",pilgrims:15,trust:20,gold:0},
 {id:"preserve",label:"Preservar sua história na lanterna",result:"O fogo muda de cor. Eron será lembrado, embora sua voz permaneça distante. Lia deverá escolher o que fará com essa lembrança.",order:10,trust:10,gold:10}]}
];
function availableMemories45(){return memorySites.filter(m=>state.quest>=m.unlock)}
function readMemory45(m){
 const a=journey45(),old=a.memories[m.id];
 if(old){const opt=m.options.find(o=>o.id===old);openDialogue({name:m.speaker,portrait:"echo"},m.title+"\n\n"+(opt?.result||m.intro));return}
 openDialogue({name:m.speaker,portrait:"echo"},m.intro,m.options.map(o=>[o.label,()=>chooseMemory45(m,o)]));
}
function chooseMemory45(m,opt){
 const a=journey45();if(a.memories[m.id])return;
 a.memories[m.id]=opt.id;a.stats.memories++;state.gold+=(opt.gold||0);state.reputation.order+=(opt.order||0);state.reputation.pilgrims+=(opt.pilgrims||0);trust45("lia",opt.trust||0);
 if(m.id==="echo"){state.spiritFragments+=3;addGear(opt.id==="release"?"moonCharm":"crownCharm")}
 if(m.id==="letter")state.herbs+=2;
 addXP(90);remember45(m.title+" — "+opt.label+". "+opt.result);saveGame(true);soundEffect("memory");
 openDialogue({name:m.speaker,portrait:"echo"},opt.result,[["Voltar à jornada",closeDialogue]]);
}
const dialogue35=openDialogue;
openDialogue=function(npc,text,choices=[]){
 const a=state?.ascension;let additional=[];
 if(npc.id==="lia"&&state.quest>=7&&a?.memories.letter&&!a.decisions.liaLetter){
  additional.push(["Perguntar sobre Eron",()=>{a.decisions.liaLetter=true;trust45("lia",10);remember45("Lia contou que Eron escolheu proteger os outros viajantes.");saveGame(true);dialogue35(npc,"Eu passei anos culpando a floresta, mas Eron sempre acreditou que ninguém deveria ficar para trás. Você me lembrou quem ele era.",[["Prometer lembrar com ela",()=>{trust45("lia",7);saveGame(true);closeDialogue()}],["Respeitar seu silêncio",closeDialogue]])}])
 }
 if(npc.id==="lia"&&state.quest>=17&&a?.memories.echo&&!a.decisions.liaEcho){
  additional.push(["Revelar o destino de Eron",()=>{a.decisions.liaEcho=true;trust45("lia",15);remember45("Lia aprendeu a verdade sobre o irmão.");saveGame(true);dialogue35(npc,a.memories.echo==="release"?"Então ele escolheu ficar para salvar os outros. Não sei se consigo perdoar o Véu, mas posso deixar de esperar. Obrigada por trazê-lo de volta à minha memória.":"A lanterna ainda guarda sua história? Não vou pedir que ele retorne. Quero apenas que o nome dele sobreviva.",[["Ficar ao lado de Lia",closeDialogue]])}])
 }
 if(npc.id==="elder"&&a?.memories.ledger&&state.quest>=8)text+="\n\n"+(a.memories.ledger==="publish"?"As famílias finalmente falam os nomes em voz alta.":"Guardarei os nomes até que os sobreviventes estejam seguros.");
 if((npc.id==="ivar"||npc.id==="nyra")&&state.quest>=13&&a?.memories.ledger)text+="\n\n"+(state.reputation.order>state.reputation.pilgrims?"A Ordem observa com cuidado as consequências das suas escolhas.":"Os Peregrinos contam as histórias que você descobriu.");
 dialogue35(npc,text,choices.concat(additional));
};
const end35=finishCampaign;
finishCampaign=function(choice){const a=journey45();const witnessed=a.memories.echo&&a.decisions.liaEcho;const conclusion=witnessed?(choice==="liberty"?"Lia acende uma lanterna para Eron na nova aurora.":"Lia guarda a memória de Eron e caminha para um futuro sem juramentos antigos."):"Os nomes ainda não encontrados esperam por novos viajantes.";a.endingWitness=conclusion;remember45(conclusion);end35(choice);if(sceneQueue.length)sceneQueue.push({kicker:"DESTINO DAS MEMÓRIAS",title:witnessed?"A promessa de Lia":"Memórias que permanecem",text:conclusion});saveGame(true)};
// Living world: three daily encounters with a persistent result, independent of campaign stages.
const encounterAreas=[{x:1430,y:1135,name:"estrada de Cinzabruma"},{x:2260,y:1075,name:"caminho de Veyra"},{x:1290,y:1760,name:"estrada do pântano"},{x:3800,y:1450,name:"Encruzilhada dos Sinos"}];
const eventData={
 refugee:{name:"Viajante perdido",desc:"Uma viajante perdeu a água e pede ajuda.",need:"2 porções de água"},
 merchant:{name:"Mercador ambulante",desc:"Uma caravana traz provisões limitadas.",need:"8 ouro"},
 cache:{name:"Lanterna abandonada",desc:"Uma luz revela um pequeno esconderijo.",need:"Sem custo"}
};
function surface45(){return !state.instance&&!state.insideCave&&!state.dungeon}
function refreshEvents45(force=false){
 const a=journey45();if(!force&&a.events.day===worldDay)return;
 const random=rng(state.seed^(worldDay*719));const area=encounterAreas.filter(p=>p.x<3500||state.quest>=8);const offset=Math.floor(random()*area.length);
 a.events={day:worldDay,items:["refugee","merchant","cache"].map((kind,i)=>{const q=area[(i+offset)%area.length];let x=q.x,y=q.y;
 for(let k=0;k<10;k++){let a0=k*Math.PI*.2,xx=q.x+Math.cos(a0)*20,yy=q.y+Math.sin(a0)*20;if(!worldBlocked(xx,yy,10)){x=xx;y=yy;break}}
 return {id:"event-"+worldDay+"-"+kind,kind,x,y,region:q.name,resolved:false}})};
 if(!titleActive&&state.quest>=2&&worldDay>1)showMessage("Novas histórias surgiram nas estradas. Consulte o Diário.");
}
function resolveEvent45(e,accept){
 if(e.resolved)return;
 if(accept&&e.kind==="refugee"){if(state.water<2)return showMessage("Você precisa de duas porções de água.");state.water-=2;state.gold+=12;trust45("lia",4);state.reputation.pilgrims+=3}
 if(accept&&e.kind==="merchant"){if(state.gold<8)return showMessage("Ouro insuficiente.");state.gold-=8;state.herbs+=3;state.meat+=2}
 if(accept&&e.kind==="cache"){state.gold+=8;resources.strange++;state.spiritFragments++}
 e.resolved=true;e.accepted=accept;const a=journey45();a.stats.events++;remember45(eventData[e.kind].name+" — "+(accept?"Você interveio":"Você seguiu adiante")+" ("+e.region+").");if(accept)addXP(35);closeDialogue();updateHUD();saveGame(true);soundEffect("collect");showMessage(accept?"Encontro concluído.":"Você seguiu viagem.");
}
function talkEvent45(e){if(e.resolved)return showMessage("O encontro já terminou.");const d=eventData[e.kind];openDialogue({name:d.name,portrait:"echo"},d.desc,[[e.kind==="refugee"?"Oferecer água":e.kind==="merchant"?"Comprar provisões — 8 ouro":"Investigar esconderijo",()=>resolveEvent45(e,true)],["Seguir sem intervir",()=>resolveEvent45(e,false)]])}
const interaction35=interactions;
interactions=function(){
 const base=interaction35();if(!surface45())return base;
 if(state.quest>=2){for(const m of availableMemories45())if(distance(m,player)<95)base.push({...m,action:()=>readMemory45(m)});
 for(const e of journey45().events.items)if(!e.resolved&&distance(e,player)<95)base.push({...e,name:eventData[e.kind].name,action:()=>talkEvent45(e)})}
 return base
};
const routines35=updateNpcRoutines;
updateNpcRoutines=function(dt){
 if(!surface45())return;
 // Distinct morning, afternoon and evening work stations; preserve home near story landmarks.
 const shift=worldTime<6||worldTime>=20?2:worldTime>=13?1:0;
 const offsets={lia:[[0,0],[-43,20],[-27,-22]],merchant:[[0,0],[28,-26],[-14,-20]],elder:[[0,0],[-30,-13],[14,10]],soren:[[0,0],[45,8],[-23,-19]],ivar:[[0,0],[-34,0],[8,-32]],nyra:[[0,0],[32,10],[-12,-30]]};
 for(const n of npcs){const home=npcHomes.get(n.id),route=offsets[n.id];if(!home||!route||n.id==="lia"&&state.companion)continue;const [dx,dy]=route[shift],tx=home.x+dx,ty=home.y+dy,d=Math.hypot(tx-n.x,ty-n.y);n.moving=false;if(d<3)continue;
 const sx=(tx-n.x)/d*Math.min(d,dt*28),sy=(ty-n.y)/d*Math.min(d,dt*28);if(!worldBlocked(n.x+sx,n.y,7)){n.x+=sx;n.moving=true}if(!worldBlocked(n.x,n.y+sy,7)){n.y+=sy;n.moving=true}n.dirX=sx;n.dirY=sy}
};
// A spatial collision index keeps exact semantics of the old circle checks, with far fewer comparisons.
const blockedOriginal45=isBlocked,grid45={size:128,cells:new Map(),valid:false,count:0};
function buildCollision45(){
 grid45.cells.clear();for(const [items,factor] of [[trees,.65],[rocks,.7]])for(const it of items){const r=it.radius*factor,k=Math.floor(it.x/128)+","+Math.floor(it.y/128);if(!grid45.cells.has(k))grid45.cells.set(k,[]);grid45.cells.get(k).push({x:it.x,y:it.y,r})}
 grid45.valid=true;grid45.count=trees.length+rocks.length
}
isBlocked=function(x,y,r=15){
 if(!grid45.valid||grid45.count!==trees.length+rocks.length)return blockedOriginal45(x,y,r);
 const reach=r+40;for(let cy=Math.floor((y-reach)/128);cy<=Math.floor((y+reach)/128);cy++)for(let cx=Math.floor((x-reach)/128);cx<=Math.floor((x+reach)/128);cx++){for(const p of grid45.cells.get(cx+","+cy)||[]){if((x-p.x)**2+(y-p.y)**2<(r+p.r)**2)return true}}
 return false
};
const generate35=generateRebirthWorld;
generateRebirthWorld=function(){grid45.valid=false;generate35();buildCollision45()};
// Combat: class resolve, directional soft assist, distinct patterns and readable phase transitions.
const bossScripts45={
 boss:{name:"Guardião do Véu",pattern:["circle","cone","cross"],label:["Golpe de raízes","Varredura do guardião","Raízes cruzadas"],color:"#c9ad6d"},
 sentinel:{name:"Sentinela Sepultado",pattern:["line","cone","cross"],label:["Carga sepulcral","Escudo esmagador","Lanças sepulcrais"],color:"#8dd4ab"},
 vigil:{name:"Vigília da Lua",pattern:["ring","orbit","ring"],label:["Anel lunar","Órbita da lua","Eclipse"],color:"#bcd5fa"},
 herald:{name:"Arauto do Sangue",pattern:["line","orbit","cross"],label:["Investida sangrenta","Chuva rubra","Cruz do Arauto"],color:"#e99399"},
 veilKing:{name:"Rei do Véu",pattern:["cone","ring","cross"],label:["Lâmina real","Coroa de ausência","Sentença do Véu"],color:"#d0a1e9"},
 vaultKeeper:{name:"Guardião das Raízes",pattern:["orbit","cross","cone"],label:["Sementes dormentes","Raízes entrelaçadas","Fúria silvestre"],color:"#aada91"}
};
let ascCombat45={hazards:[],boss:null,phase:0,lock:null,cast:"",castLeft:0,step:0,renderTime:0};
function clearAscCombat45(){ascCombat45.hazards=[];ascCombat45.boss=null;ascCombat45.phase=0;ascCombat45.castLeft=0;ascCombat45.lock=null}
function phase45(e){return e.hp/e.maxHp<.34?3:e.hp/e.maxHp<.68?2:1}
function mark45(e,shape,p={}){
 const duration=p.duration||1.2;ascCombat45.hazards.push({owner:e.id,shape,x:p.x??player.x,y:p.y??player.y,angle:p.angle??0,r:p.r??50,inner:p.inner??0,length:p.length??180,width:p.width??28,span:p.span??.62,duration,left:duration,damage:p.damage??e.damage,color:bossScripts45[e.type]?.color||"#e9a476",zone:state.instance||state.dungeon||(state.insideCave?"cave":"surface")})
}
function zone45(){return state.instance||state.dungeon||(state.insideCave?"cave":"surface")}
function hazardContains45(h,x,y){
 const dx=x-h.x,dy=y-h.y,d=Math.hypot(dx,dy);
 if(h.shape==="circle")return d<h.r;
 if(h.shape==="ring")return d>h.inner&&d<h.r;
 const c=Math.cos(h.angle),s=Math.sin(h.angle),along=dx*c+dy*s,across=-dx*s+dy*c;
 if(h.shape==="line")return along>=-10&&along<=h.length&&Math.abs(across)<h.width;
 if(h.shape==="cone")return d<h.r&&along>=0&&Math.abs(Math.atan2(across,along))<=h.span;
 return false
}
bossPattern=function(e){
 const script=bossScripts45[e.type];if(!script)return;const phase=phase45(e),index=phase-1,kind=script.pattern[index],angle=Math.atan2(player.y-e.y,player.x-e.x),duration=(phase===3?.95:phase===2?1.10:1.30)*(currentDifficulty()==="story"?1.22:currentDifficulty()==="veteran"?.92:1),damage=e.damage+phase*3;
 const announce=script.label[index];ascCombat45.cast=announce;ascCombat45.castLeft=duration;setText("bossAttack45",announce+" · prepare-se");soundEffect("warning");
 if(kind==="circle")mark45(e,"circle",{r:60+phase*8,duration,damage});
 else if(kind==="cone")mark45(e,"cone",{x:e.x,y:e.y,angle,r:175+phase*13,span:.70,duration,damage});
 else if(kind==="line")mark45(e,"line",{x:e.x,y:e.y,angle,length:Math.min(340,distance(e,player)+90),width:25+phase*5,duration,damage});
 else if(kind==="ring")mark45(e,"ring",{x:e.x,y:e.y,r:215,inner:74-phase*7,duration,damage});
 else if(kind==="orbit"){for(let k=0;k<3+phase;k++){const a=angle+k*Math.PI*2/(3+phase);mark45(e,"circle",{x:player.x+Math.cos(a)*60,y:player.y+Math.sin(a)*60,r:31+phase*3,duration:duration+k*.09,damage})}}
 else if(kind==="cross"){for(let k=0;k<4;k++)mark45(e,"line",{x:player.x,y:player.y,angle:angle+Math.PI/2*k,length:180,width:22,duration:duration+k*.075,damage})}
 e.spellCooldown=(phase===3?3.4:phase===2?4.4:5.2);e.attackCooldown=Math.max(e.attackCooldown||0,duration+.20);e.windup=0;
};
const enemies35=updateEnemies;
updateEnemies=function(dt){
 enemies35(dt);
 const zone=zone45();const b=enemies.filter(e=>!e.dead&&bossScripts45[e.type]&&canSeeEnemy(e)&&distance(e,player)<315).sort((a,b)=>distance(a,player)-distance(b,player))[0];
 if(b){const phase=phase45(b);if(ascCombat45.boss!==b.id||ascCombat45.phase!==phase){ascCombat45.boss=b.id;ascCombat45.phase=phase;setText("bossAttack45",phase===1?"Observe os sinais antes de atacar.":phase===2?"Fase II · novos ataques":"Fase III · ataque final");soundEffect("warning")}
 if(b.type==="boss"){b.spellCooldown=(b.spellCooldown??2.8)-dt;if(b.spellCooldown<=0&&!isSafe())bossPattern(b)}
 show("bossHud");setText("bossName",bossScripts45[b.type].name.toUpperCase()+" · "+["I","II","III"][phase-1]);setWidth("bossBar",b.hp/b.maxHp*100)
 }else{ascCombat45.boss=null;ascCombat45.phase=0;setText("bossAttack45","")}
 const next=[];for(const h of ascCombat45.hazards){const owner=enemies.find(e=>e.id===h.owner);if(h.zone!==zone||!owner||owner.dead||!canSeeEnemy(owner))continue;h.left-=dt;if(h.left>0){next.push(h);continue}
 if(hazardContains45(h,player.x,player.y))damagePlayer(h.damage,owner);pushFX(h.x,h.y,h.color,h.shape==="circle"?h.r:30)}
 ascCombat45.hazards=next;ascCombat45.castLeft=Math.max(0,ascCombat45.castLeft-dt);if(b&&ascCombat45.castLeft>0)setText("bossAttack45",ascCombat45.cast+" · "+ascCombat45.castLeft.toFixed(1)+"s");
 let threats=ascCombat45.hazards.filter(h=>!bossScripts45[enemies.find(e=>e.id===h.owner)?.type]).length;
 for(const e of enemies){if(e.dead||!canSeeEnemy(e))continue;e.exposed45=Math.max(0,(e.exposed45||0)-dt);
  // Common creatures have individual tells and ranges, not only different HP values.
  const d=distance(e,player);if(!["wolf","forestCreature","wraith","shade"].includes(e.type)||d>180||isSafe()||b)continue;
  e.tactic45=(e.tactic45??(3+hash(e.homeX,e.homeY)*3))-dt;if(e.tactic45>0||threats>=2||e.windup>0)continue;
  const a=Math.atan2(player.y-e.y,player.x-e.x);e.tactic45=6+hash(e.homeY,e.homeX)*3;threats++;
  if(e.type==="wolf"){mark45(e,"line",{x:e.x,y:e.y,angle:a,length:Math.min(175,d+30),width:15,duration:.72,damage:e.damage+3});e.attackCooldown=1.1;}
  else if(e.type==="forestCreature"){mark45(e,"circle",{r:46,duration:1.1,damage:e.damage+4});e.attackCooldown=1.2;}
  else{mark45(e,"line",{x:e.x,y:e.y,angle:a,length:Math.min(210,d+38),width:18,duration:1.05,damage:e.damage});e.attackCooldown=1.15;}
 }
};
function addResolve45(n){const a=journey45();a.resolve=clamp((a.resolve||0)+n,0,100)}
const damageE35=damageEnemy;
damageEnemy=function(e,n){if(!e||e.dead)return;const before=e.hp;let multiplier=e.exposed45>0?1.22:1;if(e.type==="knight"&&n<400&&!(e.exposed45>0)&&e.windup<=0){const d=distance(e,player)||1,dot=((player.x-e.x)*(e.directionX||0)+(player.y-e.y)*(e.directionY||0))/d;if(dot>.55){multiplier*=.66;floatingText.push({x:e.x,y:e.y-36,t:0,text:"ESCUDO",color:"#c8b695"})}}damageE35(e,n*multiplier);if(e.hp<before){addResolve45(5);if(e.exposed45>0&&before-e.hp>1)floatingText.push({x:e.x,y:e.y-38,t:0,text:"EXPOSTO",color:"#bce2a1"})}};
const damageP35=damagePlayer;
damagePlayer=function(n,e){const parry=!!(e&&combat.guard>.6&&player.invulnerable<=0&&activePlay());damageP35(n,e);if(parry){e.exposed45=3;journey45().stats.parries++;addResolve45(player.classId==="warrior"?36:22);soundEffect("parry");pushFX(player.x,player.y-15,"#f4e2ae",45)}};
const dodge35=dodge;
dodge=function(){const before=player.dodgeCooldown;dodge35();if(before<=0&&player.dodgeCooldown>0){journey45().stats.dodges++;addResolve45(player.classId==="rogue"?12:5);soundEffect("step")}};
const attack35=attack;
attack=function(){
 if(!activePlay()||player.attackCooldown>0)return attack35();
 const dx=player.dirX,dy=player.dirY,g=activeGear(),range=g?.range||(player.classId==="mage"?245:88);
 if(settings.aimAssist){const len=Math.hypot(dx,dy)||1;let target=enemies.filter(e=>!e.dead&&canSeeEnemy(e)&&distance(player,e)<range+24).map(e=>({e,d:distance(player,e),dot:((e.x-player.x)*dx+(e.y-player.y)*dy)/(distance(player,e)*len||1)})).filter(o=>o.dot>.25||!player.moving&&o.d<65).sort((a,b)=>(a.d-40*a.dot)-(b.d-40*b.dot))[0];if(target){player.dirX=(target.e.x-player.x)/(target.d||1);player.dirY=(target.e.y-player.y)/(target.d||1);ascCombat45.lock={id:target.e.id,left:.7}}}
 const before=player.attackCooldown;attack35();if(player.attackCooldown===before){player.dirX=dx;player.dirY=dy}
};
const special35=useSpecialAbility;
useSpecialAbility=function(){
 const a=journey45(),ready=a.resolve>=100,before=specialCooldown;special35();
 if(!ready||before>0||specialCooldown<=0||before===specialCooldown)return;
 a.resolve=0;a.stats.empowered++;const type=player.classId;
 if(type==="warrior"){combat.guard=Math.max(combat.guard,.65);for(const e of enemies)if(!e.dead&&canSeeEnemy(e)&&distance(player,e)<150){e.exposed45=4;damageEnemy(e,35+playerLevel*2)}showMessage("JURAMENTO DE AÇO · inimigos expostos")}
 else if(type==="mage"){for(const e of enemies)if(!e.dead&&canSeeEnemy(e)&&distance(player,e)<240){e.effect="burn";e.effectTime=4;e.effectTick=.6;damageEnemy(e,34+playerLevel*2)}showMessage("CONSTELAÇÃO ARCANA · chama em cadeia")}
 else{player.invulnerable=Math.max(player.invulnerable,1.6);for(const e of enemies)if(!e.dead&&canSeeEnemy(e)&&distance(player,e)<128){e.effect="bleed";e.effectTime=4;e.effectTick=.5;damageEnemy(e,40+playerLevel*2)}showMessage("DANÇA DA SOMBRA · cortes espectrais")}
 pushFX(player.x,player.y,"#e3c18c",100);soundEffect("memory");a.resolve=0;saveGame(true)
};
// Contextual feedback uses the existing local audio engine, no external audio or service.
const sound35=soundEffect;
soundEffect=function(type){
 if(!["warning","parry","step","memory","footstep","waterstep"].includes(type))return sound35(type);
 if(!settings.effects)return;try{audioContext ||= new (window.AudioContext||window.webkitAudioContext)();if(audioContext.state==="suspended")return;const now=audioContext.currentTime,config={warning:[92,130,.22,"triangle",.048],parry:[590,180,.17,"triangle",.04],step:[125,63,.09,"triangle",.025],memory:[330,660,.40,"sine",.045],footstep:[75,42,.065,"triangle",.012],waterstep:[170,76,.085,"sine",.025]}[type],o=audioContext.createOscillator(),g=audioContext.createGain();o.type=config[3];o.frequency.setValueAtTime(config[0],now);o.frequency.exponentialRampToValueAtTime(config[1],now+config[2]);g.gain.setValueAtTime(config[4]*settings.volume/100,now);g.gain.exponentialRampToValueAtTime(.0001,now+config[2]);o.connect(g);g.connect(audioContext.destination);o.start();o.stop(now+config[2]+.01)}catch{}
};
// Journal and tracked custom objective.
function objective45(){
 const w=journey45().waypoint;if(!w)return null;
 if(w.startsWith("event-"))return journey45().events.items.find(e=>e.id===w&&!e.resolved)||null;
 return memorySites.find(m=>m.id===w&&!journey45().memories[m.id]&&state.quest>=m.unlock)||null
}
function track45(id){journey45().waypoint=id===journey45().waypoint?null:id;renderJournal();saveGame(true)}
const questTarget35=questTarget;
questTarget=function(){return surface45()&&objective45()||questTarget35()};
const journal35=renderJournal;
renderJournal=function(){
 journal35();const a=journey45(),mem=$("memoryJournal45"),events=$("eventJournal45"),history=$("decisionJournal45");if(!mem||!events||!history)return;
 mem.replaceChildren();events.replaceChildren();history.replaceChildren();
 for(const m of memorySites){const done=!!a.memories[m.id],unlocked=state.quest>=m.unlock,desc=done?m.options.find(o=>o.id===a.memories[m.id])?.label:unlocked?m.region:"Avance na campanha";const card=codexCard(m.title,desc||m.region,done?"Concluída":unlocked?"Disponível":"Fechada",done?"raro":"");if(unlocked&&!done){const b=document.createElement("button");b.className="secondary-button";b.textContent=a.waypoint===m.id?"Parar de rastrear":"Rastrear";b.onclick=()=>track45(m.id);card.append(b)}mem.append(card)}
 if(!a.events.items.length)events.append(codexCard("Sem encontro","As estradas mudarão com a próxima manhã."));
 for(const e of a.events.items){const card=codexCard(eventData[e.kind].name,e.region,e.resolved?"Concluído":"Disponível");if(!e.resolved){const b=document.createElement("button");b.className="secondary-button";b.textContent=a.waypoint===e.id?"Parar de rastrear":"Rastrear";b.onclick=()=>track45(e.id);card.append(b)}events.append(card)}
 if(!a.chronicle.length)history.append(codexCard("Nenhuma lembrança registrada","Suas decisões permanecerão aqui."));
 for(const line of [...a.chronicle].reverse().slice(0,9))history.append(codexCard("Registro",line));
 setText("journeyStats45",a.stats.memories+"/4 memórias · "+a.stats.events+" encontros · "+a.stats.parries+" aparos · "+a.stats.empowered+" técnicas lendárias")
};
function updateAscHud45(){
 const a=journey45(),visible=!titleActive&&!!player.classId;show("resolveHud45",visible);if(!visible)return;setWidth("resolveBar45",a.resolve);setText("resolveLabel45",a.resolve>=100?"TÉCNICA PRONTA · ESPECIAL":Math.floor(a.resolve)+"% · RESOLUÇÃO");$("resolveHud45").classList.toggle("ready",a.resolve>=100);
 const w=objective45();if(w&&surface45())setText("trackedObjective45",w.name||eventData[w.kind]?.name||"Memória");else setText("trackedObjective45","");show("trackedObjective45",!!w&&surface45())
}
const update35=updateGame;
let ascHudTimer45=0,foot45=0;
updateGame=function(dt){
 if(!activePlay())return;update35(dt);if(!activePlay())return;const a=journey45();
 if(surface45()&&state.quest>=2&&a.events.day!==worldDay)refreshEvents45();
 if(a.waypoint&&!objective45())a.waypoint=null;
 if(ascCombat45.lock){ascCombat45.lock.left-=dt;if(ascCombat45.lock.left<=0)ascCombat45.lock=null}
 if(player.moving){foot45-=dt;if(foot45<=0){foot45=movementInput.running?.24:.42;if(settings.footsteps)soundEffect(Math.abs(player.x-riverX(player.y))<65&&surface45()?"waterstep":"footstep")}}else foot45=0;
 ascHudTimer45+=dt;if(ascHudTimer45>.16){ascHudTimer45=0;updateAscHud45()}
};
const restore35=restore;
restore=function(data){if(!restore35(data))return false;const a=state.ascension||{},d=V45_DEFAULT();state.ascension={...d,...a,stats:{...d.stats,...a.stats},events:{...d.events,...a.events},memories:{...d.memories,...a.memories},decisions:{...d.decisions,...a.decisions},resolve:clamp(Number(a.resolve)||0,0,100)};clearAscCombat45();if(state.instance&&rooms[state.instance]){const r=rooms[state.instance];if(player.x<r.x||player.x>r.x+r.w*r.tile||player.y<r.y||player.y>r.y+r.h*r.tile||worldBlocked(player.x,player.y,10)){const p=roomPos(r,r.door.x,r.door.y-1);teleport(p.x,p.y)}}return true};
const enter35=enterGame;enterGame=function(){clearAscCombat45();enter35();if(state.quest>=2&&surface45())refreshEvents45();updateAscHud45()};
const title35=titleScreen;titleScreen=function(){clearAscCombat45();title35();show("resolveHud45",false);show("trackedObjective45",false)};
const respawn35=restartPlayer;restartPlayer=function(){clearAscCombat45();journey45().resolve=Math.floor(journey45().resolve/2);respawn35()};
const enterRoom35=enterInstance;enterInstance=function(id){clearAscCombat45();enterRoom35(id)};
const leaveRoom35=leaveInstance;leaveInstance=function(){clearAscCombat45();leaveRoom35()};
Object.assign(defaultSettings,{aimAssist:true,footsteps:true,motionReduced:false,largeText:false});
const oldSettings35=openSettings;
openSettings=function(){oldSettings35();for(const [id,k] of [["aimAssist45","aimAssist"],["footsteps45","footsteps"],["motion45","motionReduced"],["text45","largeText"]])$(id).checked=settings[k]};
function applyQuality45(){const root=$("game");root.classList.toggle("motion-reduced",settings.motionReduced);root.classList.toggle("large-text",settings.largeText);root.classList.toggle("low-quality",settings.quality==="low")}
function syncHudLayout45(){
 const root=$("game");if(!root?.style?.setProperty)return;
 const left=document.querySelector(".status-card.top-left"),right=document.querySelector(".status-card.top-right"),quest=$("questBox");
 const rr=root.getBoundingClientRect();
 if(left&&right&&quest){root.style.setProperty("--hero-end45",Math.ceil(left.getBoundingClientRect().bottom-rr.top)+"px");root.style.setProperty("--world-end45",Math.ceil(right.getBoundingClientRect().bottom-rr.top)+"px");root.style.setProperty("--quest-clear45",Math.ceil(rr.bottom-quest.getBoundingClientRect().top)+"px")}
}
function observeHud45(){if(typeof ResizeObserver==="undefined")return;const observer=new ResizeObserver(syncHudLayout45);for(const e of [document.querySelector(".status-card.top-left"),document.querySelector(".status-card.top-right"),$("questBox"),$("game")])if(e)observer.observe(e);syncHudLayout45()}
const bind35=bindRebirthUI;
bindRebirthUI=function(){bind35();for(const [id,k] of [["aimAssist45","aimAssist"],["footsteps45","footsteps"],["motion45","motionReduced"],["text45","largeText"]])$(id).addEventListener("input",e=>{settings[k]=e.target.checked;setStore(SETTINGS_KEY,settings);applyQuality45()});$("qualityControl").addEventListener("input",applyQuality45);applyQuality45();observeHud45()};
