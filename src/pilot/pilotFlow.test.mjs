import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { STEPS, OPTIONAL, DAYS, CITIES, TRADES, SERVICES, visibleSteps, ownerActions, toggleList, validateStep, validateAll, laterItems, applyDefaults, prefill, progress } from './pilotFlow.ts';
let n=0; const t=(name,fn)=>{fn();n++;console.log('ok -',name);};
const minimal={ownerName:'A',businessName:'Shop',phone:'5125550100',email:'a@e.com',servicesDo:'HVAC',
 days:'Mon-Fri',openTime:'08:00',closeTime:'17:00',area:'Austin',customerNumber:'5125550100',
 isOwner:'yes',agreePilot:true,agreeRecording:true,checkCalendarDaily:true,deliverWork:true,deliverWork:true,typedName:'A Owner'};
t('minimum only valid',()=>assert.deepEqual(validateAll(minimal),[]));
t('required before optional',()=>assert.ok(STEPS.findIndex(s=>s.phase==='optional')>9));
t('optional skippable',()=>assert.deepEqual(validateStep(STEPS.find(s=>s.key==='logo'),{}),[]));
t('optional covers logo/prices/emergency/voice',()=>['logo','prices','emergency','voiceStyle','assistantName','calendarWhere','website'].forEach(k=>assert.ok(OPTIONAL.includes(k))));
t('later items recorded',()=>assert.ok(laterItems(minimal).includes('logo')));
t('defaults friendly, forwarding not assumed',()=>{const d=applyDefaults(minimal,'en');assert.equal(d.assistantName,'your assistant');assert.equal(d.forwardOk,'talk-first');});
t('prefill FB/calc',()=>assert.equal(prefill({company:'S',name:'D'}).businessName,'S'));
t('progress',()=>assert.equal(progress(STEPS.length-1).pct,100));
t('ssn rejected',()=>assert.ok(validateAll({...minimal,ssn:'1'}).includes('ssn')));
t('days tap multi-select Mon-Sun',()=>{assert.equal(STEPS.find(s=>s.key==='days').type,'days');assert.equal(DAYS.length,7);assert.equal(toggleList(toggleList('','Mon'),'Sat'),'Mon, Sat');});
t('city chips + other/ZIP satisfies area',()=>{assert.ok(CITIES.includes('San Antonio'));assert.deepEqual(validateStep(STEPS.find(s=>s.key==='area'),{areaOther:'78701'}),[]);});
t('trades multi-select, Other needs text',()=>{assert.equal(STEPS.find(s=>s.key==='trade').type,'trades');assert.ok(TRADES.includes('Other'));
 assert.deepEqual(validateAll({...minimal,trade:'HVAC, Plumbing, Roofing'}),[]);
 assert.ok(validateStep(STEPS.find(s=>s.key==='trade'),{trade:'HVAC, Other'}).includes('tradeOther'));
 assert.deepEqual(validateAll({...minimal,trade:'HVAC, Other',tradeOther:'Golf cart detailing'}),[]);});
t('calendar tap options, Other needs text, no password',()=>{const st=STEPS.find(s=>s.key==='calendarWhere');assert.equal(st.type,'calendar');
 assert.deepEqual(st.options,['setup-for-me','google','housecall','jobber','other']);
 assert.ok(validateStep(st,{calendarWhere:'other'}).includes('calendarOther'));
 assert.deepEqual(validateAll({...minimal,calendarWhere:'other',calendarOther:'Square Appointments',calendarUseSignupEmail:true,calendarPermission:true}),[]);});

t('external calendar conditional details+permission, default GoHighLevel',()=>{
 const ext={...minimal,calendarWhere:'housecall',ringWhere:'housecall',forwardOk:'yes',ringSeconds:'20'};
 assert.ok(visibleSteps(ext).some(s=>s.key==='calendarDetails'));
 assert.ok(!visibleSteps(minimal).some(s=>s.key==='calendarDetails'));
 assert.ok(validateAll(ext).includes('bookingLink'));
 assert.deepEqual(validateAll({...ext,calendarUseSignupEmail:true,calendarPermission:true}),[]);
 assert.ok(applyDefaults(minimal,'en').calendarProvider.includes('GoHighLevel'));
 assert.equal(applyDefaults(ext,'en').phoneSystemNumber,ext.customerNumber);});
t('services multi-select + reviews conditional GBP/permission',()=>{
 assert.ok(SERVICES.includes('database-reactivation')&&SERVICES.includes('speed-to-lead'));
 const rev={...minimal,servicesInterested:'missed-calls, reviews'};
 assert.ok(visibleSteps(rev).some(s=>s.key==='reviewsDetails'));
 assert.ok(validateAll(rev).includes('reviewsAccessPermission'));
 assert.deepEqual(validateAll({...rev,gbpStatus:'have',googleProfile:'Test Shop',reviewsAccessPermission:true}),[]);
 assert.deepEqual(validateAll({...rev,gbpStatus:'not-sure',reviewsAccessPermission:true}),[]);});
t('owner actions reminders until done',()=>{
 const a=ownerActions({servicesInterested:'reviews, website',gbpStatus:'have',calendarWhere:'google',ringWhere:'jobber'});
 assert.ok(a.some(x=>x.key==='google-reviews-access')&&a.some(x=>x.key==='website-access')&&a.some(x=>x.key==='calendar-connect'));
 assert.ok(a.every(x=>x.reminders.includes('weekly until done')&&x.stopWhen==='marked done'));});
t('language both label separate from alerts both',()=>{const q=JSON.parse(readFileSync(new URL('./questions.json',import.meta.url),'utf8'));assert.equal(q.en.ui.choices['both-lang'],'English and Spanish');assert.equal(q.en.ui.choices.both,'Text and email');assert.equal(q.es.ui.choices['both-lang'],'Inglés y español');});
console.log(n+' pass');
