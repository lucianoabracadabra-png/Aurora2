import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {CalendarAppView} from '../src/components/calendars/CalendarAppView';
import {CalendarRemindersPanel} from '../src/components/calendars/CalendarRemindersPanel';
import {calendarAppForId,calendarLauncherApps,calendarsForApp,CALENDAR_APPS} from '../src/utils/calendarApps';
import test from 'node:test';
import assert from 'node:assert/strict';
import {calendarPeriods,calendarSystem,ACCORD_MONTHS,ACCORD_WEEKDAYS,daysInMonth,weekdayIndex,validGameDate,formatGameDate,shiftCalendarPeriod,migrateCampaignClock,advanceClock,calendarDate,createCampaignClock,dateFromDay,dayNumber,setCalendarDate,validateCampaignClock,resolveCampaignClock,prepareClockSave,formatGameTime,translateCalendarDate,accordDate,CORPUS_REFERENCE,LIGHT_REFERENCE,referenceTearDate,doramCorpusCycle,advanceCalendarDays,goToCalendarDate,CORPUS_ORIGINAL_MONTHS,shiftGameDate,stepCalendarScale,remindersForDate,remindersInPeriod} from '../src/utils/campaignClock';
import {LIGHT_ARCS,LIGHT_PHASES,TEAR_MONTHS,TEAR_PHASES,TEAR_LEAP_POSITIONS,phaseWindows,celestialPhase,tearCyclePosition,tearIntercalary,tearMonthsBeforeYear,TEAR_ALIGNMENT_DAYS,TEAR_CONFIGURATION_DAYS,solarDialAngles,moonDialPhase,dialOrbitPoint,shortestOrbitDelta,simulatedCrystalAngles,lunarPrecession,MEAN_SOLAR_YEAR,LUNAR_PRECESSION_REFERENCE_LIGHT_YEAR} from '../src/utils/celestialCalendar';
import {createDefaultCampaignWorkspace,normalizeCampaignWorkspace,parseCampaignNotesEnvelope,serializeCampaignNotesEnvelope} from '../src/utils/campaignWorkspace';
test('canonical present and operational anchors are initialized only in the main campaign',()=>{
 const c=createCampaignClock('main');assert.equal(c.minute,480);assert.deepEqual(calendarDate(c,c.calendars[0]),{year:537,month:1,day:1});
 assert.ok(c.calendars[0].provisional);assert.deepEqual(calendarDate(c,c.calendars[1]),CORPUS_REFERENCE);assert.equal(c.calendars[1].provisional,false);
 assert.deepEqual(calendarDate(c,c.calendars[3]),LIGHT_REFERENCE);assert.ok(c.calendars[3].provisional);
 assert.deepEqual(calendarDate(c,c.calendars[4]),referenceTearDate());assert.ok(c.calendars[4].provisional);
 assert.ok([c.calendars[2],c.calendars[5]].every(x=>calendarDate(c,x)===null));assert.ok(validateCampaignClock(c));
 assert.ok(createCampaignClock('other').calendars.every(x=>x.anchor===null));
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
 assert.throws(()=>prepareClockSave(ws,'main',player,true,c,0,'2026-12-23T15:00:00.000Z'));
 assert.throws(()=>prepareClockSave(ws,'main',gm,false,c,0,'2026-12-23T15:00:00.000Z'));
 assert.throws(()=>resolveCampaignClock(ws,'main',{role:'player',username:'bob'}));
 const saved=prepareClockSave(ws,'main',gm,true,advanceClock(c,60),0,'2026-12-23T15:00:00.000Z');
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
 assert.equal(clock.schemaVersion,3);assert.equal(clock.revision,9);assert.equal(clock.elapsedDay,12);assert.equal(clock.minute,915);
 assert.equal(clock.calendars[0].name,'Calendário do Acordo');
 assert.deepEqual(clock.calendars[0].anchor,{date:{year:537,month:4,day:18},elapsedDay:2});
 assert.deepEqual(clock.calendars[0].legacyAnchor,old.calendars[0].anchor);
 assert.equal(clock.calendars[0].provisional,true);
 assert.deepEqual(clock.calendars[1],old.calendars[1]);
 assert.deepEqual(calendarDate(clock,clock.calendars[0]),{year:537,month:4,day:28});
 assert.equal(persisted,true);assert.equal(needsMigration,true);
 const saved=prepareClockSave(ws,'main',gm,true,clock,9,'2026-12-23T15:00:00.000Z');
 assert.equal(saved.clock.revision,10);
 assert.equal(resolveCampaignClock(saved.workspace,'main',gm).needsMigration,false);
 assert.deepEqual(saved.workspace.clocks?.other,{schemaVersion:99});
 assert.throws(()=>migrateCampaignClock({schemaVersion:99}));
 const special={...old,calendars:old.calendars.map(x=>x.id==='tormenta'?{...x,anchor:{date:{year:512,month:12,day:31},elapsedDay:0}}:x)};
 assert.deepEqual(migrateCampaignClock(special).calendars[0].anchor?.date,{year:513,month:1,day:1});
});

