import test from 'node:test';
import assert from 'node:assert/strict';
import {advanceClock,calendarDate,createCampaignClock,dateFromDay,dayNumber,setCalendarDate,validateCampaignClock,resolveCampaignClock,prepareClockSave,formatGameTime} from '../src/utils/campaignClock';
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
