// Real-browser regression test for the static game. Requires Playwright + Chromium.
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),types={'.html':'text/html','.js':'application/javascript','.css':'text/css','.webp':'image/webp','.mp3':'audio/mpeg','.json':'application/json'};
const server=http.createServer((req,res)=>{const p=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname.replace(/\/$/,'/index.html'));if(req.url==='/favicon.ico'){res.writeHead(204).end();return}if(!p.startsWith(root+path.sep)||!fs.existsSync(p)||!fs.statSync(p).isFile()){res.writeHead(404).end();return}res.writeHead(200,{'content-type':types[path.extname(p)]||'application/octet-stream'});fs.createReadStream(p).pipe(res)});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let browser;
 try{
 browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});
 const url='http://127.0.0.1:'+server.address().port+'/';
 const results=[];
 for(const size of [{width:360,height:740},{width:412,height:850},{width:1280,height:720},{width:740,height:360}]){
  const context=await browser.newContext({viewport:size,deviceScaleFactor:size.width<800?2:1,hasTouch:size.width<800,isMobile:size.width<800});
  const page=await context.newPage(),errors=[],failed=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('response',r=>{if(r.status()>=400)failed.push(r.status()+' '+r.url())});
  await page.goto(url,{waitUntil:'load'});await page.locator('#newGameButton').waitFor({state:'visible'});
  await page.waitForFunction(()=>ascSprites45.bosses.filter(Boolean).length===6&&ascSprites45.creatures.filter(Boolean).length===6&&masterpieceSprites50.npcs.filter(Boolean).length===6&&masterpieceSprites50.props.filter(Boolean).length===6&&animationAtlas51.turn.filter(Boolean).length===8&&animationAtlas51.action.filter(Boolean).length===8&&worldArt52.terrain.filter(Boolean).length===8&&worldArt52.landmarks.filter(Boolean).length===6&&worldArt52.furniture.filter(Boolean).length===8,null,{timeout:12000});
  // Real controls: create a character, close intro/tutorial, begin walking, choose class.
  await page.locator('#newGameButton').click();await page.locator('#heroName').fill('Aren');await page.locator('#beginJourney').click();await page.locator('#cinematicSkip').click();await page.locator('#tutorialStart').click();
  await page.waitForFunction(()=>!titleActive&&activePlay());
  const before=await page.evaluate(()=>({x:player.x,y:player.y}));
  await page.keyboard.down('d');await page.waitForTimeout(250);await page.keyboard.up('d');await page.waitForTimeout(100);
  const moved=await page.evaluate(()=>distance(player,{x:1800,y:1396}));assert.ok(moved>4,'Player should move with real keyboard');
  await page.evaluate(()=>teleport(npcs[0].x,npcs[0].y));await page.locator('#interactButton').click();await page.locator('#dialogueChoices button').first().click();await page.locator('#chooseWarrior').click();
  assert.equal(await page.evaluate(()=>player.classId),'warrior');await page.evaluate(()=>{openDialogue({id:'lia',name:'Lia'},'Obrigada por sua bondade.')});assert.ok(await page.locator('#npcPortrait.lia-relief').isVisible());await page.evaluate(()=>closeDialogue());
  await page.locator('#journalButton').click();await page.locator('#memoryJournal45').waitFor({state:'visible'});assert.equal(await page.locator('#memoryJournal45 .codex-card').count(),4);await page.locator('[data-close="journalPanel"]').click();
  assert.ok(await page.locator('#eclipseJournal50 .codex-card').count()>=2);await page.locator('#mapButton').click();assert.ok(await page.locator('#worldMap').isVisible());await page.locator('#closeMap').click();
  await page.evaluate(()=>{state.quest=9;state.water=8;refreshEvents45(true);teleport(memorySites[0].x,memorySites[0].y)});
  await page.locator('#interactButton').click();await page.locator('#dialogueChoices button').first().click();await page.locator('#dialogueChoices button').first().click();
  assert.equal(await page.evaluate(()=>journey45().memories.letter),'return');
  await page.evaluate(()=>{state.quest=20;state.vault.opened=true;enterInstance('vault');teleport(vaultBossPos.x-80,vaultBossPos.y);bossPattern(enemies.find(e=>e.type==='vaultKeeper'));renderGame()});
  await page.waitForTimeout(160);assert.equal(await page.evaluate(()=>darkwoodRenderError),'');assert.ok(await page.locator('#bossHud').isVisible());
  if(process.env.DARKWOOD_BROWSER_SCREENSHOTS)await page.screenshot({path:path.join(process.env.DARKWOOD_BROWSER_SCREENSHOTS,'boss-'+size.width+'.png')});
  await page.evaluate(()=>{leaveInstance();journey45().memories.echo='release';revealEclipse50();enterInstance('eclipse');startEclipse50();renderGame()});await page.waitForTimeout(100);assert.ok(await page.locator('#eclipseHud50').isVisible());await page.evaluate(()=>{leaveInstance();teleport(1800,1396);worldTime=12;weather='clear';clearAscCombat45();renderGame()});
  await page.waitForTimeout(100);if(process.env.DARKWOOD_BROWSER_SCREENSHOTS)await page.screenshot({path:path.join(process.env.DARKWOOD_BROWSER_SCREENSHOTS,'game-'+size.width+'.png')});
  await page.evaluate(()=>{weather="storm";updateWorldTimeDisplay();renderGame()});assert.equal(await page.locator("#weatherText").textContent(),"Tempestade");await page.evaluate(()=>{weather="clear";updateWorldTimeDisplay();renderGame()});
  // Real DOM viewport and control visibility, no clipped buttons.
  const layout=await page.evaluate(()=>{const ids=['attackButton','joystick','questBox','pauseButton','mapButton'];return ids.map(id=>{const q=document.getElementById(id).getBoundingClientRect();return {id,x:q.x,y:q.y,w:q.width,h:q.height,visible:q.width>0&&q.height>0&&q.left>=-2&&q.top>=-2&&q.right<=innerWidth+2&&q.bottom<=innerHeight+2}})});
  assert.ok(layout.every(x=>x.visible),JSON.stringify(layout));
  await page.evaluate(()=>saveGame(true));await page.reload({waitUntil:'load'});await page.locator('#continueGameButton').click();await page.waitForFunction(()=>!titleActive);
  assert.equal(await page.evaluate(()=>journey45().memories.letter),'return');
  const perf=await page.evaluate(()=>new Promise(resolve=>{let count=0,first=performance.now();function sample(t){count++;if(t-first>=650)resolve(Math.round(count*1000/(t-first)));else requestAnimationFrame(sample)}requestAnimationFrame(sample)}));
  assert.equal(errors.length,0,errors.join('\n'));assert.equal(failed.length,0,failed.join('\n'));
  results.push({viewport:size,approximateHeadlessFPS:perf,errors:errors.length,requestsFailed:failed.length});await context.close()
 }
 console.log(JSON.stringify(results,null,2));console.log('PASS: real Chromium, 4 viewports, rendered art, keyboard, UI, narrative choices, boss, controls, journal, map and save/reload.');
 }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