test('calendar launcher groups Universo and Templos into Outros and never substitutes a hidden calendar',()=>{
 assert.deepEqual(calendarLauncherApps(true).map(app=>app.id),['tormenta','civil','luz','ehim-erim','lagrima','chronologies']);
 assert.deepEqual(calendarLauncherApps(false).map(app=>app.id),['tormenta','civil','luz','ehim-erim','lagrima','chronologies']);
 assert.equal(new Set(CALENDAR_APPS.map(app=>app.layout)).size,7);
 const clock=createCampaignClock('main');
 assert.deepEqual(calendarsForApp(clock,'tormenta',false).map(cal=>cal.id),['tormenta']);
 assert.deepEqual(calendarsForApp(clock,'universal',false),[]);
 assert.deepEqual(calendarsForApp(clock,'universal',true).map(cal=>cal.id),['universal']);
 assert.deepEqual(calendarsForApp(clock,'chronologies',true).map(cal=>cal.id),['universal','terceiro-templo']);
 assert.deepEqual(calendarsForApp(clock,'chronologies',false),[]);
 const patched={...clock,calendars:clock.calendars.map(c=>c.id==='tormenta'?{...c,visible:false}:c.id==='universal'?{...c,visible:true}:c)};
 assert.deepEqual(calendarsForApp(patched,'tormenta',false),[]);
 assert.deepEqual(calendarsForApp(patched,'chronologies',false).map(c=>c.id),['universal']);
 const custom={id:'custom',name:'Local',anchor:null,provisional:true,visible:true};
 patched.calendars.push(custom);
 assert.deepEqual(calendarsForApp(patched,'chronologies',true).map(c=>c.id),['universal','terceiro-templo','custom']);
 assert.equal(calendarAppForId(custom.id),'chronologies');
 assert.equal(calendarAppForId('universal'),'universal');
});
test('each calendar app renders its own view and remaining calendars have no invented current dates',()=>{
 const clock=createCampaignClock('main');
 for(const entry of CALENDAR_APPS.filter(app=>app.id!=='chronologies')){
  const c=calendarsForApp(clock,entry.id,true)[0];
  const html=renderToStaticMarkup(createElement(CalendarAppView,{entry:entry.id,calendar:c,date:calendarDate(clock,c),minute:clock.minute,clock:entry.id==='luz'||entry.id==='lagrima'?clock:undefined}));
  if(entry.id!=='ehim-erim')assert.match(html,new RegExp('data-calendar-app="'+entry.id+'"'));
  if(entry.id==='tormenta'){
   assert.match(html,/537 do Acordo/);assert.match(html,/Aq/);assert.match(html,/Sham/);
   assert.match(html,/Dias de Acerto/);
  }else if(entry.id==='civil'){
   assert.match(html,/17 de Julho de 1540 E.A./);assert.match(html,/17 Iular/);
  }else if(entry.id==='universal'){
   assert.match(html,/13,8 bilhões/);
  }else if(entry.id==='terceiro-templo'){
   assert.match(html,/1537 E.A./);
  }else if(entry.id==='ehim-erim'){
   assert.match(html,/Referência/);assert.doesNotMatch(html,/537 do Acordo/);
  }else if(entry.id==='luz'){
   assert.match(html,/Roda dos oito Arcos/);assert.match(html,/Esh/);assert.match(html,/Doram/);assert.doesNotMatch(html,/Janeiro/);
  }else if(entry.id==='lagrima'){
   assert.match(html,/Sequência dos dias do mês/);assert.doesNotMatch(html,/Janeiro/);
  }
 }
});

