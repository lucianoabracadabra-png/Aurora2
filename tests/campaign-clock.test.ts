import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {CalendarAppView} from '../src/components/calendars/CalendarAppView';
import {calendarAppForId,calendarLauncherApps,calendarsForApp} from '../src/utils/calendarApps';
import test from 'node:test';
import assert from 'node:assert/strict';
import {ACCORD_MONTHS,ACCORD_WEEKDAYS,daysInMonth,weekdayIndex,validGameDate,formatGameDate,shiftCalendarPeriod,migrateCampaignClock,advanceClock,calendarDate,createCampaignClock,dateFromDay,dayNumber,setCalendarDate,validateCampaignClock,resolveCampaignClock,prepareClockSave,formatGameTime} from '../src/utils/campaignClock';
import {createDefaultCampaignWorkspace,normalizeCampaignWorkspace,parseCampaignNotesEnvelope,serializeCampaignNotesEnvelope} from '../src/utils/campaignWorkspace';
test('confirmed year 537, working civil date and clock frozen until advanced; uncalibrated epochs are not invented',()=>{
 const c=createCampaignClock('main');assert.equal(c.minute,480);assert.deepEqual(calendarDate(c,c.calendars[0]),{year:537,month:1,day:1});
 assert.ok(c.calendars[0].provisional);assert.ok(c.calendars.slice(1).every(x=>calendarDate(c,x)===null));assert.ok(validateCampaignClock(c));
 assert.equal(calendarDate(createCampaignClock('other'),createCampaignClock('other').calendars[0]),null);
});
test('all calibrated calendars follow the same elapsed time across midnight; different epoch and large year supported',()=>{
 let c=createCampaignClock('main');c=setCalendarDate(c,'civil',{year:1600,month:2,day:28},true);c=setCalendarDate(c,'universal',{year:13_000_248_877,month:12,day:31},true);
 c=advanceClock(c,16*60+30);
 assert.equal(formatGameTime(c.minute),'00:30');assert.deepEqual(calendarDate(c,c.calendars[0]),{year:537,month:1,day:2});
 assert.deepEqual(calendarDate(c,c.calendars[1]),{year:1600,month:2,day:29});
 assert.deepEqual(calendarDate(c,c.calendars[2]),{year:13_000_248_878,month:1,day:1});
 const previous=advanceClock(c,-31);assert.equal(formatGameTime(previous.minute),'23:59');assert.deepEqual(calendarDate(previous,previous.calendars[1]),{year:1600,month:2,day:28});
});
test('Gregorian-style day conversion is reversible including year zero and huge epoch date',()=>{
 for(const d of [{year:0,month:2,day:29},{year:1,month:1,day:1},{year:1900,month:3,day:1},{year:2000,month:2,day:29},{year:13_000_000_000,month:6,day:15}])assert.deepEqual(dateFromDay(dayNumber(d)),d);
 assert.throws(()=>dayNumber({year:1900,month:2,day:29}));
});
test('campaign calendar write is GM-only, scoped, revision-cas protected, keeps HQ and opaque other clocks',()=>{
 const ws=createDefaultCampaignWorkspace(['alice']);ws.headquarters={main:{legacy:'preserve'}};ws.clocks={other:{schemaVersion:99}};const gm={role:'gamemaster',username:'gm'} as const;const player={role:'player',username:'alice'} as const;
 const c=resolveCampaignClock(ws,'main',player).clock;
 assert.throws(()=>prepareClockSave(ws,'main',player,true,c,0,'now'));
 assert.throws(()=>prepareClockSave(ws,'main',gm,false,c,0,'now'));
 assert.throws(()=>resolveCampaignClock(ws,'main',{role:'player',username:'bob'}));
 const saved=prepareClockSave(ws,'main',gm,true,advanceClock(c,60),0,'now');
 assert.equal(saved.clock.revision,1);assert.equal(resolveCampaignClock(saved.workspace,'main',player).clock.minute,540);
 assert.deepEqual(saved.workspace.headquarters,ws.headquarters);assert.deepEqual(saved.workspace.clocks?.other,{schemaVersion:99});
 assert.throws(()=>prepareClockSave(saved.workspace,'main',gm,true,c,0,'later'));
 assert.deepEqual(normalizeCampaignWorkspace(saved.workspace).clocks,saved.workspace.clocks);
 assert.deepEqual(parseCampaignNotesEnvelope(serializeCampaignNotesEnvelope('notas',saved.workspace)).workspace.clocks,saved.workspace.clocks);
});

