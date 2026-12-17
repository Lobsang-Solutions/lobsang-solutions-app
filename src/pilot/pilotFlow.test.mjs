import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { STEPS, OPTIONAL, DAYS, CITIES, TRADES, SERVICES, visibleSteps, ownerActions, toggleList, hasItem, normalizePhone, validateStep, validateAll, laterItems, applyDefaults, prefill, progress } from './pilotFlow.ts';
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
 assert.equal(applyDefaults(ext,'en').phoneSystemNumber,'+1 (512) 555-0100');});
t('services multi-select + reviews conditional GBP/permission',()=>{
 assert.ok(SERVICES.includes('database-reactivation')&&SERVICES.includes('speed-to-lead'));
 const rev={...minimal,servicesInterested:'missed-calls, reviews'};
 assert.deepEqual(visibleSteps(rev).filter(s=>['gbpStatus','googleProfile','reviewsAccessPermission'].includes(s.key)).map(s=>s.key),['gbpStatus','reviewsAccessPermission']); assert.ok(visibleSteps({...rev,gbpStatus:'have'}).some(s=>s.key==='googleProfile'));
 assert.ok(validateAll(rev).includes('reviewsAccessPermission'));
 assert.deepEqual(validateAll({...rev,gbpStatus:'have',googleProfile:'Test Shop',reviewsAccessPermission:true}),[]);
 assert.deepEqual(validateAll({...rev,gbpStatus:'not-sure',reviewsAccessPermission:true}),[]);});
t('owner actions reminders until done',()=>{
 const a=ownerActions({servicesInterested:'reviews, website',gbpStatus:'have',calendarWhere:'google',ringWhere:'jobber'});
 assert.ok(a.some(x=>x.key==='google-reviews-access')&&a.some(x=>x.key==='website-access')&&a.some(x=>x.key==='calendar-connect'));
 assert.ok(a.every(x=>x.reminders.includes('weekly until done')&&x.stopWhen==='marked done'));});
t('language both label separate from alerts both',()=>{const q=JSON.parse(readFileSync(new URL('./questions.json',import.meta.url),'utf8'));assert.equal(q.en.ui.choices['both-lang'],'English and Spanish');assert.equal(q.en.ui.choices.both,'Text and email');assert.equal(q.es.ui.choices['both-lang'],'Inglés y español');});
t('nav rule: choice=single auto-advance, multi/text/hours/permission/agree keep Continue',()=>{
 const byType={}; for(const st of STEPS)(byType[st.type]??=[]).push(st.key);
 // Every single-select screen is type choice (or calendar, auto except Other text).
 assert.deepEqual(byType.choice,['isOwner','gbpStatus','websiteStatus','customerListSource','quotesWhere','quoteRule','freeEstimates','emergencyTransfer','ringWhere','forwardOk','ringSeconds','afterHours','jobLength','sameDay','alertBy','language','voiceStyle']);
 for(const st of STEPS.filter(x=>x.type==='choice')) assert.ok(st.options?.length>1,st.key);
 assert.deepEqual(byType.calendar,['calendarWhere']);
 // Multi-select screens keep Continue.
 assert.deepEqual([...byType.days,...byType.area,...byType.trades,...byType.services,...byType.leadSources],['days','area','trade','servicesInterested','leadSources']);
 assert.deepEqual(byType.permission,['reviewsAccessPermission','websiteAccessPermission','databasePermission','quotePermission','speedLeadPermission']);
 assert.deepEqual(byType.hours,['hours']); assert.deepEqual(byType.agree,['agree']);
 const page=readFileSync(new URL('../pages/PilotSignupPage.tsx',import.meta.url),'utf8');
 assert.match(page,/step\.type !== 'choice' && \(step\.type !== 'calendar' \|\| data\.calendarWhere === 'other'\)/);
 assert.match(page,/\[step\.key\]: o \}; setData\(d\); advance\(d\);/);
});
t('split conditional follow-ups validate same fields, EN/ES headings for every step',()=>{
 const all={...minimal,servicesInterested:'reviews, website, database-reactivation, quote-follow-up, speed-to-lead'};
 const keys=visibleSteps(all).map(s=>s.key);
 for(const k of ['gbpStatus','websiteStatus','customerListSource','quotesWhere','leadSources']) assert.ok(keys.includes(k),k);
 for(const k of ['googleProfile','website','quotesOther']) assert.ok(!keys.includes(k),k+' hidden until trigger');
 const errs=validateAll(all);
 for(const k of ['gbpStatus','reviewsAccessPermission','websiteStatus','websiteAccessPermission','customerListSource','databasePermission','quotesWhere','quotePermission','leadSources','speedLeadPermission']) assert.ok(errs.includes(k),k);
 const done={...all,gbpStatus:'have',googleProfile:'Shop',reviewsAccessPermission:true,websiteStatus:'redesign',website:'shop.example',websiteAccessPermission:true,customerListSource:'crm',databasePermission:true,quotesWhere:'other',quotesOther:'Square',quotePermission:true,leadSources:'website, google',speedLeadPermission:true};
 assert.deepEqual(validateAll(done),[]);
 const q=JSON.parse(readFileSync(new URL('./questions.json',import.meta.url),'utf8'));
 for(const lang of ['en','es']) for(const st of STEPS) assert.ok(q[lang][st.key]?.[0],lang+' '+st.key);
});

t('Q6 services pills toggle select/deselect by exact token',()=>{
 // Question 6 (servicesDo): tap selects, tap again deselects, visual
 // state is exact-token hasItem + selected class, never substring.
 assert.equal(STEPS[5].key,'servicesDo');
 let v=toggleList('','Repairs'); assert.equal(v,'Repairs'); assert.ok(hasItem(v,'Repairs'));
 v=toggleList(v,'Installs'); assert.equal(v,'Repairs, Installs');
 v=toggleList(v,'Repairs'); assert.equal(v,'Installs'); assert.ok(!hasItem(v,'Repairs'));
 v=toggleList(v,'Installs'); assert.equal(v,''); assert.ok(!hasItem(v,'Installs'));
 // Typed free text containing a pill word does not fake-select it and
 // cannot trap it selected: add then remove returns to the typed text.
 const typed='Repairs and installs for HVAC';
 assert.ok(!hasItem(typed,'Repairs'));
 assert.equal(toggleList(toggleList(typed,'Repairs'),'Repairs'),typed);
 const page=readFileSync(new URL('../pages/PilotSignupPage.tsx',import.meta.url),'utf8');
 assert.match(page,/hasItem\(data\.servicesDo, c\) \? ' selected'/);
 assert.match(page,/aria-pressed=\{hasItem\(data\.servicesDo, c\)\}/);
 assert.doesNotMatch(page,/servicesDo \|\| ''\)\.includes\(c\)/);
 const css=readFileSync(new URL('./pilot.css',import.meta.url),'utf8');
 assert.match(css,/\.chip\.selected/);
});
t('phone prefill/defaults formatted, international validates',()=>{
 assert.equal(prefill({phone:'5125550100'}).phone,'+1 (512) 555-0100');
 assert.equal(prefill({phone:'+44 20 7946 0958'}).phone,'+44 20 7946 0958');
 assert.equal(prefill({jobValue:'$1,234.50'}).prices,'Average job: $1,234.50');
 assert.equal(normalizePhone('+52 55 1234 5678'),'+525512345678');
 assert.deepEqual(validateStep(STEPS.find(s=>s.key==='phone'),{phone:'+44 20 7946 0958'}),[]);
 assert.equal(applyDefaults({...minimal,phone:'5125550100'},'en').phone,'+1 (512) 555-0100');
});
console.log(n+' pass');