test('Luz has eight distinct arcs and 24 contiguous phases, rounded mean-motion boundaries and no weekdays',()=>{
 assert.equal(calendarSystem('luz'),'light');
 assert.deepEqual(LIGHT_ARCS.map(x=>x.name),['Esh','Aeth','Zahir','Khem','Ezir','Urem','Nem','Thar']);
 assert.deepEqual(LIGHT_PHASES.map(x=>x.name),['En','Reth','Un']);
 for(const year of [0,1,128,4_603_218_472,20_000_000_000]){
  const periods=calendarPeriods('light',year);assert.equal(periods.length,8);
  const lengths=periods.map(month=>daysInMonth(year,month,'light'));
  assert.ok([365,366].includes(lengths.reduce((a,b)=>a+b,0)));
  for(const month of periods){
   const windows=phaseWindows(year,month,'light');assert.equal(windows.length,3);
   assert.equal(windows[0].first,1);assert.equal(windows[2].last,lengths[month-1]);
   for(let i=0;i<3;i++){assert.ok([15,16].includes(windows[i].last-windows[i].first+1));if(i)assert.equal(windows[i].first,windows[i-1].last+1);}
   const d={year,month,day:lengths[month-1]};assert.equal(weekdayIndex(d,'light'),null);assert.deepEqual(dateFromDay(dayNumber(d,'light'),'light'),d);
  }
 }
 assert.deepEqual(shiftCalendarPeriod({year:9,month:8},1,'light'),{year:10,month:1});
 assert.deepEqual(shiftCalendarPeriod({year:10,month:1},-1,'light'),{year:9,month:8});
 assert.equal(validGameDate({year:10,month:9,day:1},'light'),false);
 assert.match(formatGameDate({year:4_603_218_472,month:1,day:1},'light'),/Esh · En · 4\.603\.218\.472 da Luz/);
});
test('Lágrimas uses a 19-year, 235-moon cycle with eight phases, Yanduré and safe navigation across leap years',()=>{
 assert.equal(calendarSystem('lagrima'),'tears');
 assert.equal(TEAR_MONTHS[12],'Yanduré');assert.equal(TEAR_PHASES[0].meaning,'Sofrimento de Uyara');
 assert.deepEqual(Array.from({length:19},(_,i)=>i+1).filter(tearIntercalary),[...TEAR_LEAP_POSITIONS]);
 assert.equal(tearMonthsBeforeYear(20)-tearMonthsBeforeYear(1),235);
 assert.equal(tearMonthsBeforeYear(39)-tearMonthsBeforeYear(20),235);
 assert.equal(tearCyclePosition(20),1);
 for(const year of [0,1,3,19,20,248_885,20_000_000_000]){
  const months=calendarPeriods('tears',year);
  assert.equal(months.length,tearIntercalary(year)?13:12);
  for(const month of months){
   const length=daysInMonth(year,month,'tears');assert.ok([29,30].includes(length));
   const windows=phaseWindows(year,month,'tears');assert.equal(windows.length,8);
   assert.equal(windows[0].first,1);assert.equal(windows[7].last,length);
   for(let i=0;i<8;i++){assert.ok([3,4].includes(windows[i].last-windows[i].first+1));if(i)assert.equal(windows[i].first,windows[i-1].last+1);}
   for(const day of [1,length]){const d={year,month,day};assert.deepEqual(dateFromDay(dayNumber(d,'tears'),'tears'),d);assert.equal(weekdayIndex(d,'tears'),null);}
   assert.equal(celestialPhase(year,month,1,'tears'),0);
  }
 }
 assert.deepEqual(shiftCalendarPeriod({year:3,month:12},1,'tears'),{year:3,month:13});
 assert.deepEqual(shiftCalendarPeriod({year:3,month:13},1,'tears'),{year:4,month:1});
 assert.deepEqual(shiftCalendarPeriod({year:4,month:1},-1,'tears'),{year:3,month:13});
 assert.deepEqual(shiftCalendarPeriod({year:3,month:1},-1,'tears'),{year:2,month:12});
 assert.equal(validGameDate({year:4,month:13,day:1},'tears'),false);
 assert.equal(TEAR_CONFIGURATION_DAYS,273);assert.ok(Math.abs(TEAR_ALIGNMENT_DAYS-8.02941176)<1e-6);
 // Exhaustively check every day of a full intercalary cycle.
 const start=dayNumber({year:1,month:1,day:1},'tears'),end=dayNumber({year:20,month:1,day:1},'tears');
 for(let i=start;i<end;i++)assert.equal(dayNumber(dateFromDay(i,'tears'),'tears'),i);
});
test('Lágrimas rolls at reference sunset while Luz, Corpus and Accord roll at midnight; anchors set after sunset stay stable',()=>{
 let c=createCampaignClock('main');
 c=advanceClock(c,599);
 c=setCalendarDate(c,'lagrima',{year:3,month:12,day:daysInMonth(3,12,'tears')},true);
 c=setCalendarDate(c,'luz',{year:4_603_218_472,month:8,day:daysInMonth(4_603_218_472,8,'light')},true);
 c=setCalendarDate(c,'civil',{year:1537,month:12,day:31},true);
 c=advanceClock(c,1);assert.equal(formatGameTime(c.minute),'18:00');
 assert.deepEqual(calendarDate(c,c.calendars[4]),{year:3,month:13,day:1});
 assert.equal(calendarDate(c,c.calendars[1])?.year,1537);assert.equal(calendarDate(c,c.calendars[3])?.month,8);
 c=setCalendarDate(c,'lagrima',{year:3,month:13,day:1},true);
 assert.deepEqual(calendarDate(c,c.calendars[4]),{year:3,month:13,day:1});
 c=advanceClock(c,360);assert.equal(formatGameTime(c.minute),'00:00');
 assert.deepEqual(calendarDate(c,c.calendars[4]),{year:3,month:13,day:1});
 assert.deepEqual(calendarDate(c,c.calendars[3]),{year:4_603_218_473,month:1,day:1});
 assert.deepEqual(calendarDate(c,c.calendars[1]),{year:1538,month:1,day:1});
 c=advanceClock(c,-361);assert.deepEqual(calendarDate(c,c.calendars[4]),{year:3,month:12,day:daysInMonth(3,12,'tears')});
});
test('V2 placeholders migrate current ordinal only, preserve prior anchors, Accord and Corpus, and never invent unset dates',()=>{
 const current=createCampaignClock('main');
 const before={...current,schemaVersion:2,revision:7,minute:1140,elapsedDay:13,calendars:current.calendars.map(cal=>cal.id==='luz'||cal.id==='lagrima'?{...cal,provisional:false,anchor:{date:{year:2024,month:12,day:20},elapsedDay:2}}:cal)};
 const snapshot=JSON.stringify(before);
 const after=migrateCampaignClock(before);
 assert.equal(JSON.stringify(before),snapshot);
 assert.equal(after.schemaVersion,3);assert.equal(after.minute,1140);assert.equal(after.elapsedDay,13);assert.equal(after.revision,7);
 assert.deepEqual(after.calendars[0],before.calendars[0]);
 assert.deepEqual(after.calendars[1],before.calendars[1]);
 for(const i of [3,4]){assert.deepEqual(after.calendars[i].legacyAnchor,before.calendars[i].anchor);assert.equal(after.calendars[i].provisional,true);const system=calendarSystem(after.calendars[i].id);const oldDate=dateFromDay(dayNumber(before.calendars[i].anchor!.date)+11);const ordinal=dayNumber(oldDate)-dayNumber({year:oldDate.year,month:1,day:1});assert.deepEqual(calendarDate(after,after.calendars[i]),dateFromDay(dayNumber({year:oldDate.year,month:1,day:1},system)+ordinal,system));}
 assert.equal(after.calendars[2].anchor,null);
 assert.deepEqual(migrateCampaignClock(after),after);
});