test('Acordo uses ten 36-day months, six weekdays and no weekday during Acerto',()=>{
 assert.deepEqual(ACCORD_MONTHS,['Aren','Doven','Tiren','Khalen','Varen','Suren','Zayen','Eshen','Naven','Othren']);
 assert.deepEqual(ACCORD_WEEKDAYS,['Aq','Tem','Khem','Rem','Zem','Sham']);
 for(let month=1;month<=10;month++){
  assert.equal(daysInMonth(537,month,'accord'),36);
  assert.equal(weekdayIndex({year:537,month,day:1},'accord'),0);
  assert.equal(weekdayIndex({year:537,month,day:36},'accord'),5);
 }
 assert.equal(weekdayIndex({year:537,month:0,day:5},'accord'),null);
 assert.equal(validGameDate({year:537,month:11,day:1},'accord'),false);
 assert.equal(validGameDate({year:537,month:4,day:37},'accord'),false);
 assert.equal(formatGameDate({year:537,month:4,day:18},'accord'),'18 Khalen, 537 do Acordo');
 assert.equal(formatGameDate({year:540,month:0,day:6},'accord'),'Volta · 540 do Acordo');
 assert.deepEqual(shiftCalendarPeriod({year:537,month:10},1,'accord'),{year:537,month:0});
 assert.deepEqual(shiftCalendarPeriod({year:537,month:0},1,'accord'),{year:538,month:1});
 assert.deepEqual(shiftCalendarPeriod({year:538,month:1},-1,'accord'),{year:537,month:0});
});
test('Acordo intercalation, 128-year exception and reversible conversion',()=>{
 for(const [year,expected] of [[512,5],[536,6],[537,5],[540,6],[600,6],[640,5],[2000,6],[2048,5]]){
  assert.equal(daysInMonth(year,0,'accord'),expected);
  assert.equal(validGameDate({year,month:0,day:6},'accord'),expected===6);
 }
 const start=dayNumber({year:513,month:1,day:1},'accord'),end=dayNumber({year:641,month:1,day:1},'accord');
 assert.equal(end-start,46751);
 for(let index=start;index<end;index++)assert.equal(dayNumber(dateFromDay(index,'accord'),'accord'),index);
 for(const d of [{year:0,month:0,day:5},{year:13_000_000_000,month:10,day:36},{year:20_000_000_000,month:0,day:5}]){
  assert.deepEqual(dateFromDay(dayNumber(d,'accord'),'accord'),d);
 }
});
test('clock crosses Othren, Acerto, Volta and Aren; Corpus elapsed days stay synchronized',()=>{
 let c=createCampaignClock('main');
 c=setCalendarDate(c,'tormenta',{year:537,month:10,day:36},false);
 c=setCalendarDate(c,'civil',{year:1600,month:12,day:31},true);
 c=advanceClock(c,1440);
 assert.deepEqual(calendarDate(c,c.calendars[0]),{year:537,month:0,day:1});
 assert.deepEqual(calendarDate(c,c.calendars[1]),{year:1601,month:1,day:1});
 c=advanceClock(c,5*1440);
 assert.deepEqual(calendarDate(c,c.calendars[0]),{year:538,month:1,day:1});
 assert.equal(weekdayIndex(calendarDate(c,c.calendars[0])!,'accord'),0);
 c=setCalendarDate(c,'tormenta',{year:540,month:0,day:5},false);
 c=advanceClock(c,1440);
 assert.deepEqual(calendarDate(c,c.calendars[0]),{year:540,month:0,day:6});
 c=advanceClock(c,1440);
 assert.deepEqual(calendarDate(c,c.calendars[0]),{year:541,month:1,day:1});
 assert.deepEqual(calendarDate(advanceClock(c,-1440),c.calendars[0]),{year:540,month:0,day:6});
 assert.throws(()=>setCalendarDate(c,'tormenta',{year:537,month:0,day:6},false));
});
test('legacy clocks migrate by year ordinal without modifying elapsed time, revision, other calendars or original anchor',()=>{
 const ws=createDefaultCampaignWorkspace(['alice']);
 const gm={role:'gamemaster',username:'gm'} as const;
 const initial=createCampaignClock('main');
 const old={...initial,schemaVersion:1,revision:9,minute:915,elapsedDay:12,calendars:initial.calendars.map(x=>x.id==='tormenta'?{...x,name:'Tormenta',anchor:{date:{year:537,month:5,day:6},elapsedDay:2},provisional:false}:x.id==='civil'?{...x,anchor:{date:{year:1600,month:2,day:20},elapsedDay:2}}:x)};
 ws.clocks={main:old,other:{schemaVersion:99}};
 const before=JSON.stringify(ws);
 const {clock,persisted,needsMigration}=resolveCampaignClock(ws,'main',gm);
 assert.equal(JSON.stringify(ws),before);
 assert.equal(clock.schemaVersion,2);assert.equal(clock.revision,9);assert.equal(clock.elapsedDay,12);assert.equal(clock.minute,915);
 assert.equal(clock.calendars[0].name,'Calendário do Acordo');
 assert.deepEqual(clock.calendars[0].anchor,{date:{year:537,month:4,day:18},elapsedDay:2});
 assert.deepEqual(clock.calendars[0].legacyAnchor,old.calendars[0].anchor);
 assert.equal(clock.calendars[0].provisional,true);
 assert.deepEqual(clock.calendars[1],old.calendars[1]);
 assert.deepEqual(calendarDate(clock,clock.calendars[0]),{year:537,month:4,day:28});
 assert.equal(persisted,true);assert.equal(needsMigration,true);
 const saved=prepareClockSave(ws,'main',gm,true,clock,9,'now');
 assert.equal(saved.clock.revision,10);
 assert.equal(resolveCampaignClock(saved.workspace,'main',gm).needsMigration,false);
 assert.deepEqual(saved.workspace.clocks?.other,{schemaVersion:99});
 assert.throws(()=>migrateCampaignClock({schemaVersion:99}));
 const special={...old,calendars:old.calendars.map(x=>x.id==='tormenta'?{...x,anchor:{date:{year:512,month:12,day:31},elapsedDay:0}}:x)};
 assert.deepEqual(migrateCampaignClock(special).calendars[0].anchor?.date,{year:513,month:1,day:1});
});

