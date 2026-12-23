const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base='http://127.0.0.1:4173';
const path=base+'/tests/browser/index.html';
const check=async(label,fn)=>{await fn();console.log('PASS:',label)};
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{
  fs.mkdirSync('tests/browser/screenshots',{recursive:true});
  await celestialCalendars(browser);
  await skeletonLoading(browser);
  await loginMotion(browser);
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
  const errors=[];for(const p of [a,b]){p.on('pageerror',e=>{errors.push(String(e));console.log('FIXTURE PAGE ERROR:',String(e))});p.on('response',res=>{if(res.status()>=400&&new URL(res.url()).origin===base)console.log('FIXTURE HTTP:',res.status(),new URL(res.url()).pathname)});p.on('console',m=>{if(m.type()==='error')console.log('FIXTURE CONSOLE:',m.text().slice(0,500))})}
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
  await a.getByRole('button',{name:'Polimento de modais sintéticos'}).click();
  for(const width of [360,390,768,1440])await check('modal polish visual contracts at '+width+'px',async()=>{
   await a.setViewportSize({width,height:width<768?800:900});
   const fixture=a.getByTestId('modal-polish-fixture');
   const checkShell=async(dialog,name,accent)=>{
    await dialog.waitFor();
    const shell=dialog.locator('.cosmic-dialog-panel').first();
    await shell.waitFor();
    const metrics=await shell.evaluate(el=>({radius:getComputedStyle(el).borderRadius,background:getComputedStyle(el).backgroundColor,width:el.clientWidth,scroll:el.scrollWidth,rect:el.getBoundingClientRect().toJSON()}));
    assert.equal(metrics.radius,'24px',name);
    assert.equal(metrics.background,'rgb(11, 8, 22)',name);
    assert.ok(metrics.scroll<=metrics.width+1,name+' horizontal overflow');
    assert.ok(metrics.rect.left>=0&&metrics.rect.right<=width+1,name+' viewport');
    const close=dialog.locator('.cosmic-close').first();
    assert.ok(await close.evaluate(el=>el.getBoundingClientRect().width>=40),name+' close target');
    if(accent)assert.equal(await dialog.evaluate(el=>getComputedStyle(el).getPropertyValue('--cosmic-accent').trim()),accent);
    await a.screenshot({path:'tests/browser/screenshots/polish-'+name+'-'+width+'.png'});
   };
   await fixture.getByTitle('Clique para abrir a história em detalhes').click();
   let dialog=a.getByRole('dialog',{name:'Background & História'});
   await checkShell(dialog,'background','#06b6d4');
   await a.keyboard.press('Escape');await dialog.waitFor({state:'detached'});
   await fixture.getByText('Novo Traço (Vantagem ou Desvantagem)',{exact:true}).click();
   dialog=a.getByRole('dialog',{name:'Adicionar Vantagem ou Desvantagem'});
   await checkShell(dialog,'trait');
   await a.keyboard.press('Escape');await dialog.waitFor({state:'detached'});
   await fixture.getByRole('button',{name:'Abrir modificador sintético'}).click();
   dialog=a.getByRole('dialog',{name:/Modificador do GM/});
   await checkShell(dialog,'gm');
   await a.keyboard.press('Escape');await dialog.waitFor({state:'detached'});
   await fixture.getByRole('button',{name:'Abrir detalhes sintéticos'}).click();
   dialog=a.getByRole('dialog',{name:/Força/});
   await checkShell(dialog,'modifier');
   await a.keyboard.press('Escape');await dialog.waitFor({state:'detached'});
   await fixture.getByRole('button',{name:'Abrir anotações sintéticas'}).click();
   dialog=a.getByRole('dialog',{name:'Anotações',exact:true});
   await checkShell(dialog,'notes','#06b6d4');
   assert.equal(await dialog.locator('.cosmic-dialog-title').first().evaluate(el=>getComputedStyle(el).whiteSpace),'nowrap');
   await dialog.getByRole('button',{name:'Nova Nota',exact:true}).waitFor();
   assert.equal(await dialog.getByText('Notificações da Ficha',{exact:true}).count(),0);
   await dialog.getByText('Nota sintética',{exact:true}).click();
   dialog=a.getByRole('dialog',{name:'Editar anotação'});
   await checkShell(dialog,'note-editor');
   await dialog.getByRole('button',{name:'Anotações',exact:true}).click();
   await dialog.waitFor({state:'detached'});dialog=a.getByRole('dialog',{name:'Anotações',exact:true});
   await a.keyboard.press('Escape');await dialog.waitFor({state:'detached'});
   await fixture.getByRole('button',{name:'Abrir campanha sintética'}).click();
   dialog=a.getByRole('dialog',{name:'Campanhas & Distribuição de EXP'});
   await checkShell(dialog,'campaign');
   await a.keyboard.press('Escape');await dialog.waitFor({state:'detached'});
   await fixture.getByRole('button',{name:'Abrir companheiro sintético'}).click();
   dialog=a.getByRole('dialog',{name:'Personagem sintético'});
   await checkShell(dialog,'peer');
   await a.keyboard.press('Escape');await dialog.waitFor({state:'detached'});
  });
  await a.getByRole('button',{name:'Polimento de modais sintéticos'}).click();
  await check('export button downloads synthetic draft JSON',async()=>{
   const [download]=await Promise.all([a.waitForEvent('download'),a.getByRole('button',{name:'Exportar rascunho'}).click()]);
   assert.equal(download.suggestedFilename(),'aurora-rascunho.json');
   assert.deepEqual(JSON.parse(fs.readFileSync(await download.path(),'utf8')),{hp:4});
  });
  await check('shared modal exit retains layer until completion and restores focus',async()=>{
   await a.emulateMedia({reducedMotion:'no-preference'});await a.getByRole('button',{name:'Abrir modal',exact:true}).click();const modal=a.getByRole('dialog');await modal.waitFor();await a.keyboard.press('Escape');await modal.locator('xpath=self::*[@data-presence="exiting"]').waitFor();await modal.waitFor({state:'detached'});await a.waitForFunction(()=>document.activeElement?.textContent?.trim()==='Abrir modal');await a.emulateMedia({reducedMotion:'reduce'});
  });
  await a.setViewportSize({width:390,height:844});await a.getByRole('button',{name:'Ferramentas de teste'}).click();
  await check('roll animation cancels on changed request or identity',async()=>{await a.emulateMedia({reducedMotion:'no-preference'});await a.getByRole('button',{name:'Iniciar animação de teste'}).click();await a.getByRole('button',{name:'Trocar solicitação'}).click();await a.waitForTimeout(500);assert.equal(await a.getByTestId('animation-count').innerText(),'0');await a.getByRole('button',{name:'Iniciar animação de teste'}).click();await a.getByRole('button',{name:'Trocar identidade'}).click();await a.waitForTimeout(500);assert.equal(await a.getByTestId('animation-count').innerText(),'0');await a.emulateMedia({reducedMotion:'reduce'});await a.getByRole('button',{name:'Iniciar animação de teste'}).click();await a.waitForFunction(()=>document.querySelector('[data-testid=animation-count]')?.textContent==='1')});
  await check('actual dice roller includes modifier and rejects oversized formula',async()=>{await a.getByRole('button',{name:'Rolar dano sintético'}).click();const dialog=a.getByRole('dialog',{name:'Rolador de dados'});await dialog.getByText('Modificador fixo: +10',{exact:true}).waitFor();await dialog.getByText(/^(11|12)$/).first().waitFor();await a.screenshot({path:'tests/browser/screenshots/dice-390.png'});await a.keyboard.press('Escape');await dialog.waitFor({state:'detached'});await a.getByRole('button',{name:'Rolar fórmula inválida'}).click();await dialog.getByRole('alert').waitFor();await a.keyboard.press('Escape');await dialog.waitFor({state:'detached'})});
  await check('actual inventory currency movement reflects actual debit',async()=>{await a.getByTestId('inventory-fixture').getByTitle('Movimentar Moedas (Incrementar / Decrementar)',{exact:true}).click();const dialog=a.getByRole('dialog',{name:'Movimentar Moedas'});await dialog.waitFor();await dialog.getByRole('button',{name:'Gastar',exact:true}).click();await dialog.getByRole('spinbutton',{name:'Valor total em cobre'}).fill('342523');assert.equal(await dialog.getByRole('spinbutton',{name:'Ouro',exact:true}).inputValue(),'34');assert.equal(await dialog.getByRole('spinbutton',{name:'Prata',exact:true}).inputValue(),'25');assert.equal(await dialog.getByRole('spinbutton',{name:'Cobre',exact:true}).inputValue(),'23');await dialog.getByRole('button',{name:'Cobre +5',exact:true}).click();assert.equal(await dialog.getByRole('spinbutton',{name:'Valor total em cobre'}).inputValue(),'342528');await dialog.getByRole('spinbutton',{name:'Valor total em cobre'}).fill('20000');await dialog.getByRole('button',{name:/Confirmar|Aplicar/}).click();await dialog.waitFor({state:'detached'});const cur=JSON.parse(await a.getByTestId('currency-state').innerText());assert.equal(cur.gold,0);assert.equal(cur.history[0].actualCopper,10000);assert.equal(cur.history[0].requestedCopper,20000);await a.screenshot({path:'tests/browser/screenshots/inventory-390.png'})});
  await check('inventory catalog mobile records, table and preserved search',async()=>{
   await a.getByRole('button',{name:'Novo Item',exact:true}).click();
   const creator=a.getByRole('dialog',{name:'Criar item'});await creator.waitFor();
   await creator.getByRole('button',{name:/Catálogo de Itens/i}).click();
   const catalog=a.getByRole('dialog',{name:'Catálogo de Itens',exact:true});await catalog.waitFor();
   const search=catalog.getByRole('textbox',{name:'Pesquisar no catálogo'});await search.fill('adaga');
   await catalog.getByRole('button',{name:'Registros',exact:true}).click();
   assert.equal(await catalog.getByRole('button',{name:'Registros',exact:true}).getAttribute('aria-pressed'),'true');
   await catalog.locator('details summary').first().click();
   await a.screenshot({path:'tests/browser/screenshots/catalog-records-390.png'});
   assert.equal(await catalog.evaluate(el=>el.scrollWidth<=el.clientWidth+2),true);
   await catalog.getByRole('button',{name:'Tabela',exact:true}).click();
   await catalog.locator('table').waitFor();await a.keyboard.press('Escape');await catalog.waitFor({state:'detached'});
   await creator.getByRole('button',{name:/Catálogo de Itens/i}).click();await catalog.waitFor();
   assert.equal(await catalog.getByRole('textbox',{name:'Pesquisar no catálogo'}).inputValue(),'adaga');
   assert.equal(await catalog.getByRole('button',{name:'Tabela',exact:true}).getAttribute('aria-pressed'),'true');
   await a.keyboard.press('Escape');await catalog.waitFor({state:'detached'});await a.keyboard.press('Escape');await creator.waitFor({state:'detached'});
  });
  await check('inventory creation retains fields across tabs and persists only on submit',async()=>{
   await a.getByRole('button',{name:'Novo Item',exact:true}).click();const creator=a.getByRole('dialog',{name:'Criar item'});await creator.waitFor();
   const name=creator.getByPlaceholder('Ex: Espada Longa, Aljava Élfica, Luvas de Couro...');await name.fill('Fixture item modular');
   await creator.getByRole('tab',{name:'EXTRAS',exact:true}).click();await creator.getByPlaceholder('História, aparência ou anotações do item...').fill('Descrição de teste');
   await creator.getByRole('tab',{name:'BASE',exact:true}).click();assert.equal(await name.inputValue(),'Fixture item modular');
   await creator.getByRole('tab',{name:'EXTRAS',exact:true}).click();assert.equal(await creator.getByPlaceholder('História, aparência ou anotações do item...').inputValue(),'Descrição de teste');
   assert.equal(JSON.parse(await a.getByTestId('inventory-state').innerText()).some(x=>x.name==='Fixture item modular'),false);
   await creator.getByRole('button',{name:'Salvar Item',exact:true}).click();await creator.waitFor({state:'detached'});
   assert.equal(JSON.parse(await a.getByTestId('inventory-state').innerText()).find(x=>x.name==='Fixture item modular')?.description,'Descrição de teste');
  });
  await check('inventory creation draft survives unmount and stays isolated by account',async()=>{
   if(await a.getByTestId('fixture-account').textContent()!=='alice')await a.getByRole('button',{name:'Trocar identidade'}).click();
   assert.equal(await a.getByTestId('fixture-account').textContent(),'alice');
   await a.getByRole('button',{name:'Novo Item',exact:true}).click();const creator=a.getByRole('dialog',{name:'Criar item'});await creator.waitFor();
   const name=creator.getByPlaceholder('Ex: Espada Longa, Aljava Élfica, Luvas de Couro...');await name.fill('Rascunho privado Alice');
   await a.keyboard.press('Escape');await creator.waitFor({state:'detached'});
   await a.getByRole('button',{name:'Trocar identidade'}).click();
   await a.getByRole('button',{name:'Novo Item',exact:true}).click();await creator.waitFor();assert.notEqual(await name.inputValue(),'Rascunho privado Alice');
   await a.keyboard.press('Escape');await creator.waitFor({state:'detached'});await a.getByRole('button',{name:'Trocar identidade'}).click();
   await a.getByRole('button',{name:'Novo Item',exact:true}).click();await creator.waitFor();assert.equal(await name.inputValue(),'Rascunho privado Alice');
   assert.equal(JSON.parse(await a.getByTestId('inventory-state').innerText()).some(x=>x.name==='Rascunho privado Alice'),false);await a.keyboard.press('Escape');await creator.waitFor({state:'detached'});
  });
  await check('inventory form draft survives reload without creating an item',async()=>{
   await a.reload();await a.waitForFunction(()=>window.qa);await a.getByRole('button',{name:'Ferramentas de teste',exact:true}).click();
   assert.equal(await a.getByTestId('fixture-account').textContent(),'alice');
   await a.getByRole('button',{name:'Novo Item',exact:true}).click();const dialog=a.getByRole('dialog',{name:'Criar item'});await dialog.waitFor();
   assert.equal(await dialog.getByPlaceholder('Ex: Espada Longa, Aljava Élfica, Luvas de Couro...').inputValue(),'Rascunho privado Alice');
   assert.equal(JSON.parse(await a.getByTestId('inventory-state').innerText()).some(x=>x.name==='Rascunho privado Alice'),false);
   await dialog.getByText('Rascunho recuperado desta ficha.',{exact:true}).waitFor();await a.keyboard.press('Escape');await dialog.waitFor({state:'detached'});
  });
  await check('inventory form tabs support keyboard traversal and expose one tab panel',async()=>{
   await a.getByRole('button',{name:'Novo Item',exact:true}).click();const dialog=a.getByRole('dialog',{name:'Criar item'});await dialog.waitFor();
   const base=dialog.getByRole('tab',{name:'BASE',exact:true});await base.focus();await a.keyboard.press('ArrowRight');assert.equal(await dialog.getByRole('tab',{name:'STATS',exact:true}).getAttribute('aria-selected'),'true');
   await a.keyboard.press('End');assert.equal(await dialog.getByRole('tab',{name:'EXTRAS',exact:true}).getAttribute('aria-selected'),'true');assert.equal(await dialog.getByRole('tabpanel').count(),1);
   await a.keyboard.press('Home');assert.equal(await base.getAttribute('aria-selected'),'true');await a.keyboard.press('Escape');await dialog.waitFor({state:'detached'});
  });
  await check('ability draft survives reload and only commits when saved',async()=>{
   await a.getByRole('button',{name:'Ferramentas de habilidade',exact:true}).click();
   await a.getByTestId('ability-fixture').getByRole('button',{name:'Nova Habilidade',exact:true}).click();
   const dialog=a.getByRole('dialog',{name:'Nova Habilidade Especial'});await dialog.waitFor();
   await dialog.getByPlaceholder('Nome da habilidade').fill('Habilidade em rascunho');
   await dialog.getByPlaceholder('Descreva regras, bônus, alcance, dano e testes...').fill('Regra de teste');
   assert.equal(JSON.parse(await a.getByTestId('ability-state').textContent()).length,0);
   await a.reload();await a.waitForFunction(()=>window.qa);await a.getByRole('button',{name:'Ferramentas de teste',exact:true}).click();
   await a.getByRole('button',{name:'Ferramentas de habilidade',exact:true}).click();
   await a.getByTestId('ability-fixture').getByRole('button',{name:'Nova Habilidade',exact:true}).click();await dialog.waitFor();
   assert.equal(await dialog.getByPlaceholder('Nome da habilidade').inputValue(),'Habilidade em rascunho');
   assert.equal(await dialog.getByPlaceholder('Descreva regras, bônus, alcance, dano e testes...').inputValue(),'Regra de teste');
   await dialog.getByRole('button',{name:'Salvar',exact:true}).click();await dialog.waitFor({state:'detached'});
   const abilities=JSON.parse(await a.getByTestId('ability-state').textContent());assert.equal(abilities.length,1);assert.equal(abilities[0].name,'Habilidade em rascunho');
   await a.getByTestId('ability-fixture').getByRole('button',{name:'Nova Habilidade',exact:true}).click();await dialog.waitFor();
   assert.equal(await dialog.getByPlaceholder('Nome da habilidade').inputValue(),'');
   await a.keyboard.press('Escape');await dialog.waitFor({state:'detached'});await a.getByRole('button',{name:'Ferramentas de habilidade',exact:true}).click();
  });
  await check('shared roll controls keep attribute and skill configurations independent',async()=>{
   await a.getByRole('button',{name:'Rolar atributo sintético'}).click();const dialog=a.getByRole('dialog',{name:'Rolador de dados'});await dialog.waitFor();
   await dialog.getByRole('button',{name:'Vantagem',exact:true}).click();assert.equal(await dialog.getByRole('button',{name:'Vantagem',exact:true}).getAttribute('aria-pressed'),'true');
   await dialog.getByRole('button',{name:'+3',exact:true}).click();await dialog.getByRole('button',{name:'d6',exact:true}).click();await dialog.getByText('Pronto para rolar 2d6').waitFor();
   await a.keyboard.press('Escape');await dialog.waitFor({state:'detached'});
   await a.getByRole('button',{name:'Rolar perícia sintética'}).click();await dialog.waitFor();await dialog.getByRole('button',{name:'Desvantagem',exact:true}).click();assert.equal(await dialog.getByRole('button',{name:'Desvantagem',exact:true}).getAttribute('aria-pressed'),'true');
   await dialog.getByRole('button',{name:'ATRIBUTO',exact:true}).click();const picker=a.getByRole('dialog',{name:'Somar atributo'});await picker.waitFor();await picker.getByRole('button',{name:/Força/}).count().then(async count=>{if(count)await picker.getByRole('button',{name:/Força/}).first().click();else await picker.getByRole('button',{name:/FOR/}).first().click()});await picker.waitFor({state:'detached'});
   await a.keyboard.press('Escape');await dialog.waitFor({state:'detached'});
  });
  await check('stale sheet mutation cannot cross account or return to prior scope',async()=>{
    await a.getByRole('button',{name:'Reter edição antiga'}).click();await a.getByRole('button',{name:'Trocar identidade'}).click();await a.getByRole('button',{name:'Executar edição antiga'}).click();assert.equal(await a.getByTestId('guard-name').innerText(),'Guard fixture');
    await a.getByRole('button',{name:'Trocar identidade'}).click();await a.getByRole('button',{name:'Executar edição antiga'}).click();assert.equal(await a.getByTestId('guard-name').innerText(),'Guard fixture');await a.getByRole('button',{name:'Editar contexto atual'}).click();assert.equal(await a.getByTestId('guard-name').innerText(),'CURRENT');
  });
  await check('snapshot commits confirm actual React state and reject intervening edits',async()=>{
   await a.getByRole('button',{name:'Capturar snapshot',exact:true}).click();
   await a.getByRole('button',{name:'Aplicar snapshot IA',exact:true}).click();
   await a.waitForFunction(()=>document.querySelector('[data-testid="snapshot-result"]')?.textContent==='confirmado');
   assert.equal(await a.getByTestId('snapshot-name').textContent(),'IA');
   await a.getByRole('button',{name:'Capturar snapshot',exact:true}).click();
   await a.getByRole('button',{name:'Editar snapshot manualmente',exact:true}).click();
   await a.getByRole('button',{name:'Aplicar snapshot IA',exact:true}).click();
   await a.waitForFunction(()=>document.querySelector('[data-testid="snapshot-result"]')?.textContent==='rejeitado');
   assert.equal(await a.getByTestId('snapshot-name').textContent(),'Manual');
   await a.getByRole('button',{name:'Capturar snapshot',exact:true}).click();
   await a.getByRole('button',{name:'Alternar permissão snapshot',exact:true}).click();
   await a.getByRole('button',{name:'Aplicar snapshot IA',exact:true}).click();
   assert.equal(await a.getByTestId('snapshot-name').textContent(),'Manual');
  });
  await check('atlas camera retains zoom across views and reopening',async()=>{
    const launch=a.getByRole('button',{name:'Abrir Atlas sintético'});await launch.click();const dialog=a.getByRole('dialog',{name:'Atlas',exact:true});await dialog.waitFor();
    const zoom=dialog.getByRole('slider',{name:'Zoom cartográfico'});await zoom.waitFor();assert.equal(await zoom.inputValue(),'1');
    await dialog.getByRole('button',{name:'Ampliar zoom',exact:true}).click();await dialog.getByRole('button',{name:'Ampliar zoom',exact:true}).click();assert.equal(await zoom.inputValue(),'1.5');
    const nav=dialog.getByRole('navigation',{name:'Perspectivas do Atlas'});await nav.getByRole('button',{name:'Explorar',exact:true}).click();await nav.getByRole('button',{name:'Mapa',exact:true}).click();await zoom.waitFor();assert.equal(await zoom.inputValue(),'1.5');
    await a.keyboard.press('Escape');await dialog.waitFor({state:'detached'});await launch.click();await zoom.waitFor();assert.equal(await zoom.inputValue(),'1.5');await a.keyboard.press('Escape');await dialog.waitFor({state:'detached'});
  });
  assert.deepEqual(errors,[]);console.log('Browser regression: synthetic scenarios passed');
  await context.close();
  await actualApp(browser);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
// Delayed data, delayed portrait, terminal read error and reduced motion.
async function skeletonLoading(browser){
 for(const width of [320,390,1440]){
  const context=await browser.newContext({viewport:{width,height:844},reducedMotion:'reduce'});
  const page=await context.newPage();
  let release;
  const gate=new Promise(resolve=>{release=resolve});
  try{
   await context.route('**/*',async route=>{
    const u=new URL(route.request().url());
    if(u.pathname==='/assets/qa-loading.png'){
     await gate;
     return route.fulfill({contentType:'image/png',body:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jX2QAAAAASUVORK5CYII=','base64')});
    }
    return u.origin===base?route.continue():route.abort('blockedbyclient');
   });
   await page.goto(path+'?login-motion&skeleton');
   await check('initial loading, error recovery, decoded portrait at '+width+'px',async()=>{
    const dataLoader=page.getByRole('status',{name:'Carregando personagens'});
    await dataLoader.waitFor();
    assert.equal(await page.getByRole('status',{name:'Carregando campanhas'}).count(),1);
    assert.equal(await page.locator('[data-login-character]').count(),0);
    assert.equal(await dataLoader.locator('.aurora-skeleton-block').first().evaluate(el=>getComputedStyle(el).animationName),'none');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
    const skeletonCard=await dataLoader.locator('.aurora-login-carousel-card').first().boundingBox();
    await page.evaluate(()=>window.qaSkeletonPhase('error'));
    await page.getByRole('alert').getByText('Não foi possível carregar os personagens').waitFor();
    await page.getByRole('button',{name:'Tentar novamente'}).click();await dataLoader.waitFor();
    await page.evaluate(()=>window.qaSkeletonPhase('ready'));
    const card=page.locator('[data-login-character="char-aster"]');
    await card.waitFor();
    assert.equal(await dataLoader.count(),0);
    const actualCard=await card.boundingBox();
    assert.ok(Math.abs(actualCard.width-skeletonCard.width)<2,'card skeleton reserves the same width');
    await card.locator('[data-media-placeholder="loading"]').waitFor();
    assert.equal(await card.locator('img').evaluate(el=>Number(getComputedStyle(el).opacity)),0);
    release();
    await card.locator('[data-media-placeholder]').waitFor({state:'detached'});
    await page.waitForFunction(()=>Number(getComputedStyle(document.querySelector('[data-login-character="char-aster"] img')).opacity)===1);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
   });
  }finally{release();await context.close()}
 }
}

// Exercise the real login component with synthetic characters, no credentials or API.
async function loginMotion(browser){
 const fixturePath=path+'?login-motion';
 for(const width of [390,1440]){
  const context=await browser.newContext({viewport:{width,height:width===390?844:900},hasTouch:width===390,isMobile:width===390,reducedMotion:'no-preference'});
  const errors=[];
  try{
   let authReads=0;
   const cors={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'GET,OPTIONS'};
   await context.route('**/*',async route=>{
     const u=new URL(route.request().url()),method=route.request().method();
     if(u.origin===base)return route.continue();
     if(method==='OPTIONS')return route.fulfill({status:204,headers:cors,body:''});
     if(u.pathname==='/rest/v1/characters'&&method==='GET'&&u.searchParams.get('username')==='eq.aster'){
       authReads++;
       return route.fulfill({status:200,headers:cors,json:{username:'aster',name:'Aster',color:'#a78bfa',password:'fixture-aster-only',character:{identity:{name:'Aster'}}}});
     }
     return route.abort('blockedbyclient');
   });
   await context.routeWebSocket('**/*',ws=>ws.close());
   const page=await context.newPage();page.on('pageerror',e=>errors.push(String(e)));
   // Sample the actual foreground-star drawing coordinates (no production debug API).
   await page.addInitScript(()=>{
     const clear=CanvasRenderingContext2D.prototype.clearRect,arc=CanvasRenderingContext2D.prototype.arc;
     CanvasRenderingContext2D.prototype.clearRect=function(...args){if(this.canvas.hasAttribute('data-aurora-parallax-canvas'))window.__qaHalo=null;return clear.apply(this,args)};
     CanvasRenderingContext2D.prototype.arc=function(x,y,r,...args){if(this.canvas.hasAttribute('data-aurora-parallax-canvas')&&r>4.5&&!window.__qaHalo)window.__qaHalo={x,y};return arc.call(this,x,y,r,...args)};
     if('ontouchstart' in window || navigator.maxTouchPoints>0){
       window.__permissionCalls=0;
       Object.defineProperty(DeviceOrientationEvent,'requestPermission',{configurable:true,value:()=>{window.__permissionCalls++;window.__permissionGesture=navigator.userActivation.isActive;return Promise.resolve('granted')}});
     }
   });
   await page.goto(fixturePath);
   const card=page.locator('[data-login-character="char-aster"]'),other=page.locator('[data-login-character="char-lumen"]');
   await card.waitFor();await page.waitForFunction(()=>window.__qaHalo);
   const viewport=page.locator('[data-login-carousel]');
   await check('carousel starts moving immediately, without a user interaction at '+width+'px',async()=>{
     const initial=await viewport.evaluate(el=>el.scrollLeft);
     await page.waitForTimeout(440);
     const next=await viewport.evaluate(el=>el.scrollLeft);
     assert.ok(next-initial>3,'initial movement must not wait for the idle timer');
     assert.equal(await page.getByRole('button',{name:'Ativar movimento do fundo'}).count(),0);
     assert.equal(await page.getByRole('button',{name:'Personagem anterior'}).count(),0);
     assert.equal(await page.getByRole('button',{name:'Próximo personagem'}).count(),0);
   });
   const assertFullWidth=async()=>{
     const geometry=await viewport.evaluate(el=>{const r=el.getBoundingClientRect();return {left:r.left,right:r.right,width:el.clientWidth,documentWidth:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth}});
     assert.ok(Math.abs(geometry.left)<1&&Math.abs(geometry.right-geometry.documentWidth)<1,'carousel occupies the full screen, without internal gutters: '+JSON.stringify(geometry));
     assert.equal(geometry.scrollWidth,geometry.documentWidth,'page itself does not scroll horizontally');
   };
   const assertRepeatCoverage=async()=>{
     await page.waitForFunction(()=>{
       const el=document.querySelector('[data-login-carousel]'),group=el?.querySelector('[data-carousel-loop-copy="1"]');
       if(!el||!group)return false;
       const cycle=group.getBoundingClientRect().width;
       return el.querySelectorAll('[data-carousel-loop-copy]').length===Math.max(3,Math.ceil(el.clientWidth/cycle)+2)&&el.scrollWidth-el.clientWidth>=cycle*1.5;
     },null,{timeout:3000});
   };
   await check('carousel uses all available width and repeated cycles fill the viewport at '+width+'px',async()=>{
     await assertFullWidth();await assertRepeatCoverage();
     const header=await page.getByRole('region',{name:'Campanhas ativas'}).boundingBox();
     assert.ok(header.x>0&&header.x+header.width<width,'campaign navigation retains outer padding');
   });
   await check('login portraits are unobscured by dark full-card overlays or edge masks at '+width+'px',async()=>{
     assert.equal(await viewport.evaluate(el=>getComputedStyle(el).maskImage),'none');
     const shadows=await page.locator('.aurora-login-campaigns button').evaluateAll(buttons=>buttons.map(el=>getComputedStyle(el).boxShadow));
     assert.ok(shadows.every(shadow=>shadow==='none'||shadow.includes('inset')),'Campaigns do not cast outer shadows');
     const fullCover=await card.locator('img,video').evaluate(media=>{
       const bounds=media.getBoundingClientRect(),siblings=Array.from(media.parentElement.children);
       return siblings.slice(siblings.indexOf(media)+1).some(el=>{
         const style=getComputedStyle(el),r=el.getBoundingClientRect();
         return r.width>=bounds.width*.85&&r.height>=bounds.height*.85&&
           (style.backgroundImage!=='none'||(style.backgroundColor!=='rgba(0, 0, 0, 0)'&&style.backgroundColor!=='transparent'));
       });
     });
     assert.equal(fullCover,false,'no dark layer covering the portrait');
     assert.doesNotMatch(await card.evaluate(el=>getComputedStyle(el).boxShadow),/rgba?\(0,\s*0,\s*0(?:,|\))/,'no black shadow projected over nearby cards');
     assert.notEqual(await card.locator('span').first().evaluate(el=>getComputedStyle(el).filter),'none','name retains text shadow for readability');
   });
   if(width===390){
    await check('mobile parallax: permission, real canvas movement and neutral recalibration',async()=>{
     assert.equal(await page.evaluate(()=>window.__permissionCalls),0);
     await page.touchscreen.tap(6,6);
     await page.waitForFunction(()=>window.__permissionCalls===1);
     await page.touchscreen.tap(6,6);
     assert.equal(await page.evaluate(()=>window.__permissionCalls),1);
     assert.equal(await page.evaluate(()=>window.__permissionGesture),true);
     await page.evaluate(()=>window.dispatchEvent(new DeviceOrientationEvent('deviceorientation',{beta:30,gamma:5})));
     await page.waitForTimeout(220);
     const initial=await page.evaluate(()=>window.__qaHalo.x);
     await page.evaluate(()=>window.dispatchEvent(new DeviceOrientationEvent('deviceorientation',{beta:30,gamma:31})));
     await page.waitForFunction(x=>window.__qaHalo&&window.__qaHalo.x<x-16,initial,{timeout:3000});
     await page.screenshot({path:'tests/browser/screenshots/login-tilt-390.png'});
     await page.evaluate(()=>{window.dispatchEvent(new Event('orientationchange'));window.dispatchEvent(new DeviceOrientationEvent('deviceorientation',{beta:10,gamma:-14}));});
     await page.waitForFunction(x=>window.__qaHalo&&Math.abs(window.__qaHalo.x-x)<9,initial,{timeout:3000});
    });
   }else{
    await check('desktop parallax still follows the real mouse',async()=>{
      await page.mouse.move(width/2,450);await page.waitForTimeout(220);
      const initial=await page.evaluate(()=>window.__qaHalo.x);
      await page.mouse.move(width*.9,450);
      await page.waitForFunction(x=>window.__qaHalo&&window.__qaHalo.x<x-16,initial,{timeout:3000});
    });
   }
   await check('circular carousel: first creation card, one-second pause, wrap and manual interaction at '+width+'px',async()=>{
     await page.getByRole('button',{name:/Campanha alternativa/}).click({force:true});
     await assertRepeatCoverage();await assertFullWidth();
     const alternativeCount=await viewport.locator('[data-carousel-loop-copy]').count();
     assert.equal(await viewport.locator('[data-carousel-character="char-orion"]').count(),alternativeCount);
     if(width===1440){
       // Resize live: a two-card campaign must cover a viewport wider than
       // the original three copies, without resizing the cards.
       const originalCardWidth=await viewport.locator('[data-carousel-loop-copy="1"] [data-carousel-character="char-orion"]').evaluate(el=>getComputedStyle(el).width);
       await page.setViewportSize({width:1920,height:900});await assertRepeatCoverage();await assertFullWidth();
       assert.ok(await viewport.locator('[data-carousel-loop-copy]').count()>alternativeCount,'wide viewport receives more repeat cycles');
       assert.equal(await viewport.locator('[data-carousel-loop-copy="1"] [data-carousel-character="char-orion"]').evaluate(el=>getComputedStyle(el).width),originalCardWidth);
       await page.setViewportSize({width,height:900});await assertRepeatCoverage();await assertFullWidth();
     }
     assert.equal(await page.getByRole('button',{name:'Próximo personagem'}).count(),0);
     await page.getByRole('button',{name:/Sem campanha/}).click({force:true});
     assert.equal(await viewport.locator('[data-carousel-loop-copy]').count(),1);
     await assertFullWidth();
     assert.equal(await viewport.locator('[data-carousel-character]').count(),0);
     assert.equal(await viewport.locator('[data-carousel-new-character]').count(),1);
     await viewport.locator('[data-carousel-new-character]').click({force:true});
     const createDialog=page.getByRole('dialog',{name:'Criar Nova Ficha'});
     await createDialog.waitFor();
     await createDialog.getByRole('button',{name:'Cancelar',exact:true}).first().click();
     await createDialog.waitFor({state:'detached'});
     await page.getByRole('button',{name:/Campanha sintética/}).click({force:true});
     await viewport.waitFor();
     await assertRepeatCoverage();await assertFullWidth();
     const cycle=await viewport.locator('[data-carousel-loop-copy="1"]').evaluate(el=>el.getBoundingClientRect().width);
     const copyCount=await viewport.locator('[data-carousel-loop-copy]').count();
     assert.equal(await viewport.locator('[data-carousel-character="char-orion"]').count(),0);
     assert.equal(await page.getByRole('button',{name:/Novo personagem/}).count(),1);
     assert.equal(await viewport.locator('[data-carousel-new-character]').count(),copyCount);
     const firstCards=await viewport.locator('[data-carousel-loop-copy]').evaluateAll(groups=>groups.every(group=>group.firstElementChild.hasAttribute('data-carousel-new-character')));
     assert.equal(firstCards,true,'creation is the first card of each repeating cycle');
     const offset=()=>viewport.evaluate(el=>el.scrollLeft);
     const distance=(a,b)=>((b-a)%cycle+cycle)%cycle;
     await viewport.evaluate((el,c)=>{el.scrollLeft=c*1.5-8;el.dispatchEvent(new WheelEvent('wheel'));},cycle);
     await page.waitForTimeout(100);
     const start=await offset();
     await page.waitForTimeout(500);
     assert.ok(Math.abs(await offset()-start)<2,'carousel must remain still for one second after interaction');
     await page.waitForFunction(c=>document.querySelector('[data-login-carousel]').scrollLeft<c*.75,cycle,{timeout:2000});
     const after=await offset();
     assert.ok(distance(start,after)<50,'wrap preserves the visible sequence');
     const clone=viewport.locator('[data-carousel-loop-copy="0"] [data-carousel-character="char-lumen"]');
     await clone.click({force:true});
     const cloneDialog=page.getByRole('dialog',{name:'Lumen',exact:true});
     await cloneDialog.waitFor();
     const paused=await offset();
     await page.waitForTimeout(1400);
     assert.equal(await offset(),paused,'the carousel stays still while the password prompt is open');
     await cloneDialog.getByRole('button',{name:'Cancelar'}).click();
     await cloneDialog.waitFor({state:'detached'});
     const afterClose=await offset();
     await page.waitForTimeout(350);
     assert.ok(Math.abs(await offset()-afterClose)<2,'closing password prompt restarts idle period');
     const box=await viewport.boundingBox();
     const beforeDrag=await offset();
     const x=box.x+box.width*.72,y=box.y+box.height*.54;
     if(width===390){
       const cdp=await context.newCDPSession(page);
       await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
       for(let i=1;i<=6;i++){
         await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x-i*15,y}]});
         await page.waitForTimeout(50);
       }
       await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
       await cdp.detach();
     }else{
       await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x-90,y,{steps:8});await page.mouse.up();
     }
     await page.waitForTimeout(300);
     const moved=distance(beforeDrag,await offset());
     assert.ok(Math.min(moved,cycle-moved)>20,'manual drag/swipe moves the carousel');
     assert.equal(await page.getByRole('dialog').count(),0,'drag must not open a password prompt');
     await page.screenshot({path:'tests/browser/screenshots/login-carousel-'+width+'.png'});
   });
   await check('PWA manifest, icons, native installation action and browser fullscreen at '+width+'px',async()=>{
     const html=await context.request.get(base+'/');
     assert.match(await html.text(),/rel="manifest" href="\/manifest\.webmanifest"/);
     const manifestResponse=await context.request.get(base+'/manifest.webmanifest');
     assert.ok(manifestResponse.ok());
     const manifest=await manifestResponse.json();
     assert.equal(manifest.display,'standalone');
     assert.ok(manifest.display_override.includes('fullscreen'));
     assert.equal(manifest.start_url,'/');
     for(const icon of [...manifest.icons,{src:'/icons/apple-touch-icon.png',sizes:'180x180'}]){
       const response=await context.request.get(base+icon.src);
       assert.ok(response.ok(),icon.src);
       const bytes=await response.body(),size=Number(icon.sizes.split('x')[0]);
       assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
       assert.equal(bytes.readUInt32BE(16),size);
       assert.equal(bytes.readUInt32BE(20),size);
     }
     const install=page.getByRole('button',{name:'Instalar aplicativo',exact:true});
     if(width===390){
       await install.click();
       const help=page.getByRole('dialog',{name:'Instalar Aurora'});
       await help.waitFor();
       await help.getByText(/Adicionar à tela inicial/i).waitFor();
       await help.getByRole('button',{name:'Entendi'}).click();
       await help.waitFor({state:'detached'});
     }
     await page.evaluate(()=>{
       window.__installCalls=0;
       const event=new Event('beforeinstallprompt',{cancelable:true});
       event.prompt=()=>{window.__installCalls++;window.__installGesture=navigator.userActivation.isActive;return Promise.resolve()};
       event.userChoice=Promise.resolve({outcome:'accepted',platform:'web'});
       window.dispatchEvent(event);
     });
     await install.click();
     assert.equal(await page.evaluate(()=>window.__installCalls),1);
     assert.equal(await page.evaluate(()=>window.__installGesture),true);
     await page.evaluate(()=>window.dispatchEvent(new Event('appinstalled')));
     await install.waitFor({state:'detached'});
     if(width===1440){
       const full=page.getByRole('button',{name:'Tela cheia',exact:true});
       await full.click();
       await page.waitForFunction(()=>Boolean(document.fullscreenElement));
       await page.getByRole('button',{name:'Sair da tela cheia',exact:true}).click();
       await page.waitForFunction(()=>!document.fullscreenElement);
     }
   });
   const stage=page.locator('[data-login-selection-stage]');
   const dialog=page.getByRole('dialog',{name:'Aster',exact:true});
   const success=page.getByTestId('login-success');
   const submitPassword=async(password)=>{
     await dialog.getByPlaceholder('Digite sua senha...').fill(password);
     await dialog.getByRole('button',{name:'Abrir Ficha'}).click();
   };
   const openPrompt=async()=>{
     await card.focus();await card.click();await dialog.waitFor({timeout:1500});
     assert.equal(await stage.count(),0);
     assert.equal(await page.locator('.aurora-login-campaign-caption').evaluate(el=>getComputedStyle(el).opacity),'1');
   };
   await check('password prompt first; wrong password and cancel do not animate at '+width+'px',async()=>{
     const before=authReads;await openPrompt();
     const accent=await card.locator('.sheet-caption').evaluate(el=>getComputedStyle(el).getPropertyValue('--sheet-color').trim());
     assert.match(accent,/^#[0-9a-f]{6}$/i);
     assert.equal(await dialog.locator('.sheet-primary').evaluate(el=>getComputedStyle(el).getPropertyValue('--sheet-color').trim()),accent);
     assert.equal(authReads,before);
     assert.equal(await other.evaluate(el=>getComputedStyle(el).visibility),'visible');
     await page.waitForFunction(()=>document.activeElement?.getAttribute('type')==='password');
     await page.screenshot({path:'tests/browser/screenshots/login-password-'+width+'.png'});
     await submitPassword('fixture-wrong-password');
     await dialog.getByText('Senha incorreta para esta ficha.',{exact:true}).waitFor();
     assert.equal(authReads,before+1);assert.equal(await stage.count(),0);assert.equal(await success.count(),0);
     await dialog.getByRole('button',{name:'Cancelar'}).click();await dialog.waitFor({state:'detached'});
     await page.waitForFunction(()=>document.activeElement?.getAttribute('data-login-character')==='char-aster');
     assert.equal(await stage.count(),0);
   });
   await check('valid login: 5s timeline, five eased turns and fading aura at '+width+'px',async()=>{
     await openPrompt();const origin=await card.boundingBox(),before=authReads;
     await submitPassword('fixture-aster-only');
     await stage.waitFor({timeout:5000});assert.equal(authReads,before+1);
     const travel=stage.locator('.aurora-login-selection-travel'),spin=stage.locator('.aurora-login-selection-spin');
     const started=await travel.evaluate(el=>performance.now()-Number(el.getAnimations()[0].currentTime));
     assert.equal(await dialog.count(),0);assert.equal(await success.count(),0);
     assert.equal(await travel.evaluate(el=>getComputedStyle(el).animationDuration),'5s');
     assert.equal(await spin.evaluate(el=>getComputedStyle(el).animationDuration),'3s');
     assert.equal(await spin.evaluate(el=>getComputedStyle(el).animationDelay),'1.3s');
     const frames=await spin.evaluate(el=>el.getAnimations()[0].effect.getKeyframes());
     assert.match(frames.at(-1).transform,/1800deg/);
     assert.match(await spin.evaluate(el=>getComputedStyle(el).animationTimingFunction),/cubic-bezier/);
     const first=await travel.boundingBox();
     assert.ok(Math.abs(first.x+first.width/2-origin.x-origin.width/2)<16&&Math.abs(first.y+first.height/2-origin.y-origin.height/2)<16,'visual twin starts at the clicked card');
     await page.waitForFunction(()=>Number(getComputedStyle(document.querySelector('[data-login-character="char-lumen"]')).opacity)<.05);
     await page.waitForFunction(()=>{
       const el=document.querySelector('.aurora-login-selection-travel');if(!el)return false;
       const r=el.getBoundingClientRect();return Math.abs(r.x+r.width/2-innerWidth/2)<5&&Math.abs(r.y+r.height/2-innerHeight/2)<5;
     });
     assert.equal(await success.count(),0);
     assert.equal(await page.locator('.aurora-login-campaign-caption').evaluate(el=>getComputedStyle(el).opacity),'0','campaign caption fades before the portrait reaches the center');
     await page.screenshot({path:'tests/browser/screenshots/login-center-'+width+'.png'});
     await page.waitForFunction(()=>{const el=document.querySelector('.aurora-login-selection-spin-aura');return el&&Number(getComputedStyle(el).opacity)>.24});
     const auraFrames=await stage.locator('.aurora-login-selection-spin-aura').evaluate(el=>el.getAnimations()[0].effect.getKeyframes());
     assert.equal(Number(auraFrames[0].opacity),0);assert.equal(Number(auraFrames.at(-1).opacity),0);
     await page.screenshot({path:'tests/browser/screenshots/login-spin-'+width+'.png'});
     await page.waitForFunction(()=>{
       const el=document.querySelector('.aurora-login-selection-shine');return el&&Number(getComputedStyle(el).opacity)>.24;
     });
     await page.screenshot({path:'tests/browser/screenshots/login-glow-'+width+'.png'});
     await success.waitFor({timeout:7000});
     const elapsed=await page.evaluate(t=>performance.now()-t,started);
     assert.ok(elapsed>=4850&&elapsed<6800,'reveal completed in '+elapsed+'ms');
     await stage.waitFor({state:'detached'});assert.equal(await success.innerText(),'Ficha aberta: aster');
   });
   await check('authenticated reveal can be skipped; reduced motion opens the sheet directly at '+width+'px',async()=>{
     await page.reload();await openPrompt();await submitPassword('fixture-aster-only');
     await stage.waitFor();await page.keyboard.press('Escape');
     await success.waitFor({timeout:1500});assert.equal(await stage.count(),0);
     await page.emulateMedia({reducedMotion:'reduce'});await page.reload();await viewport.waitFor();
     const reducedOffset=await viewport.evaluate(el=>el.scrollLeft);await page.waitForTimeout(1300);
     assert.equal(await viewport.evaluate(el=>el.scrollLeft),reducedOffset,'reduced motion disables automatic scrolling');
     await openPrompt();
     if(width===390){
       await page.waitForFunction(()=>window.__qaHalo);
       const before=await page.evaluate(()=>window.__qaHalo.x);
       await page.evaluate(()=>window.dispatchEvent(new DeviceOrientationEvent('deviceorientation',{beta:80,gamma:40})));
       await page.waitForTimeout(200);
       assert.equal(await page.evaluate(()=>window.__qaHalo.x),before);
     }
     await submitPassword('fixture-aster-only');await success.waitFor({timeout:1500});assert.equal(await stage.count(),0);
   });
   assert.deepEqual(errors,[]);
  }finally{await context.close()}
 }
}