test('master day translates anchored dates and publishes real timestamp history without inventing epochs',()=>{
 const gm={role:'gamemaster',username:'gm'} as const;
 const ws=createDefaultCampaignWorkspace(['alice']);
 const start=resolveCampaignClock(ws,'main',gm).clock;
 const anchored=setCalendarDate(start,'civil',{year:1537,month:1,day:1},false);
 const a=accordDate(anchored)!;
 assert.deepEqual(translateCalendarDate(anchored,'tormenta',a,'civil'),{year:1537,month:1,day:1});
 assert.deepEqual(translateCalendarDate(anchored,'tormenta',a,'luz'),LIGHT_REFERENCE);assert.equal(translateCalendarDate(anchored,'tormenta',a,'universal'),null);
 const first=prepareClockSave(ws,'main',gm, true,anchored,0,'2026-12-23T15:00:00.000Z');
 const second=prepareClockSave(first.workspace,'main',gm,true,advanceClock(first.clock,6*1440),1,'2026-12-23T15:30:00.000Z');
 assert.equal(second.clock.history?.length,2);
 assert.equal(second.clock.history![1].elapsedDay-second.clock.history![1].previousElapsedDay,6);
 assert.equal(second.clock.history?.[1].recordedAt,'2026-12-23T15:30:00.000Z');
 assert.deepEqual(second.clock.history?.[1].dates.tormenta,accordDate(second.clock));
 assert.ok(validateCampaignClock(second.clock));
 assert.deepEqual(parseCampaignNotesEnvelope(serializeCampaignNotesEnvelope('',second.workspace)).workspace.clocks,second.workspace.clocks);
});