test('calendar launcher separates the seven apps and never substitutes a hidden calendar',()=>{
 assert.equal(calendarLauncherApps(true).length,7);
 assert.deepEqual(calendarLauncherApps(false).map(app=>app.id),['tormenta','civil','luz','lagrima','chronologies']);
 assert.equal(new Set(calendarLauncherApps(true).map(app=>app.layout)).size,7);
 const clock=createCampaignClock('main');
 assert.deepEqual(calendarsForApp(clock,'tormenta',false).map(cal=>cal.id),['tormenta']);
 assert.deepEqual(calendarsForApp(clock,'universal',false),[]);
 assert.deepEqual(calendarsForApp(clock,'universal',true).map(cal=>cal.id),['universal']);
 assert.deepEqual(calendarsForApp(clock,'chronologies',true),[]);
 assert.deepEqual(calendarsForApp(clock,'chronologies',false),[]);
 const patched={...clock,calendars:clock.calendars.map(c=>c.id==='tormenta'?{...c,visible:false}:c.id==='universal'?{...c,visible:true}:c)};
 assert.deepEqual(calendarsForApp(patched,'tormenta',false),[]);
 assert.deepEqual(calendarsForApp(patched,'chronologies',false).map(c=>c.id),['universal']);
 const custom={id:'custom',name:'Local',anchor:null,provisional:true,visible:true};
 patched.calendars.push(custom);
 assert.deepEqual(calendarsForApp(patched,'chronologies',true).map(c=>c.id),['custom']);
 assert.equal(calendarAppForId(custom.id),'chronologies');
 assert.equal(calendarAppForId('universal'),'universal');
});
test('each calendar app renders its own view and remaining calendars have no invented current dates',()=>{
 const clock=createCampaignClock('main');
 for(const entry of calendarLauncherApps(true).filter(app=>app.id!=='chronologies')){
  const c=calendarsForApp(clock,entry.id,true)[0];
  const html=renderToStaticMarkup(createElement(CalendarAppView,{entry:entry.id,calendar:c,date:calendarDate(clock,c),minute:clock.minute}));
  assert.match(html,new RegExp('data-calendar-app="'+entry.id+'"'));
  if(entry.id==='tormenta'){
   assert.match(html,/537 do Acordo/);assert.match(html,/Aq/);assert.match(html,/Sham/);
   assert.match(html,/Dias de Acerto/);
  }else{
   assert.match(html,/Época não sincronizada/);assert.match(html,/Exemplo de calendário/);
   assert.doesNotMatch(html,/537 do Acordo/);
  }
  if(entry.id==='luz')assert.match(html,/Meses do ano/);
  if(entry.id==='lagrima')assert.match(html,/Sequência dos dias do mês/);
 }
});