async function actualApp(browser){
 const appOrigin='http://127.0.0.1:4174';
 const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',acceptDownloads:true});
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>{errors.push(String(e));console.log('APP PAGE ERROR:',String(e))});
 page.on('console',m=>{if(m.type()==='error'&& !/Failed to load resource|WebSocket|net::ERR/.test(m.text()))console.log('APP CONSOLE:',m.text().slice(0,500))});
 let releaseFirstRead;const firstReadGate=new Promise(resolve=>{releaseFirstRead=resolve});let firstReadPending=true;
 const rows=new Map();let fail=false,readFail=false,battleReadFail=false,patches=0,confirmed=0;const deleteAttempts=[];
 const battle={id:'main',data:{currentTick:0,previousTick:0,minTimespan:15,entities:[],initiativePrompt:null},updated_at:'2026-01-01T00:00:00.000Z',version:1};
 const cors={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'GET,PATCH,POST,OPTIONS,DELETE'};
 const json=(route,value,status=200)=>route.fulfill({status,headers:cors,json:value});
 await context.route('**/*',async route=>{
  const u=new URL(route.request().url()),method=route.request().method();
  if(u.origin===base||u.origin===appOrigin){if(u.pathname.startsWith('/api/')&&['fetch','xhr'].includes(route.request().resourceType()))return json(route,{success:true,rolls:[],config:null});return route.continue()}
  // Entire remote API is simulated. No real Supabase, external assets or sockets.
  if(method==='OPTIONS')return route.fulfill({status:204,headers:cors,body:''});
  if(u.pathname==='/rest/v1/characters'){
   const user=u.searchParams.get('username')?.replace(/^eq\./,'');const row=rows.get(user);
   if(method==='PATCH'){patches++;if(fail)return json(route,{message:'fixture failure'},503);
    if(!row||u.searchParams.get('updated_at')!=='eq.'+row.updated_at)return json(route,[]);
    const update=route.request().postDataJSON();Object.assign(row,update);confirmed++;return json(route,[{username:user,updated_at:row.updated_at}]);
   }
   if(method==='POST')return json(route,{code:'23505',message:'fixture duplicate'},409);
   if(method==='DELETE'){deleteAttempts.push({user,revision:u.searchParams.get('updated_at')});return json(route,[])}
   if(method==='GET'){if(firstReadPending){await firstReadGate;firstReadPending=false}if(readFail)return json(route,{code:'PGRST000',message:'fixture read failure'},503);if(user)return json(route,row??{},row?200:404);return json(route,[...rows.values()])}
   return json(route,{message:'fixture mutation denied'},403);
  }
  if(u.pathname==='/rest/v1/gamemaster'&&method==='GET')return json(route,{id:'gm',password:'fixture-gm-only'});
  if(u.pathname==='/rest/v1/battle'){if(method==='GET'&&battleReadFail)return json(route,{message:'battle unavailable'},503);if(method==='PATCH'){if(u.searchParams.get('updated_at')!=='eq.'+battle.updated_at)return json(route,[]);Object.assign(battle,route.request().postDataJSON());return json(route,[{updated_at:battle.updated_at}])}return json(route,battle)}
  return route.abort('blockedbyclient');
 });
 await context.routeWebSocket('**/*',ws=>ws.close());
 try{
  await page.goto(path);await page.waitForFunction(()=>window.qa);
  const data=await page.evaluate(async()=>{const {createEmptyCharacterData}=await import('/src/initialState.ts');return createEmptyCharacterData('Fixture Alice','#a855f7')});
  await page.addInitScript(({appOrigin,data})=>{
   if(location.origin!==appOrigin||sessionStorage.getItem('fixture-initialized'))return;
   localStorage.setItem('arcana_auth_session',JSON.stringify({role:'player',username:'alice',name:'Fixture Alice'}));
   localStorage.setItem('arcana_campaign_characters',JSON.stringify([{id:'char-alice',username:'alice',name:'Fixture Alice',data,color:'#a855f7'}]));
   localStorage.setItem('arcana_active_character_id','char-alice');sessionStorage.setItem('fixture-initialized','1');
  },{appOrigin,data});
  rows.set('alice',{username:'alice',name:'Fixture Alice',color:'#a855f7',character:data,updated_at:'2026-01-01T00:00:00.000Z'});
  const initialRead=page.waitForResponse(res=>new URL(res.url()).pathname==='/rest/v1/characters'&&res.request().method()==='GET');
  await page.goto(appOrigin+'/conta-segura');
  await page.getByRole('heading',{name:'Conta segura'}).waitFor();
  await page.getByRole('button',{name:'Criar conta',exact:true}).click();
  await page.getByRole('button',{name:'Cadastrar',exact:true}).waitFor();
  assert.equal(await page.locator('[data-aurora-loading=sheet]').count(),0,'direct account route must bypass legacy sheet');
  await page.goto(appOrigin+'/');
  await page.locator('[data-aurora-loading=sheet]').waitFor();
  assert.equal(await page.locator('#identidade').count(),0);
  releaseFirstRead();await initialRead;
  await page.locator('#identidade').waitFor({timeout:30000});
  await page.waitForFunction(()=>document.querySelector('#identidade')?.textContent?.includes('Fixture Alice'));
  await check('real App: move a launcher app across rows and preserve order on reopen',async()=>{
   const menu=page.getByRole('button',{name:'Menu principal',exact:true}).last();
   await menu.click();
   const apps=page.locator('[data-app-grid] > button');
   assert.equal(await page.locator('[data-app="dice"]').innerText(),'Dados');
   assert.equal(await page.locator('[data-app="party"]').innerText(),'Grupo');
   const order=()=>apps.evaluateAll(nodes=>nodes.map(el=>el.dataset.app));
   const expected=await order();
   const start=await apps.nth(4).boundingBox(),end=await apps.first().boundingBox();
   await page.mouse.move(start.x+start.width/2,start.y+24);
   await page.mouse.down();
   await page.mouse.move(end.x+end.width/2,end.y+24,{steps:6});
   await page.locator('[data-drop-target]').waitFor();
   await page.mouse.up();
   expected.unshift(...expected.splice(4,1));
   assert.deepEqual(await order(),expected);
   await menu.click();await menu.click();
   assert.deepEqual(await order(),expected);
   await menu.click();
  });
  await check('real App: launcher opens isolated assistants, settings and notifications',async()=>{
   const menu=page.getByRole('button',{name:'Menu principal',exact:true}).last();
   const open=async id=>{await menu.click();await page.locator('[data-app="'+id+'"]').click()};
   const closePanel=async name=>{
     const panel=page.getByRole('dialog',{name,exact:true});
     await panel.waitFor();await page.keyboard.press('Escape');await panel.waitFor({state:'detached'});
   };
   assert.equal(await page.locator('.aurora-dock [aria-label="Aurora"]').count(),0);
   for(const provider of ['Gemini','Groq','NLP']){
     await open('aurora');
     assert.equal(await page.getByRole('button',{name:'Configurar ficha',exact:true}).count(),0);
     assert.equal(await page.getByRole('button',{name:'Sair da conta',exact:true}).count(),0);
     await page.locator('[data-app="'+provider.toLowerCase()+'"]').click();
     await page.getByLabel('Mensagem',{exact:true}).waitFor();
     await closePanel('Aurora · '+provider);
   }
   await open('aurora');await page.locator('[data-app="config"]').click();
   await page.getByRole('button',{name:'NLP',exact:true}).click();
   assert.equal(await page.locator('.aurora-config input').count(),0);
   await closePanel('Configurar Aurora');
   await open('notifications');await closePanel('Notificações da Ficha');
   await open('settings');
   for(const name of ['Snap','Parallax']){
     const control=page.getByRole('switch',{name});
     await control.click();assert.equal(await control.getAttribute('aria-checked'),'false');await control.click();
   }
   await closePanel('Configurações');
   await menu.click();
   assert.equal(await page.locator('[data-app="account"]').count(),0);
   await page.getByRole('button',{name:'Configurar ficha',exact:true}).click();await closePanel('Autenticação e conta');
  });
  await check('real App: dock Back restores root or exact folder; X and Escape dismiss it',async()=>{
   const menu=page.getByRole('button',{name:'Menu principal',exact:true}).last();
   const drawer=page.getByRole('dialog',{name:'Menu principal',exact:true});
   const backName='Voltar ao menu de apps';
   const openApp=async id=>{await page.locator('[data-app="'+id+'"]').click()};
   const back=async panel=>{
     await panel.getByRole('button',{name:backName,exact:true}).click();
     await panel.waitFor({state:'detached'});
     await drawer.waitFor();
   };
   const close=async panel=>{
     await panel.getByRole('button',{name:'Fechar',exact:true}).click();
     await panel.waitFor({state:'detached'});
     assert.equal(await drawer.count(),0);
   };
   await menu.click();
   await openApp('settings');
   await back(page.getByRole('dialog',{name:'Configurações',exact:true}));
   assert.equal(await drawer.locator('[data-app="settings"]').count(),1);
   await openApp('notes');
   await back(page.getByRole('dialog',{name:'Anotações',exact:true}));
   await openApp('dice');
   await back(page.getByRole('dialog',{name:'Balde de Rolagem',exact:true}));
   await openApp('notifications');
   await close(page.getByRole('dialog',{name:'Notificações da Ficha',exact:true}));
   await menu.click();await openApp('aurora');await openApp('gemini');
   await page.getByLabel('Mensagem',{exact:true}).waitFor();
   await back(page.getByRole('dialog',{name:'Aurora · Gemini',exact:true}));
   await drawer.locator('[data-app="groq"]').waitFor();
   assert.equal(await drawer.locator('[data-app="settings"]').count(),0);
   await openApp('groq');await page.getByLabel('Mensagem',{exact:true}).waitFor();
   await close(page.getByRole('dialog',{name:'Aurora · Groq',exact:true}));
   await menu.click();await openApp('calendar');await openApp('calendar-civil');
   await back(page.getByRole('dialog',{name:'Calendário do Corpus',exact:true}));
   await drawer.locator('[data-app="calendar-tormenta"]').waitFor();
   assert.equal(await drawer.locator('[data-app="gemini"]').count(),0);
   await openApp('calendar-tormenta');
   const accord=page.getByRole('dialog',{name:'Calendário do Acordo',exact:true});
   await accord.waitFor();await page.keyboard.press('Escape');await accord.waitFor({state:'detached'});
   assert.equal(await drawer.count(),0);
   await menu.click();await drawer.getByRole('button',{name:'Configurar ficha',exact:true}).click();
   await back(page.getByRole('dialog',{name:'Autenticação e conta',exact:true}));
   await drawer.getByRole('button',{name:'Fechar menu',exact:true}).click();
   assert.equal(await drawer.count(),0);
  });
  await check('real App: keyboard opens deferred dice and recovery center without mutation',async()=>{
   const before=patches;
   const roll=page.locator('#fisico').getByRole('button',{name:'Rolar Força',exact:true});
   await roll.focus();await page.keyboard.press('Enter');
   const dice=page.getByRole('dialog',{name:'Rolador de dados',exact:true});await dice.waitFor();await dice.getByText('Força',{exact:true}).first().waitFor();
   assert.equal(await dice.getByRole('button',{name:'Voltar ao menu de apps',exact:true}).count(),0);
   await page.keyboard.press('Escape');await dice.waitFor({state:'detached'});
   await page.getByRole('button',{name:'Menu principal',exact:true}).last().click();await page.getByRole('button',{name:'Central de recuperação local',exact:true}).click();
   const recovery=page.getByRole('dialog',{name:'Central de recuperação local',exact:true});await recovery.waitFor();await recovery.getByText('Nenhum rascunho local encontrado para esta ficha.',{exact:true}).waitFor();
   await page.keyboard.press('Escape');await recovery.waitFor({state:'detached'});assert.equal(patches,before);
  });
  await page.getByRole('button',{name:'Menu principal',exact:true}).last().click();
  await page.getByTitle('Travada (clique para editar)').click();
  const close=page.getByRole('button',{name:'Fechar menu',exact:true});if(await close.isVisible())await close.click();
  const field=page.getByPlaceholder('Nome',{exact:true});await field.waitFor();
  await check('real App: editing a sheet persists via revision guard',async()=>{
   await field.fill('Fixture Alice editada');
   await page.waitForFunction(()=>Object.keys(localStorage).some(k=>k.startsWith('sheet:aurora_outbox_v1:')));
   await page.waitForFunction(()=>!Object.keys(localStorage).some(k=>k.startsWith('sheet:aurora_outbox_v1:')),{},{timeout:10000});
   assert.equal(rows.get('alice').character.identity.name,'Fixture Alice editada');
   assert.ok(confirmed>=1);
  });
  await check('real App: failed edit survives reload, explicit restore confirms',async()=>{
   fail=true;const before=patches;await field.fill('Fixture Alice recuperada');
   await page.waitForFunction(()=>Object.keys(localStorage).some(k=>k.startsWith('sheet:aurora_outbox_v1:')));
   await page.getByRole('button',{name:'Restaurar / sincronizar'}).waitFor();
   await page.waitForTimeout(1000);assert.ok(patches>before);assert.equal(rows.get('alice').character.identity.name,'Fixture Alice editada');
   await page.reload();await page.getByRole('button',{name:'Restaurar / sincronizar'}).waitFor();
   fail=false;await page.getByRole('button',{name:'Restaurar / sincronizar'}).click();
   await page.waitForFunction(()=>!Object.keys(localStorage).some(k=>k.startsWith('sheet:aurora_outbox_v1:')),{},{timeout:10000});
   assert.equal(rows.get('alice').character.identity.name,'Fixture Alice recuperada');
   await page.screenshot({path:'tests/browser/screenshots/real-app-synthetic-390.png',fullPage:false});
  });
  await check('real App: explicit field reconciliation preserves remote field and local field',async()=>{
   await page.getByRole('button',{name:'Menu principal',exact:true}).last().click();
   await page.getByTitle('Travada (clique para editar)').click();
   if(await close.isVisible())await close.click();
   fail=true;const before=patches;await field.fill('Nome local reconciliado');
   await page.waitForFunction(()=>Object.keys(localStorage).some(k=>k.startsWith('sheet:aurora_outbox_v1:')));
   await page.waitForTimeout(1000);assert.ok(patches>before);
   const row=rows.get('alice');row.character.identity.origin='Origem remota preservada';row.updated_at=new Date(Date.parse(row.updated_at)+1000).toISOString();
   fail=false;
   await page.getByRole('button',{name:'Comparar versões'}).click();
   const review=page.getByRole('dialog',{name:'Revisar divergências'});await review.waitFor();
   const confirm=review.getByRole('button',{name:'Confirmar reconciliação'});
   const name=review.locator('fieldset').filter({hasText:'data › identity › name'});await name.waitFor();
   assert.equal(await confirm.isEnabled(),false);
   await name.getByRole('radio',{name:/Usar local/}).check();
   const origin=review.locator('fieldset').filter({hasText:'data › identity › origin'});await origin.getByRole('radio',{name:/Usar remoto/}).check();
   for(const group of await review.locator('fieldset').all()){const selected=await group.locator('input:checked').count();if(!selected)await group.getByRole('radio',{name:/Usar remoto/}).check()}
   await aScreenshot(page,'conflict-review-390.png');
   await confirm.click();
   await page.waitForFunction(()=>!Object.keys(localStorage).some(k=>k.startsWith('sheet:aurora_outbox_v1:')),{},{timeout:10000});
   assert.equal(row.character.identity.name,'Nome local reconciliado');
   assert.equal(row.character.identity.origin,'Origem remota preservada');
  });
  await check('real App: unavailable battle has no demo combatants and recovers',async()=>{
   battleReadFail=true;
   await page.getByRole('button',{name:'Menu principal',exact:true}).last().click();
   await page.getByRole('button',{name:'Battle Tracker',exact:true}).click();
   await page.getByText('Combate não carregado',{exact:true}).waitFor();
   assert.equal(await page.locator('#bt-timeline').count(),0);
   assert.equal(await page.getByText('Assassino Sombrio',{exact:true}).count(),0);
   battleReadFail=false;await page.getByRole('button',{name:'Tentar novamente',exact:true}).click();
   await page.locator('#bt-timeline').waitFor();
   await page.getByRole('button',{name:'Menu principal',exact:true}).last().click();await page.getByRole('button',{name:'Ficha',exact:true}).click();await page.locator('#identidade').waitFor();
  });
  await check('real App: battle entry persists after navigating away',async()=>{await page.getByRole('button',{name:'Menu principal',exact:true}).last().click();await page.getByRole('button',{name:'Battle Tracker',exact:true}).click();await page.locator('#bt-timeline').waitFor();await page.getByRole('button',{name:'Entrar',exact:true}).click();await page.waitForFunction(()=>Object.keys(localStorage).some(k=>k.startsWith('battle:aurora_outbox_v1:')));await page.getByRole('button',{name:'Menu principal',exact:true}).last().click();await page.getByRole('button',{name:'Ficha',exact:true}).click();await page.waitForFunction(()=>!Object.keys(localStorage).some(k=>k.startsWith('battle:aurora_outbox_v1:')),{},{timeout:10000});assert.equal(battle.data.entities[0].id,'player-alice');await page.getByRole('button',{name:'Menu principal',exact:true}).last().click();await page.getByRole('button',{name:'Battle Tracker',exact:true}).click();await page.locator('#bt-timeline').waitFor();assert.equal(await page.getByRole('button',{name:'Entrar',exact:true}).count(),0);await page.screenshot({path:'tests/browser/screenshots/battle-390.png'})});
  await check('real App: combat dock opens equipment and group health without changing views',async()=>{
   assert.equal(await page.locator('.aurora-dock').getByRole('button',{name:'Balde de Rolagem',exact:true}).count(),0);
   await page.getByRole('button',{name:'Menu principal',exact:true}).last().click();
   await page.getByRole('button',{name:'Balde de Rolagem',exact:true}).waitFor();
   await page.getByRole('button',{name:'Fechar menu',exact:true}).click();
   for(const [action,title] of [['Equipamentos','Equipamento em uso'],['Saúde do grupo','Saúde do grupo']]){
    await page.locator('.aurora-dock').getByRole('button',{name:action,exact:true}).click();
    const panel=page.getByRole('dialog',{name:title,exact:true});
    await panel.waitFor();
    await page.keyboard.press('Escape');
    await panel.waitFor({state:'hidden'});
    await page.locator('#bt-timeline').waitFor();
   }
  });
  await check('real App: environment return restores sheet position',async()=>{
   await page.getByRole('button',{name:'Menu principal',exact:true}).last().click();await page.getByRole('button',{name:'Ficha',exact:true}).click();await page.locator('#fisico').waitFor();
   await page.locator('#fisico').evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
   await page.waitForTimeout(250);
   const before=await page.locator('#fisico').evaluate(el=>el.getBoundingClientRect().top);
   await page.getByRole('button',{name:'Menu principal',exact:true}).last().click();await page.getByRole('button',{name:'Battle Tracker',exact:true}).click();await page.locator('#bt-timeline').waitFor();
   await page.getByRole('button',{name:'Menu principal',exact:true}).last().click();await page.getByRole('button',{name:'Ficha',exact:true}).click();await page.locator('#fisico').waitFor();
   await page.waitForFunction(before=>Math.abs(document.getElementById('fisico').getBoundingClientRect().top-before)<150,before,{timeout:10000});
  });
  await check('real App: cold GM preview loads actual campaign without default username',async()=>{
   readFail=true;const before=patches;
   await page.evaluate(()=>{localStorage.clear();localStorage.setItem('arcana_auth_session',JSON.stringify({role:'gamemaster',username:'gamemaster',name:'Fixture GM'}));localStorage.setItem('arcana_is_gm_view','true')});
   await page.reload();await page.getByText('Ficha ainda não carregada',{exact:true}).waitFor();
   assert.equal(await page.locator('#identidade').count(),0);assert.equal(patches,before);
   readFail=false;await page.getByRole('button',{name:'Tentar novamente',exact:true}).first().click();
   await page.locator('#identidade').waitFor();await page.waitForFunction(()=>document.querySelector('#identidade')?.textContent?.includes('Nome local reconciliado'));
   assert.equal(patches,before);
  });
  await check('real App: GM roster remains accessible above the first section',async()=>{
   await page.locator('#page-start').evaluate(el=>el.scrollIntoView({behavior:'instant'}));
   await page.waitForTimeout(650);
   assert.ok(await page.evaluate(()=>window.scrollY<=1));
   await page.getByTitle('Criar Novo Arquivo de Ficha no Servidor').click({trial:true});
  });
  await check('real App: group summary opens the combat sheet in read-only mode',async()=>{
   const before=patches;
   await page.getByRole('button',{name:'Menu principal',exact:true}).last().click();
   assert.equal(await page.locator('[data-app="party"]').innerText(),'Grupo');
   await page.locator('[data-app="party"]').click();
   const summary=page.getByRole('dialog',{name:'Nome local reconciliado',exact:true});
   await summary.waitFor();
   await summary.getByRole('button',{name:/Saúde/}).click();
   const hp=page.getByRole('dialog',{name:/Nome local reconciliado.*Somente Leitura/i});
   await hp.waitFor();
   assert.equal(await hp.getByText('Cabeça',{exact:true}).count(),1);
   const cells=hp.locator('.damage-box');
   assert.ok(await cells.count()>0);
   assert.ok(await cells.evaluateAll(boxes=>boxes.every(box=>box.disabled)));
   await page.screenshot({path:'tests/browser/screenshots/group-health-390.png'});
   await page.keyboard.press('Escape');await hp.waitFor({state:'detached'});
   await summary.waitFor();
   await page.keyboard.press('Escape');await summary.waitFor({state:'detached'});
   assert.equal(await page.getByRole('dialog',{name:'Companheiros de Campanha'}).count(),0);
   assert.equal(patches,before);
  });
  await check('real App: denied creation retains form and confirmed existing sheet',async()=>{
   await page.getByTitle('Criar Novo Arquivo de Ficha no Servidor').click();
   const fields=page.getByPlaceholder('Vazio',{exact:true});await fields.first().fill('Duplicada');await fields.nth(1).fill('alice');
   await page.getByRole('button',{name:'Criar Personagem',exact:true}).click();
   await page.getByText('Este login já está registrado. Nenhuma ficha foi substituída.',{exact:true}).waitFor();
   assert.equal(await fields.first().inputValue(),'Duplicada');assert.equal(rows.get('alice').character.identity.name,'Nome local reconciliado');
   const bob=structuredClone(rows.get('alice'));bob.username='bob';bob.name='Fixture Bob';bob.character.identity.name='Fixture Bob';rows.set('bob',bob);
   await page.reload();await page.locator('#identidade').waitFor();
  });
  await check('real App: unconfirmed deletion preserves verified character',async()=>{
   await page.getByTitle('Apagar ficha de @alice com a senha do GM').click();
   await page.getByPlaceholder('Digite a senha do GM...').fill('fixture-gm-only');
   await page.getByRole('button',{name:'Confirmar & Apagar',exact:true}).click();
   await page.getByText(/Exclusão não confirmada/).waitFor();assert.ok(deleteAttempts.length>=1);assert.ok(deleteAttempts.every(x=>x.user==='alice'&&x.revision==='eq.'+rows.get('alice').updated_at));
   assert.ok(rows.has('alice'));assert.equal(await page.getByTitle('Ficha de @alice',{exact:true}).count(),1);
  });
  assert.deepEqual(errors,[]);
  console.log('Actual App regression: 15 scenarios passed');
 }catch(error){console.log('APP DIAGNOSTIC:',(await page.locator('body').innerText().catch(()=>'' )).slice(0,1200));await page.screenshot({path:'tests/browser/screenshots/app-failure.png',fullPage:false}).catch(()=>{});throw error}finally{await context.close()}
}