test('Corpus is Gregorian with an astronomical year zero, dual month names and Monday-first week',()=>{
 assert.equal(calendarSystem('civil'),'corpus');
 assert.equal(daysInMonth(1540,2,'corpus'),29);
 assert.equal(daysInMonth(1500,2,'corpus'),28);
 assert.equal(daysInMonth(1600,2,'corpus'),29);
 assert.equal(daysInMonth(0,2,'corpus'),29);
 assert.equal(weekdayIndex({year:0,month:1,day:1},'corpus'),5);
 assert.equal(weekdayIndex(CORPUS_REFERENCE,'corpus'),2);
 assert.equal(CORPUS_ORIGINAL_MONTHS[6],'Iular');
 assert.equal(formatGameDate(CORPUS_REFERENCE,'corpus'),'17 de Julho de 1540 E.A.');
 assert.equal(formatGameDate(CORPUS_REFERENCE,'gregorian'),'17 de Julho de 1540');
});
test('all four main calendars convert one continuous axis across days, leap years, intercalation and date jumps',()=>{
 const c=createCampaignClock('main');
 const anchored=c.calendars.filter(cal=>cal.anchor);
 for(const offset of [-10000,-365,-1,0,1,30,365,10000]){
  const advanced=advanceCalendarDays(c,offset);
  assert.equal(advanced.minute,c.minute);
  for(const from of anchored){
   const sd=calendarDate(advanced,from)!;
   for(const to of anchored){
    const td=calendarDate(advanced,to)!;
    assert.deepEqual(translateCalendarDate(c,from.id,sd,to.id),td);
    assert.deepEqual(translateCalendarDate(c,to.id,td,from.id),sd);
   }
   assert.deepEqual(goToCalendarDate(c,from.id,sd),advanced);
  }
 }
 const before=JSON.stringify(c);
 assert.equal(translateCalendarDate(c,'civil',{year:0,month:1,day:1},'tormenta'),null);
 assert.equal(translateCalendarDate(c,'civil',CORPUS_REFERENCE,'universal'),null);
 assert.equal(JSON.stringify(c),before);
});
test('Doram annual phase follows canonical Corpus conjunction, not the solar epoch',()=>{
 assert.deepEqual(doramCorpusCycle(1540),{position:30,start:1511,conjunctionYear:1543});
 assert.deepEqual(doramCorpusCycle(1543),{position:1,start:1543,conjunctionYear:1543});
 assert.deepEqual(doramCorpusCycle(1544),{position:2,start:1543,conjunctionYear:1575});
 assert.equal(doramCorpusCycle(1575).position,1);
 const c=createCampaignClock('main');
 const lunar=renderToStaticMarkup(createElement(CalendarAppView,{entry:'luz',calendar:c.calendars[3],date:calendarDate(c,c.calendars[3]),clock:c}));
 assert.match(lunar,/1543 E.A./);assert.match(lunar,/Ano 30 de 32/);assert.match(lunar,/Correspondências/);
});


