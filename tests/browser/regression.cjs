const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base='http://127.0.0.1:4173';
const path=base+'/tests/browser/index.html';
const check=async(label,fn)=>{await fn();console.log('PASS:',label)};
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{
  const context=await browser.newContext({acceptDownloads:true,reducedMotion:'reduce'});
  let revision='v1',remoteHp=0,fail=false,calls=0;
  await context.route('**/*',async route=>{
   const url=new URL(route.request().url());
   if(url.origin!==base)return route.abort('blockedbyclient');
   if(url.pathname==='/qa-write'){
    calls++;const data=route.request().postDataJSON();
    if(fail)return route.fulfill({json:{success:false}});
    if(data.revision!==revision)return route.fulfill({json:{success:false,conflict:true}});
    remoteHp=data.payload.hp;revision='v'+(Number(revision.slice(1))+1);
    return route.fulfill({json:{success:true,revision}});
   }
   return route.continue();
  });
  await context.routeWebSocket('**/*',ws=>ws.close());
  const a=await context.newPage(),b=await context.newPage();
  const errors=[];a.on('pageerror',e=>errors.push(String(e)));b.on('pageerror',e=>errors.push(String(e)));
  await a.goto(path);await b.goto(path);await a.waitForFunction(()=>window.qa);await b.waitForFunction(()=>window.qa);
  await check('two browser tabs: CAS preserves conflicting draft',async()=>{
   assert.equal(await a.evaluate(()=>qa.stage(4,'v1')),true);
   assert.equal(await b.evaluate(()=>qa.stage(9,'v1',true)),true);
   assert.equal(await a.evaluate(()=>qa.list().length),2);
   assert.equal(await a.evaluate(()=>qa.flush()),true);
   assert.equal(await b.evaluate(()=>qa.flush()),false);
   assert.equal(remoteHp,4);
   assert.equal(await b.evaluate(()=>qa.list()[0].payload.hp),9);
  });
  await check('reload keeps draft, explicit restore does not rebase conflict',async()=>{
   await b.reload();await b.waitForFunction(()=>window.qa);
   assert.equal(await b.evaluate(()=>qa.active()),false);
   assert.equal(await b.evaluate(()=>qa.restore().payload.hp),9);
   assert.equal(await b.evaluate(()=>qa.flush()),false);
   assert.equal(await b.evaluate(()=>qa.discard()),true);
   assert.equal(await a.evaluate(()=>qa.list().length),0);
  });
  await check('network failure retains snapshot; explicit retry confirms',async()=>{
   fail=true;assert.equal(await a.evaluate(()=>qa.stage(11,'v2')),true);
   assert.equal(await a.evaluate(()=>qa.flush()),false);
   assert.equal(await b.evaluate(()=>qa.list()[0].payload.hp),11);
   fail=false;assert.equal(await a.evaluate(()=>qa.flush()),true);assert.equal(remoteHp,11);
  });
  await check('unknown revision never contacts writer',async()=>{
   const before=calls;assert.equal(await a.evaluate(()=>qa.stage(13,null)),true);
   assert.equal(await a.evaluate(()=>qa.flush()),false);assert.equal(calls,before);await a.evaluate(()=>qa.discard());
  });
  fs.mkdirSync('tests/browser/screenshots',{recursive:true});
  for(const width of [360,390,768,1440])await check('Cosmic modal, recovery banner and nested focus at '+width+'px',async()=>{
   await a.setViewportSize({width,height:width<768?800:900});
   await a.getByRole('button',{name:'Abrir modal',exact:true}).click();
   const modal=a.getByRole('dialog');await modal.waitFor();
   await a.getByRole('button',{name:'Abrir confirmação'}).click();
   const confirm=a.getByRole('alertdialog');await confirm.waitFor();
   await a.waitForFunction(()=>document.activeElement?.textContent?.trim()==='Cancelar');
   for(let i=0;i<5;i++){await a.keyboard.press('Tab');assert.equal(await confirm.evaluate(el=>el.contains(document.activeElement)),true)}
   assert.equal(await a.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
   await a.screenshot({path:'tests/browser/screenshots/modal-'+width+'.png',fullPage:true});
   await a.keyboard.press('Escape');await confirm.waitFor({state:'detached'});await modal.waitFor();
   await a.waitForFunction(()=>document.activeElement?.textContent?.trim()==='Abrir confirmação');
   await a.keyboard.press('Escape');await modal.waitFor({state:'detached'});
   await a.waitForFunction(()=>document.activeElement?.textContent?.trim()==='Abrir modal');
   assert.notEqual(await a.evaluate(()=>document.body.style.overflow),'hidden');
   assert.equal(await a.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
  });
  await check('export button downloads synthetic draft JSON',async()=>{
   const [download]=await Promise.all([a.waitForEvent('download'),a.getByRole('button',{name:'Exportar rascunho'}).click()]);
   assert.equal(download.suggestedFilename(),'aurora-rascunho.json');
   assert.deepEqual(JSON.parse(fs.readFileSync(await download.path(),'utf8')),{hp:4});
  });
  assert.deepEqual(errors,[]);console.log('Browser regression: 9 scenarios passed');
  await context.close();
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
