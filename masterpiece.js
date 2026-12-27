// DARKWOOD FANTASY — MASTERPIECE EDITION V46–V50
// Independent, backwards-compatible epilogue, combat controls and player statistics.
"use strict";
const masterpieceDefaults50=()=>({trial:{revealed:false,round:0,active:false,attempts:0,claimed:false,elapsed:0,timed:true,rewardedRun:false,best:null,clears:0},epilogue:null,track:false,stats:{attacks:0,hits:0,damage:0,received:0}});
const state45Master=newState;
newState=function(seed){const s=state45Master(seed);s.masterpiece=masterpieceDefaults50();return s};
function master50(){return state.masterpiece||(state.masterpiece=masterpieceDefaults50())}
rooms.eclipse={name:"Observatório do Eclipse",x:5500,y:3260,w:23,h:18,tile:40,safe:false,door:{x:11,y:16},entrance:{x:4760,y:3520},ritual:true};
const eclipseBrazier50=roomPos(rooms.eclipse,11,11),eclipseChest50=roomPos(rooms.eclipse,11,5);
const eclipseWaves50=[
 {name:"Os juramentos quebrados",foes:[["knight",6,6],["wolf",11,4],["knight",16,6]]},
 {name:"As vozes da noite",foes:[["vigil",11,5],["shade",5,8],["shade",17,8]]},
 {name:"O último reflexo",foes:[["veilKing",11,5]]}
];
gearCatalog.eclipseBlade={name:"Lâmina do Eclipse",slot:"weapon",rarity:"Mítico",type:"sword",damage:54,range:112,cooldown:.46,stamina:15,price:0};
gearCatalog.eclipseSeal={name:"Selo da Aurora",slot:"accessory",rarity:"Mítico",speed:.08,staminaRegen:5,price:0};
achievements.eclipse=["Além do Véu","Conclua as três provações do Observatório do Eclipse."];
function clearEclipse50(){for(let i=enemies.length-1;i>=0;i--)if(enemies[i].trial50)enemies.splice(i,1);if(state?.masterpiece)master50().trial.active=false}
function eclipseEligible50(){return state.quest>=20&&Object.keys(journey45().memories).length>=2}
function eclipseEntrance50(){
 const p=rooms.eclipse.entrance;if(state.instance||!surface45())return p;
 if(!worldBlocked(p.x,p.y,16)&&!worldBlocked(p.x,p.y+26,16))return p;
 for(let r=28;r<=168;r+=28)for(let i=0;i<12;i++){const x=p.x+Math.cos(i*Math.PI/6)*r,y=p.y+Math.sin(i*Math.PI/6)*r;if(!worldBlocked(x,y,16)&&!worldBlocked(x,y+26,16))return {x,y}}
 return p
}
function revealEclipse50(){
 if(!eclipseEligible50())return;
 const m=master50();m.trial.revealed=true;m.track=true;remember45("Lia revelou a trilha do Observatório do Eclipse, onde o Véu guarda seus últimos reflexos.");closeDialogue();saveGame(true);showMessage("Nova jornada: Observatório do Eclipse. Siga a bússola.")
}
const dialogue45Master=openDialogue;
openDialogue=function(npc,description,choices=[]){
 if(npc.id==="lia"&&state.quest>=20){
  const m=master50();choices=choices.slice();
  if(!m.epilogue)choices.push(["Conversar sobre o que vem depois",()=>{
   const ending=state.choices.ending,echo=journey45().memories.echo;
   const line=(ending==="liberty"?"A floresta voltou a respirar sem correntes.":ending==="order"?"A paz ainda precisa ser construída, e nenhum juramento pode fazer isso sozinho.":"O destino do Véu mudou para sempre.")+(echo==="release"?" A despedida de Eron foi dolorosa, mas agora consigo pensar no amanhã.":echo==="preserve"?" Levo a lanterna de Eron comigo. Sua lembrança não será uma prisão.":" Ainda existem histórias que não encontramos.");
   dialogue45Master({name:"Lia",portrait:"lia"},line+" O que faremos com o tempo que nos resta?",[["Reconstruir os caminhos",()=>sealEpilogue50("rebuild")],["Guardar os nomes esquecidos",()=>sealEpilogue50("remember")]])
  }]);
  if(eclipseEligible50()&&!m.trial.revealed)choices.push(["Perguntar pelo Observatório",()=>dialogue45Master({name:"Lia",portrait:"lia"},"Há um lugar além das árvores do sul. As estrelas se apagaram sobre ele quando o Véu nasceu. Talvez seus reflexos ainda possam ser vencidos. Não é uma dívida: vá somente se desejar.",[["Descobrir o Observatório",revealEclipse50],["Ainda não",closeDialogue]])]);
 }
 dialogue45Master(npc,description,choices)
};
function sealEpilogue50(choice){const m=master50();if(m.epilogue)return closeDialogue();m.epilogue=choice;trust45("lia",5);remember45(choice==="rebuild"?"Você e Lia escolheram reconstruir as estradas do mundo.":"Você e Lia juraram conservar os nomes daqueles que o Véu levou.");closeDialogue();saveGame(true);showMessage("Epílogo registrado no Diário.")}
const enter45Master=enterInstance,leave45Master=leaveInstance;
enterInstance=function(id){if(id==="eclipse"){if(!master50().trial.revealed||!eclipseEligible50())return showMessage("O caminho ainda está oculto.");if(!surface45())return;const original=rooms.eclipse.entrance;rooms.eclipse.entrance=eclipseEntrance50();clearEclipse50();try{return enter45Master(id)}finally{rooms.eclipse.entrance=original}}enter45Master(id)};
leaveInstance=function(){if(state.instance==="eclipse"){const t=master50().trial;if(t.active)t.timed=false;clearEclipse50()}leave45Master()};
function startEclipse50(){
 const t=master50().trial;if(state.instance!=="eclipse"||t.active||t.round>=3)return;
 clearEclipse50();clearAscCombat45();combat.hazards=[];projectiles.length=0;const wave=eclipseWaves50[t.round];
 if(t.round===0){t.attempts++;t.elapsed=0;t.timed=true}t.active=true;
 for(const [i,[type,col,row]] of wave.foes.entries()){
  const p=roomPos(rooms.eclipse,col,row),e=enemyAt(type,p.x,p.y,"eclipse-"+t.round+"-"+i);e.instance="eclipse";e.trial50=true;e.elite=!!bossScripts45[type];
  e.maxHp=Math.round(e.maxHp*(e.elite?1.1:1.35));e.hp=e.maxHp;e.spellCooldown=2.3;e.damage=Math.round(e.damage*1.09);enemies.push(e)
 }
 closeDialogue();saveGame(true);showMessage("Provação "+(t.round+1)+"/3 · "+wave.name);soundEffect("warning")
}
function eclipseRitual50(){
 const t=master50().trial;if(t.active)return showMessage("Derrote os reflexos restantes.");if(t.round===3)return showMessage("A luz repousa no altar ao norte.");
 openDialogue({name:"Braseiro do Eclipse",portrait:"echo"},"Provação "+(t.round+1)+"/3 — "+eclipseWaves50[t.round].name+". Cada vitória permanece registrada. Recupere suas forças antes de iniciar.",[["Acender o braseiro",startEclipse50],["Esperar",closeDialogue]])
}
function claimEclipse50(){
 const t=master50().trial;if(state.instance!=="eclipse"||t.round!==3||t.active)return showMessage("As três provações precisam ser vencidas.");
 if(t.rewardedRun)return showMessage("O altar já reconheceu esta vitória.");
 t.rewardedRun=true;t.clears++;if(t.timed&&t.elapsed>0)t.best=t.best===null?t.elapsed:Math.min(t.best,t.elapsed);
 if(!t.claimed){t.claimed=true;addGear("eclipseBlade");addGear("eclipseSeal");state.gold+=100;addXP(200);achievement("eclipse");remember45("Você venceu os três reflexos no Observatório. A última luz do Véu agora repousa em suas mãos.");showMessage("Tesouro mítico: Lâmina do Eclipse e Selo da Aurora.")}
 else showMessage("Provação concluída novamente. Seu registro foi atualizado.");
 updateHUD();saveGame(true)
}
function replayEclipse50(){const t=master50().trial;if(state.instance!=="eclipse"||!t.rewardedRun)return;t.round=0;t.elapsed=0;t.timed=true;t.rewardedRun=false;clearEclipse50();closeDialogue();saveGame(true);showMessage("O eclipse retornou. Acenda o braseiro para começar.")}
const interact45Master=interactions;
interactions=function(){
 const items=interact45Master(),t=master50().trial;
 if(state.instance==="eclipse"){
  items.push({id:"eclipse-ritual",name:t.active?"Braseiro em chamas":"Braseiro do Eclipse",...eclipseBrazier50,action:eclipseRitual50});
  if(t.round===3)items.push({id:"eclipse-reward",name:t.rewardedRun?"Altar da Aurora":"Receber tesouro",...eclipseChest50,action:()=>t.rewardedRun?openDialogue({name:"Altar da Aurora",portrait:"echo"},"Você já conquistou os tesouros. Pode repetir as provações para melhorar seu registro, sem recompensas duplicadas.",[["Repetir as provações",replayEclipse50],["Voltar",closeDialogue]]):claimEclipse50()});
 }else if(t.revealed&&surface45()){const p=eclipseEntrance50();if(distance(player,p)<95)items.push({id:"eclipse-entry",name:"Entrar no Observatório",...p,action:()=>enterInstance("eclipse")})}
 return items
};
const defeat45Master=defeatEnemy;
defeatEnemy=function(e){
 if(!e.trial50)return defeat45Master(e);if(e.dead)return;e.dead=true;e.hp=0;createDeathParticles(e.x,e.y);soundEffect("level");
 const t=master50().trial;if(!enemies.some(f=>f.trial50&&!f.dead)){t.active=false;t.round++;clearAscCombat45();combat.hazards=[];projectiles.length=0;player.stamina=player.maxStamina;player.hp=Math.min(player.maxHp,player.hp+Math.ceil(player.maxHp*.18));if(t.round===3)showMessage("As três provações foram vencidas. Procure o altar ao norte.");else showMessage("Provação concluída. Retorne ao braseiro.");saveGame(true)}
};
// Maintain progress across sessions without recreating dead enemies or granting duplicate reward.
const restore45Master=restore;
restore=function(data){if(!restore45Master(data))return false;const d=masterpieceDefaults50(),m=state.masterpiece||{};state.masterpiece={...d,...m,trial:{...d.trial,...m.trial,active:false},stats:{...d.stats,...m.stats}};const t=master50().trial;if(m.trial?.active)t.timed=false;t.round=clamp(Math.floor(Number(t.round)||0),0,3);if(state.instance==="eclipse"&&!t.revealed){state.instance=null;teleport(shelter.x,shelter.y+46)}clearEclipse50();return true};
const respawn45Master=restartPlayer,title45Master=titleScreen;
restartPlayer=function(){if(state.instance==="eclipse"){const t=master50().trial;if(t.active)t.timed=false;clearEclipse50()}respawn45Master()};
titleScreen=function(){if(state?.masterpiece)clearEclipse50();title45Master();show("eclipseHud50",false);show("performance50",false)};
const target45Master=questTarget;
questTarget=function(){const m=master50();if(state.instance==="eclipse")return m.trial.round<3?eclipseBrazier50:eclipseChest50;if(m.track&&m.trial.revealed&&surface45())return eclipseEntrance50();return target45Master()};
const journal45Master=renderJournal;
renderJournal=function(){
 journal45Master();const s=$("eclipseJournal50");if(!s)return;s.replaceChildren();const m=master50(),t=m.trial;
 const desc=!t.revealed?(state.quest<20?"Conclua a campanha para descobrir este segredo.":"Encontre duas memórias perdidas e converse com Lia."):"Provações: "+t.round+"/3 · Vitórias completas: "+t.clears+(t.best!==null?" · Melhor tempo ativo: "+Math.round(t.best)+" s":"");
 const card=codexCard("Observatório do Eclipse",desc,t.claimed?"Tesouro conquistado":t.revealed?"Descoberto":"Oculto",t.claimed?"mitico":"");if(t.revealed){const b=document.createElement("button");b.className="secondary-button";b.textContent=m.track?"Parar de rastrear":"Rastrear";b.onclick=()=>{m.track=!m.track;renderJournal();saveGame(true)};card.append(b)}s.append(card);
 if(m.epilogue)s.append(codexCard("Epílogo",m.epilogue==="rebuild"?"Reconstruir os caminhos.":"Guardar os nomes esquecidos.","Registrado"));
 const st=m.stats;s.append(codexCard("Registro de combate","Ataques: "+st.attacks+" · Impactos: "+st.hits+" · Dano causado: "+Math.round(st.damage)+" · Dano recebido: "+Math.round(st.received)));
};
function updateMasterHud50(){
 const m=master50(),inRoom=state.instance==="eclipse",t=m.trial;show("eclipseHud50",inRoom&&!titleActive);
 if(inRoom){const remaining=enemies.filter(e=>e.trial50&&!e.dead).length;setText("eclipseHud50",t.active?"PROVAÇÃO "+(t.round+1)+"/3 · "+remaining+" reflexo(s)":t.round===3?"VITÓRIA · Altar da Aurora":"PROVAÇÃO "+(t.round+1)+"/3 · Acenda o braseiro")}
 if(m.track&&m.trial.revealed&&surface45()&&!titleActive){setText("trackedObjective45","Observatório do Eclipse");show("trackedObjective45",true)}
}
// Combat: preserve skill effects and stamina economy, refine responsiveness and mobility.
Object.assign(gearCatalog.hunterKnife,{cooldown:.32,stamina:8});
Object.assign(gearCatalog.rootfang,{cooldown:.37,stamina:12});
Object.assign(gearCatalog.ironAxe,{damage:28,cooldown:.64,stamina:18});
Object.assign(gearCatalog.silverSpear,{cooldown:.54});Object.assign(gearCatalog.moonStaff,{cooldown:.61});
const gearStat45Master=gearStat;
gearStat=function(g){return gearStat45Master(g)+(g.slot==="weapon"?" · Intervalo "+g.cooldown.toFixed(2).replace(".",",")+" s · Vigor/s "+Math.round(g.stamina/g.cooldown):"")};
Object.assign(defaultSettings,{holdAttack:true,showFPS:false});
const input50={buffer:0,hold:null,run:null,roll:null,lastPointer:-Infinity},clear45Master=clearInput;
clearInput=function(){input50.buffer=0;input50.hold=null;input50.run=null;input50.roll=null;clear45Master()};
const attack45Master=attack;
attack=function(){
 if(!activePlay()||titleActive)return;
 if(player.attackCooldown>0||input50.roll){if(player.attackCooldown<=.24)input50.buffer=.28;return}
 const before=player.attackCooldown;attack45Master();if(before<=0&&player.attackCooldown>0){master50().stats.attacks++;input50.buffer=0}
};
const damageE45Master=damageEnemy,damageP45Master=damagePlayer;
damageEnemy=function(e,n){if(!e||e.dead)return;const hp=e.hp;damageE45Master(e,n);if(e.hp<hp){const s=master50().stats;s.hits++;s.damage+=hp-e.hp}};
damagePlayer=function(n,e){const hp=player.hp;damageP45Master(n,e);if(player.hp<hp)master50().stats.received+=hp-player.hp};
const dodge45Master=dodge;
dodge=function(){
 if(!activePlay()||titleActive)return;const before=player.dodgeCooldown,was=player.moving;let dx=movementInput.x,dy=movementInput.y;
 if(Math.hypot(dx,dy)<.05){dx=player.dirX;dy=player.dirY}const len=Math.hypot(dx,dy)||1;
 player.moving=true;dodge45Master();player.moving=was;
 if(before<=0&&player.dodgeCooldown>0){input50.roll={dx:dx/len,dy:dy/len,left:.24};player.dodgeTimer=.24;player.invulnerable=Math.max(player.invulnerable,.28)}
};
const read45Master=readKeyboardMovement,move45Master=updatePlayerMovement;
readKeyboardMovement=function(){read45Master();if(input50.run!==null)movementInput.running=true};
updatePlayerMovement=function(dt){
 if(input50.run!==null)movementInput.running=true;
 const r=input50.roll;if(r&&activePlay()){
  const step=Math.min(dt,r.left)*315,xx=player.x+r.dx*step,yy=player.y+r.dy*step;
  if(!worldBlocked(xx,player.y,13))player.x=xx;if(!worldBlocked(player.x,yy,13))player.y=yy;
  player.dirX=r.dx;player.dirY=r.dy;player.moving=true;r.left-=dt;if(r.left<=0)input50.roll=null;return
 }
 move45Master(dt)
};
const update45Master=updateGame;let masterHudTimer50=0,holdRetry50=0;
updateGame=function(dt){
 if(!activePlay())return;for(let i=enemies.length-1;i>=0;i--)if(enemies[i].trial50&&enemies[i].dead)enemies.splice(i,1);update45Master(dt);if(!activePlay())return;
 const t=master50().trial;if(state.instance==="eclipse"&&t.active)t.elapsed+=dt;
 input50.buffer=Math.max(0,input50.buffer-dt);holdRetry50=Math.max(0,holdRetry50-dt);
 const hold=settings.holdAttack&&(input50.hold!==null||keysDown.has("j")||keysDown.has(" "));
 if(!input50.roll&&player.attackCooldown<=0&&(input50.buffer>0||hold&&holdRetry50<=0)){attack();holdRetry50=player.attackCooldown>0?.16:.4}
 masterHudTimer50+=dt;if(masterHudTimer50>=.15){masterHudTimer50=0;updateMasterHud50()}
};
const settings45Master=openSettings,bind45Master=bindRebirthUI;
openSettings=function(){settings45Master();$("holdAttack50").checked=settings.holdAttack;$("fpsEnabled50").checked=settings.showFPS};
bindRebirthUI=function(){
 bind45Master();for(const [id,key] of [["holdAttack50","holdAttack"],["fpsEnabled50","showFPS"]])$(id).addEventListener("input",e=>{settings[key]=e.target.checked;setStore(SETTINGS_KEY,settings);if(!settings.showFPS)show("performance50",false)});
 const a=$("attackButton"),r=$("runButton");
 a.addEventListener("pointerdown",e=>{if(e.button!==undefined&&e.button!==0)return;if(input50.hold!==null)return;input50.hold=e.pointerId;input50.lastPointer=performance.now();try{a.setPointerCapture(e.pointerId)}catch{}attack()});
 a.addEventListener("click",e=>{if(e.detail>0&&performance.now()-input50.lastPointer<1500){e.stopImmediatePropagation();e.preventDefault()}},true);
 r.addEventListener("pointerdown",e=>{if(input50.run!==null)return;input50.run=e.pointerId;try{r.setPointerCapture(e.pointerId)}catch{}});
 const release=e=>{if(e.pointerId===input50.hold){input50.hold=null;input50.lastPointer=performance.now()}if(e.pointerId===input50.run){input50.run=null;movementInput.running=keysDown.has("shift")}};
 for(const event of ["pointerup","pointercancel","lostpointercapture"]){a.addEventListener(event,release);r.addEventListener(event,release);window.addEventListener(event,release)}
 window.addEventListener("blur",clearInput);
};