test('celestial displays follow calendar phases and independent orbital scales without changing the shared clock',()=>{
 const c=createCampaignClock('main'),before=JSON.stringify(c);
 const d=calendarDate(c,c.calendars[3])!;
 const a=solarDialAngles(d.month,d.day,daysInMonth(d.year,d.month,'light'),30,.5);
 const next=solarDialAngles(d.month,d.day+1,daysInMonth(d.year,d.month,'light'),30,.5+1/366);
 const year=solarDialAngles(d.month,d.day,daysInMonth(d.year,d.month,'light'),31,.5);
 assert.ok(next.babsin>a.babsin);
 assert.ok(next.second>a.second&&next.second-a.second<.04);
 assert.equal(year.babsin,a.babsin);
 assert.equal(year.second-a.second,360/32);
 assert.ok(solarDialAngles(1,1,46,1,0).babsin>-22.5);
 assert.ok(solarDialAngles(8,46,46,32,.999).babsin<337.5);
 assert.equal(solarDialAngles(1,1,46,1,0).second,0);
 assert.equal(shortestOrbitDelta(359,1),2);
 assert.equal(shortestOrbitDelta(1,359),-2);
 assert.deepEqual(dialOrbitPoint(0,34,27),{left:50,top:23});
 assert.ok(Math.abs(dialOrbitPoint(90,34,27).left-84)<1e-8);
 const m=calendarDate(c,c.calendars[4])!;
 const ordinal=dayNumber(m,'tears'),p=simulatedCrystalAngles(ordinal,.5),q=simulatedCrystalAngles(ordinal+1,.5);
 assert.ok(shortestOrbitDelta(p.yacy,q.yacy)>0);
 assert.ok(shortestOrbitDelta(p.uyara,q.uyara)<0);
 for(const w of phaseWindows(m.year,m.month,'tears')){
  assert.equal(moonDialPhase(m.year,m.month,w.first),w.index);
  assert.ok(moonDialPhase(m.year,m.month,w.last)<w.index+1);
 }
 const solar=renderToStaticMarkup(createElement(CalendarAppView,{entry:'luz',calendar:c.calendars[3],date:d,clock:c}));
 const lunar=renderToStaticMarkup(createElement(CalendarAppView,{entry:'lagrima',calendar:c.calendars[4],date:m,clock:c}));
 assert.match(solar,/data-orbit="babsin"/);assert.match(solar,/data-orbit="second-sun"/);
 assert.match(solar,/Ciclo anual/);assert.match(solar,/Doram · 30\/32/);
 assert.match(lunar,/data-orbit="yacy"/);assert.match(lunar,/data-orbit="uyara"/);
 assert.match(lunar,/Lúnasa/);assert.match(lunar,/29,53 dias/);
 assert.equal(JSON.stringify(c),before);
});