async function aScreenshot(page,name){await page.screenshot({path:'tests/browser/screenshots/'+name,fullPage:false})}

async function celestialCalendars(browser){
 const context=await browser.newContext({reducedMotion:'reduce'});
 try{
  await context.route('**/*',route=>new URL(route.request().url()).origin===base?route.continue():route.abort('blockedbyclient'));
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  for(const width of [360,768])await check('Celestial calendar navigation and shared clock at '+width+'px',async()=>{
   await page.setViewportSize({width,height:850});await page.goto(path+'?celestial-calendar');
   const dialog=page.getByRole('dialog',{name:'Calendário sintético'});
   const luz=dialog.locator('[data-calendar-app=luz]');await luz.waitFor();
   const fits=async()=>assert.ok(await dialog.locator('.cosmic-dialog-panel').first().evaluate(el=>el.scrollWidth<=el.clientWidth+1),'calendar modal horizontal overflow');
   await fits();
   const babsin=luz.locator('[data-orbit=babsin]'),second=luz.locator('[data-orbit=second-sun]');
   const initialSun=await babsin.getAttribute('data-angle'),initialSecond=await second.getAttribute('data-angle');
   const initialSunPosition=await babsin.getAttribute('style');
   await page.emulateMedia({reducedMotion:'no-preference'});
   await luz.getByRole('button',{name:'Arco Aeth · Abertura',exact:true}).click();
   assert.notEqual(await babsin.getAttribute('data-angle'),initialSun);
   await page.waitForFunction(({selector,position})=>document.querySelector(selector)?.getAttribute('style')!==position,{selector:'[data-orbit=babsin]',position:initialSunPosition});
   await page.emulateMedia({reducedMotion:'reduce'});
   assert.equal(await luz.getByRole('button',{name:'Arco Aeth · Abertura',exact:true}).getAttribute('aria-pressed'),'true');
   await luz.getByRole('button',{name:/^Dia 2 ·/}).click();
   assert.equal(await luz.getByRole('button',{name:/^Dia 2 ·/}).getAttribute('aria-pressed'),'true');
   assert.equal(await dialog.getByTestId('calendar-clock').innerText(),'0:480');
   await luz.getByRole('button',{name:'Percorrer Doram',exact:true}).click();
   await luz.getByRole('slider',{name:'Ano do ciclo Doram'}).fill('20');
   assert.notEqual(await second.getAttribute('data-angle'),initialSecond);
   await luz.getByRole('button',{name:'Reproduzir consulta',exact:true}).click();
   await page.waitForFunction(()=>document.querySelector('input[aria-label="Ano do ciclo Doram"]')?.value==='21');
   await luz.getByRole('button',{name:'Pausar consulta',exact:true}).click();
   assert.equal(await dialog.getByTestId('calendar-clock').innerText(),'0:480');
   await luz.getByRole('button',{name:'Hoje',exact:true}).click();
   await luz.getByRole('button',{name:'Percorrer dias',exact:true}).click();
   await luz.getByText('1543 E.A.',{exact:true}).first().waitFor();
   await luz.getByRole('button',{name:'Correspondências',exact:true}).click();
   await luz.getByLabel('Datas correspondentes').getByText(/15 de Março de 1537 E.A./).waitFor();
   await page.screenshot({path:'tests/browser/screenshots/calendar-light-'+width+'.png'});
   await dialog.getByRole('button',{name:'Abrir Lágrimas',exact:true}).click();
   const tears=dialog.locator('[data-calendar-app=lagrima]');await tears.waitFor();
   await fits();
   const yacy=tears.locator('[data-orbit=yacy]'),uyara=tears.locator('[data-orbit=uyara]');
   const beforeYacy=await yacy.getAttribute('data-angle'),beforeUyara=await uyara.getAttribute('data-angle');
   await tears.getByRole('button',{name:'Próximo dia na consulta',exact:true}).click();
   assert.notEqual(await yacy.getAttribute('data-angle'),beforeYacy);
   assert.notEqual(await uyara.getAttribute('data-angle'),beforeUyara);
   await tears.getByRole('slider',{name:'Dia da lunação'}).fill('7');
   assert.equal(await tears.getByRole('button',{name:/^Dia 7 ·/}).getAttribute('aria-pressed'),'true');
   await tears.getByRole('button',{name:'Reproduzir consulta',exact:true}).click();
   await page.waitForFunction(()=>document.querySelector('input[aria-label="Dia da lunação"]')?.value==='8');
   await tears.getByRole('button',{name:'Pausar consulta',exact:true}).click();
   assert.equal(await dialog.getByTestId('calendar-clock').innerText(),'0:480');
   await tears.getByRole('button',{name:'Percorrer inclinação',exact:true}).click();
   const planeYacy=tears.locator('[data-lunar-plane=yacy]'),planeUyara=tears.locator('[data-lunar-plane=uyara]');
   const tilt=async(el)=>Number(await el.getAttribute('data-tilt'));
   await tears.getByRole('slider',{name:'Ano do ciclo de inclinação'}).fill('9');
   assert.ok(Math.abs(await tilt(planeYacy)-await tilt(planeUyara))>25);
   await tears.getByRole('button',{name:'Consultar alinhamento 1',exact:true}).click();
   await tears.getByText('Anéis alinhados',{exact:true}).waitFor();
   assert.ok(Math.abs(await tilt(planeYacy)-await tilt(planeUyara))<.1);
   const initialPlane=await tilt(planeYacy);
   await tears.getByRole('button',{name:'Consultar alinhamento 17',exact:true}).click();
   await tears.getByText('Anéis alinhados',{exact:true}).waitFor();
   assert.ok(Math.abs(await tilt(planeYacy)-await tilt(planeUyara))<.1);
   assert.ok(Math.abs(await tilt(planeYacy)-initialPlane)>1,'shared tilt also changes');
   assert.equal(await dialog.getByTestId('calendar-clock').innerText(),'0:480');
   await tears.getByRole('button',{name:'Hoje',exact:true}).click();
   await tears.getByRole('button',{name:'Percorrer dias',exact:true}).click();
   await fits();
   await tears.getByRole('button',{name:'Yanduré +',exact:true}).click();
   const year=tears.getByRole('spinbutton',{name:'Consultar ano'});await year.fill('4');await tears.getByRole('button',{name:'Ir',exact:true}).click();
   assert.equal(await tears.getByRole('button',{name:'Yanduré +',exact:true}).count(),0);
   assert.equal(await tears.getByRole('button',{name:'Orumã',exact:true}).getAttribute('aria-pressed'),'true');
   await tears.getByRole('button',{name:'Hoje',exact:true}).click();
   await dialog.getByRole('button',{name:'Avançar relógio',exact:true}).click();
   assert.equal(await dialog.getByTestId('calendar-clock').innerText(),'0:1080');
   assert.equal(await tears.getByRole('button',{name:/^Dia 2 ·/}).getAttribute('aria-current'),'date');
   await page.screenshot({path:'tests/browser/screenshots/calendar-tears-'+width+'.png'});
   await dialog.getByRole('button',{name:'Abrir Acordo',exact:true}).click();
   await dialog.locator('[data-calendar-app=tormenta]').waitFor();
   await dialog.getByRole('button',{name:'Dias de Acerto',exact:true}).click();
   await dialog.getByText('Entreanos · fora dos meses e semanas').waitFor();await fits();
   await dialog.getByRole('button',{name:'Abrir Corpus',exact:true}).click();
   const corpus=dialog.locator('[data-calendar-app=civil]');await corpus.waitFor();await fits();
   await corpus.getByText('15 Martis, 1537 E.A.',{exact:true}).waitFor();
   await corpus.getByRole('button',{name:'Dia 16',exact:true}).click();
   await corpus.getByText('16 Martis, 1537 E.A.',{exact:true}).waitFor();
   await corpus.getByRole('button',{name:'Correspondências',exact:true}).click();
   await corpus.getByLabel('Datas correspondentes').getByText(/2 Aren, 537 do Acordo/).waitFor();
   assert.equal(await dialog.getByTestId('calendar-clock').innerText(),'0:1080');
   await corpus.getByRole('button',{name:'Voltar à data atual',exact:true}).click();
   await corpus.getByText('15 Martis, 1537 E.A.',{exact:true}).waitFor();
   await page.screenshot({path:'tests/browser/screenshots/calendar-corpus-'+width+'.png'});
   assert.deepEqual(errors,[]);
  });
 }finally{await context.close()}
}
