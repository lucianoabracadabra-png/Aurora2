const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const origin='http://127.0.0.1:4180';
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{
 for(const width of [360,390,768,1440]){
 const context=await browser.newContext({viewport:{width,height:844},reducedMotion:'reduce'});
 const errors=[],outbound=[];
 await context.route('**/*',route=>{if(new URL(route.request().url()).origin!==origin){outbound.push(route.request().url());return route.abort()}return route.continue()});
 const p=await context.newPage();p.on('pageerror',e=>errors.push(String(e)));
 await p.goto(origin+'/cosmic-lab.html');await p.getByRole('heading',{name:'Dossiê vivo.'}).waitFor();
 const noOverflow=()=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
 assert.equal(await noOverflow(),true,'sheet overflow '+width);
 await p.getByRole('button',{name:'Inspecionar Força',exact:true}).click();
 const dialog=p.getByRole('dialog',{name:'Força',exact:true});await dialog.waitFor();await p.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});
 await p.getByRole('button',{name:'Men.',exact:true}).click();await p.getByRole('button',{name:'Inspecionar Atributo M1',exact:true}).waitFor();
 await p.getByRole('button',{name:'Soc.',exact:true}).click();await p.getByRole('button',{name:'Inspecionar Empatia',exact:true}).waitFor();
 await p.getByRole('button',{name:'Sessão',exact:true}).click();assert.equal(await p.getByText('Luz é informação.',{exact:true}).isVisible(),false);
 await p.getByRole('button',{name:'Estudo',exact:true}).click();
 await p.getByRole('button',{name:'Densidade: normal',exact:true}).click();await p.getByRole('button',{name:'Densidade: compacta',exact:true}).waitFor();
 await p.getByRole('button',{name:'Densidade: compacta',exact:true}).click();
 await p.keyboard.press('Control+k');await p.getByRole('dialog',{name:'Comandos',exact:true}).waitFor();await p.getByRole('searchbox').fill('Fundamentos');await p.getByRole('button',{name:'Fundamentos e tokens',exact:true}).click();
 await p.getByRole('heading',{name:'Matéria & escala.',exact:true}).waitFor();assert.equal(await noOverflow(),true,'system overflow '+width);
 await p.getByLabel('Reduzir movimento neste laboratório').check();
 await p.locator('button[data-page="motion"]:visible').click();await p.getByRole('heading',{name:'Estado & movimento.',exact:true}).waitFor();assert.equal(await noOverflow(),true,'motion overflow '+width);
 await p.getByRole('button',{name:'Manifestação',exact:true}).click();await p.getByRole('heading',{name:'Fluxo ativo',exact:true}).waitFor();
 await p.getByRole('button',{name:'Comparar',exact:true}).click();await p.getByRole('dialog',{name:'Comparação de versões',exact:true}).waitFor();await p.keyboard.press('Escape');
 await p.locator('button[data-page="tools"]:visible').click();await p.getByRole('heading',{name:'Instrumentos.',exact:true}).waitFor();assert.equal(await noOverflow(),true,'tools overflow '+width);
 await p.getByRole('button',{name:'Inspecionar objeto',exact:true}).click();await p.getByRole('dialog',{name:'Espada de viagem',exact:true}).waitFor();await p.keyboard.press('Escape');
 assert.deepEqual(errors,[]);assert.deepEqual(outbound,[]);
 assert.equal(await p.evaluate(()=>localStorage.length),0);
 console.log('PASS Cosmic laboratory: '+width+'px / navigation, dialog, density, motion, no external network');
 await context.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