test('lunar plane inclination precesses every 32 solar years and aligns twice without changing lunations',()=>{
 const at=(years:number)=>lunarPrecession(years*MEAN_SOLAR_YEAR);
 assert.ok(at(0).aligned);
 assert.equal(at(0).position,1);
 assert.ok(at(16).aligned);
 assert.equal(at(16).position,17);
 assert.ok(at(32).aligned);
 assert.equal(at(32).position,1);
 assert.ok(at(-16).aligned);
 assert.equal(at(8).separation,28);
 assert.ok(Math.abs(at(24).separation-28)<1e-9);
 assert.ok(at(8).yacy<at(8).uyara);
 assert.ok(at(24).yacy>at(24).uyara);
 assert.ok(Math.abs(at(16).yacy-at(0).yacy)>1);
 assert.ok(Math.abs(at(4).separation-at(36).separation)<1e-9);
 const clock=createCampaignClock('main');
 const snapshot=JSON.stringify(clock);
 const elapsed=dayNumber(LIGHT_REFERENCE,'light')-dayNumber({year:LUNAR_PRECESSION_REFERENCE_LIGHT_YEAR,month:1,day:1},'light');
 const initial=lunarPrecession(elapsed);
 assert.ok(initial.yacy<0&&initial.uyara>0);
 assert.ok(initial.yearsUntilAlignment>12&&initial.yearsUntilAlignment<13);
 const view=renderToStaticMarkup(createElement(CalendarAppView,{entry:'lagrima',calendar:clock.calendars[4],date:calendarDate(clock,clock.calendars[4]),clock}));
 assert.match(view,/data-lunar-plane="yacy"/);
 assert.match(view,/data-lunar-plane="uyara"/);
 assert.match(view,/Inclinação relativa/);
 assert.match(view,/Alinhamento em ~/);
 assert.equal(JSON.stringify(clock),snapshot);
});

test('date stepping and calendar reminders validate, persist and map across synchronized calendars',()=>{
 assert.deepEqual(shiftGameDate({year:537,month:1,day:1},1,'accord'),{year:537,month:1,day:2});
 assert.deepEqual(shiftGameDate({year:537,month:1,day:1},-1,'accord'),{year:536,month:0,day:6});
 assert.equal(shiftGameDate({year:0,month:1,day:1},-1,'accord'),null);
 const ws=createDefaultCampaignWorkspace(['alice']);
 const gm={role:'gamemaster',username:'gm'} as const;
 const c=resolveCampaignClock(ws,'main',gm).clock;
 const accordToday=accordDate(c)!;
 const corpusToday=calendarDate(c,c.calendars.find(x=>x.id==='civil')!)!;
 const withReminder={...c,reminders:[{id:'rem-1',calendarId:'tormenta',date:accordToday,title:'Equinócio do Tear',note:'Ritual no pátio',color:'amber' as const,createdBy:'gm'}]};
 assert.equal(validateCampaignClock(withReminder),true);
 assert.equal(validateCampaignClock({...c,reminders:[{id:'bad',calendarId:'inexistente',date:accordToday,title:'X',createdBy:'gm'}]}),false);
 assert.equal(validateCampaignClock({...c,reminders:[{id:'bad',calendarId:'tormenta',date:{year:537,month:11,day:1},title:'X',createdBy:'gm'}]}),false);
 assert.equal(validateCampaignClock({...c,reminders:[{id:'bad',calendarId:'tormenta',date:accordToday,title:'   ',createdBy:'gm'}]}),false);
 const saved=prepareClockSave(ws,'main',gm,true,withReminder,0,'2026-12-23T15:00:00.000Z');
 assert.equal(saved.clock.reminders?.length,1);
 assert.equal(remindersForDate(saved.clock,'tormenta',accordToday).length,1);
 const cross=remindersForDate(saved.clock,'civil',corpusToday);
 assert.equal(cross.length,1);
 assert.equal(cross[0].originName,'Calendário do Acordo');
 assert.equal(remindersInPeriod(saved.clock,'civil',corpusToday.year,corpusToday.month).get(corpusToday.day)?.length,1);
 const html=renderToStaticMarkup(createElement(CalendarAppView,{entry:'tormenta',calendar:saved.clock.calendars[0],date:accordToday,minute:saved.clock.minute,clock:saved.clock}));
 assert.match(html,/Equinócio do Tear/);
 assert.match(html,/Ir para data/);
});

test('multi-scale stepping respects day, period and lunar/solar cycle scales across calendars',()=>{
 assert.deepEqual(stepCalendarScale({year:537,month:1,day:36},'day',1,'accord'),{year:537,month:2,day:1});
 assert.deepEqual(stepCalendarScale({year:537,month:10,day:20},'period',1,'accord'),{year:537,month:0,day:5});
 assert.deepEqual(stepCalendarScale({year:537,month:1,day:10},'cycle',1,'accord'),{year:538,month:1,day:10});
 assert.deepEqual(stepCalendarScale({year:1540,month:12,day:31},'period',1,'corpus'),{year:1541,month:1,day:31});
 assert.deepEqual(stepCalendarScale({year:1540,month:2,day:29},'cycle',1,'corpus'),{year:1541,month:2,day:28});
 const tearStart=referenceTearDate();
 assert.deepEqual(stepCalendarScale(tearStart,'cycle',1,'tears')?.year,tearStart.year+19);
 assert.deepEqual(stepCalendarScale(LIGHT_REFERENCE,'cycle',1,'light')?.year,LIGHT_REFERENCE.year+32);
 assert.equal(stepCalendarScale({year:0,month:1,day:1},'cycle',-1,'accord'),null);
});

test('personal sheet reminders merge with campaign reminders and allow player/GM actions without duplicating date selectors',()=>{
 const clock=createCampaignClock('main');
 const accordToday=accordDate(clock)!;
 const corpusToday=calendarDate(clock,clock.calendars[1])!;
 const campaignWithRem={...clock,reminders:[{id:'camp-1',calendarId:'tormenta',date:accordToday,title:'Sessão na Taverna',color:'amber' as const,createdBy:'gm'}]};
 const personal=[{id:'pers-1',calendarId:'civil',date:corpusToday,title:'Pagar dívida da guilda',color:'cyan' as const,createdBy:'alice'}];
 const merged=remindersForDate(campaignWithRem,'tormenta',accordToday,personal);
 assert.equal(merged.length,2);
 assert.equal(merged.find(r=>r.id==='camp-1')?.scope,'campaign');
 assert.equal(merged.find(r=>r.id==='pers-1')?.scope,'personal');
 const periodMap=remindersInPeriod(campaignWithRem,'tormenta',accordToday.year,accordToday.month,personal);
 assert.equal(periodMap.get(accordToday.day)?.length,2);
 const playerHtml=renderToStaticMarkup(createElement(CalendarRemindersPanel,{
  clock:campaignWithRem,
  calendarId:'tormenta',
  date:accordToday,
  accent:'#22d3ee',
  gm:false,
  personalReminders:personal,
  onAddPersonalReminder:()=>{},
  onRemovePersonalReminder:()=>{},
 }));
 assert.match(playerHtml,/Marcar data/);
 assert.match(playerHtml,/Pagar dívida da guilda/);
 assert.match(playerHtml,/Sessão na Taverna/);
 assert.match(playerHtml,/Ficha/);
 const accordView=renderToStaticMarkup(createElement(CalendarAppView,{
  entry:'tormenta',
  calendar:campaignWithRem.calendars[0],
  date:accordToday,
  clock:campaignWithRem,
  personalReminders:personal,
  onAddPersonalReminder:()=>{},
 }));
 assert.equal((accordView.match(/aria-label="Navegação de data"/g)??[]).length,1);
});
