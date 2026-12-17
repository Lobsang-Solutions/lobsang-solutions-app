import { useEffect, useRef, useState } from 'react';
import '../pilot/pilot.css';
import { applyDefaults, hasItem, laterItems, listOf, ownerActions, prefill, progress, toggleList, validateAll, validateStep, visibleSteps } from '../pilot/pilotFlow';
import type { Data } from '../pilot/pilotFlow';
import Q from '../pilot/questions.json';

/**
 * Self-serve free pilot signup, one simple question at a time.
 * LIVE: submits to calc-verify Worker /pilot-signup (HighLevel contact
 * + opportunity + pilot-lead tag + notification + confirmation email).
 * Sub-account creation stays manual behind the scenes.
 * Tap first, type only when needed: days/cities/trades are multi-select
 * chips (an owner may do several trades), hours are time pickers.
 * Required minimum first; optional steps have ONE clear primary action
 * (Continue) plus Skip; finishing early is a small separated link.
 * Mirror: leads/self-serve-pilot-dec16/pilot-signup-draft.html
 */
const KEY = 'lobsang-pilot-draft-v3';
type Lang = 'en' | 'es';
const TIMES = Array.from({ length: 48 }, (_, i) => {
  const h = Math.floor(i / 2), m = i % 2 ? '30' : '00';
  const label = `${h % 12 || 12}:${m} ${h < 12 ? 'AM' : 'PM'}`;
  return { value: `${String(h).padStart(2, '0')}:${m}`, label };
});

export default function PilotSignupPage({ lang = 'en' as Lang }) {
  const [idx, setIdx] = useState(0);
  const [started, setStarted] = useState(false);
  const [done, setDone] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const padRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [data, setData] = useState<Data>(() => {
    if (typeof window === 'undefined') return {};
    const params: Record<string, string> = {};
    new URLSearchParams(window.location.search).forEach((v, k) => { params[k] = v; });
    let saved: Data = {};
    try { saved = JSON.parse(window.localStorage.getItem(KEY) || '{}').data || {}; } catch { /* ignore */ }
    const leak = params.monthlyLeak ? { monthlyLeak: params.monthlyLeak } : {};
    const svc = params.biggestLeak ? { servicesInterested: params.biggestLeak } : {};
    return { openTime: '08:00', closeTime: '17:00', ...prefill(params), ...svc, ...leak, ...saved };
  });
  useEffect(() => {
    try { window.localStorage.setItem(KEY, JSON.stringify({ data, idx, lang })); } catch { /* ignore */ }
  }, [data, idx, lang]);

  const dict = (Q as Record<Lang, Record<string, unknown>>)[lang];
  const ui = dict.ui as Record<string, unknown>;
  const choices = ui.choices as Record<string, string>;
  const dayLabels = ui.days as Record<string, string>;
  const tradeLabels = ui.trades as Record<string, string>;
  const steps = visibleSteps(data);
  const step = steps[Math.min(idx, steps.length - 1)];
  const [question, help] = (dict[step.key] as [string, string]) || [step.key, ''];
  const pr = progress(idx, steps.length);
  const set = (k: string, v: string | boolean) => setData((d) => ({ ...d, [k]: v }));
  const toggle = (k: string, item: string) => setData((d) => ({ ...d, [k]: toggleList(d[k], item) }));

  function advance(nextData: Data = data) {
    const errs = validateStep(step, nextData);
    if (errs.length) {
      setError(errs.includes('tradeOther')
        ? (lang === 'es' ? 'Escriba el otro oficio, o quite Otro.' : 'Please type the other trade, or untap Other.')
        : errs.includes('calendarOther')
          ? (lang === 'es' ? 'Escriba qué calendario usa, o elija otra opción.' : 'Please type which calendar you use, or pick another option.')
          : (lang === 'es' ? 'Por favor complete esto para seguir.' : 'Please fill this in to continue.'));
      return;
    }
    if (step.key === 'isOwner' && nextData.isOwner !== 'yes') {
      setError(lang === 'es' ? 'Hablemos primero: reserve una llamada corta.' : 'Let us talk first: book a short call.'); return;
    }
    setError('');
    if (step.phase === 'agree') {
      const all = validateAll(nextData);
      if (all.length) { setError(all.join(', ')); return; }
      void submit(nextData);
      return;
    }
    setIdx(Math.min(idx + 1, visibleSteps(nextData).length - 1));
  }
  async function submit(finalData: Data) {
    if (sending) return;
    setSending(true); setError('');
    try {
      const r = await fetch('https://calc-verify.long-snow-aaab.workers.dev/pilot-signup', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: finalData.email, lang,
          monthlyLeak: Number(finalData.monthlyLeak) || 0,
          data: applyDefaults(finalData, lang) }),
      });
      const out = await r.json().catch(() => ({}));
      if (!r.ok || !out.ok) throw new Error(out.error || 'submit failed');
      setDone(true);
      try { window.localStorage.removeItem(KEY); } catch { /* ignore */ }
    } catch {
      setError(lang === 'es'
        ? 'No se pudo enviar. Inténtelo de nuevo, o llame al (737) 271-0776. Sus respuestas quedan guardadas.'
        : 'Could not send. Please try again, or call (737) 271-0776. Your answers are saved.');
    } finally { setSending(false); }
  }
  const skip = () => {
    // Skipping trade clears a half-typed Other so it never blocks later.
    if (step.key === 'trade') setData((d) => ({ ...d, trade: listOf(d.trade).filter((x) => x !== 'Other').join(', '), tradeOther: '' }));
    if (step.key === 'calendarWhere') setData((d) => ({ ...d, calendarWhere: d.calendarWhere === 'other' ? '' : d.calendarWhere, calendarOther: '' }));
    setError(''); setIdx(Math.min(idx + 1, steps.length - 1));
  };

  if (!started) return (
    <main className="pilot">
      <h1>{lang === 'es' ? 'Empiece su piloto gratis de 30 días' : 'Start your free 30-day pilot'}</h1>
      <p className="help">{lang === 'es'
        ? 'Unas preguntas simples, una a la vez. Sin tarjeta. Lo opcional se puede omitir.'
        : 'A few simple questions, one at a time. No card. Anything optional can be skipped.'}</p>
      <p className="offer">{lang === 'es'
        ? '30 días gratis desde la activación, $0 de instalación, sin tarjeta. Después $495/mes solo si continúa.'
        : 'Free 30 days from go-live, $0 setup, no card. Then $495/month only if you continue.'}</p>
      <div className="nav"><button className="primary" onClick={() => setStarted(true)}>
        {lang === 'es' ? 'Empezar' : 'Start'}</button></div>
      <p className="small">{lang === 'es' ? 'Sin tarjeta. Nunca ingrese SSN, tarjeta ni contraseña aquí.' : 'No card. Never enter SSN, card, or password here.'}</p>
    </main>);

  if (done) {
    const final = applyDefaults(data, lang);
    return (
      <main className="pilot">
        <h1>{lang === 'es' ? 'Ya está registrado' : 'You are signed up'}</h1>
        <p className="help">{lang === 'es'
          ? `Su asistente ${final.assistantName} se está preparando para ${data.businessName}. Sigue una llamada corta de inicio. Preparamos todo y hacemos con usted la verificación segura de identidad para su nueva línea de mensajes. Mientras está pendiente creamos su asistente de voz, correo y calendario. Su cuenta normalmente queda activa unos 2 a 3 días después de la aprobación. Sus días gratis empiezan al activarse.`
          : `Your assistant ${final.assistantName} is being set up for ${data.businessName}. Next is a short onboarding call. We prepare everything and walk through the secure identity verification for your new texting phone line with you. While it is pending we build your voice assistant, email, and calendar. Your account is usually active about 2 to 3 days after approval. Your free days start at go-live.`}</p>
        <h2>{ui.ownerChecklist as string}</h2>
        <ul>{ownerActions(applyDefaults(data, lang)).map((a) => (
          <li key={a.key}>{(ui.ownerActions as Record<string,string>)[a.key] || a.key}</li>))}</ul>
        <p className="small">{ui.reminderNote as string}</p>
        <p className="small">{lang === 'es' ? 'Lo omitido lo terminamos juntos al inicio: ' : 'Anything skipped, we finish together on onboarding: '}
          {laterItems(data).length} {lang === 'es' ? 'temas opcionales.' : 'optional items.'}</p>
        <p className="small">{lang === 'es' ? 'Le enviamos la confirmación por correo.' : 'Confirmation sent to your email.'}</p>
      </main>);
  }

  const chips = (key: string, options: string[], labels: Record<string, string>) => (
    <div className="chips" role="group" aria-label={question}>
      {options.map((o) => (
        <button key={o} type="button" className="chip" aria-pressed={hasItem(data[key], o)}
          onClick={() => toggle(key, o)}>{labels[o] || o}</button>))}
    </div>);

  return (
    <main className="pilot">
      <div className="bar" role="progressbar" aria-valuenow={pr.pct} aria-valuemin={0} aria-valuemax={100}>
        <i style={{ width: pr.pct + '%' }} /></div>
      <p className="meta">{lang === 'es' ? `Pregunta ${pr.step} de ${pr.total}` : `Question ${pr.step} of ${pr.total}`}
        {' · '}{step.phase === 'required' ? ui.required as string : step.phase === 'optional' ? ui.optional as string : step.phase === 'conditional' ? ui.conditional as string : ui.agreePhase as string}</p>
      <h2>{question}</h2>
      {help && <p className="help">{help}</p>}
      {step.type === 'choice' && step.options?.map((o) => (
        <button key={o} className="choice" onClick={() => { const d = { ...data, [step.key]: o }; setData(d); advance(d); }}>
          {o === 'yes' ? ui.yes as string : o === 'no' ? ui.no as string : step.key === 'language' && o === 'both' ? choices['both-lang'] : choices[o] || o}</button>))}

      {step.type === 'services' && chips('servicesInterested', step.options || [], ui.services as Record<string,string>)}
      {step.type === 'reviewsDetails' && (<>
        {['have','none','not-sure'].map((o) => (
          <button key={o} className="choice" aria-pressed={data.gbpStatus === o} onClick={() => set('gbpStatus', o)}>{choices[o] || o}</button>))}
        {data.gbpStatus === 'have' && (
          <input aria-label={ui.gbpHave as string} placeholder={ui.gbpHave as string}
            value={String(data.googleProfile || '')} onChange={(e) => set('googleProfile', e.target.value)} />)}
        <label className="check"><input type="checkbox" checked={data.reviewsAccessPermission === true}
          onChange={(e) => set('reviewsAccessPermission', e.target.checked)} /> {ui.gbpPermission as string}</label></>)}
      {step.type === 'websiteDetails' && (<>
        {['have','none','redesign'].map((o) => (
          <button key={o} className="choice" aria-pressed={data.websiteStatus === o} onClick={() => set('websiteStatus', o)}>{choices[o] || o}</button>))}
        {(data.websiteStatus === 'have' || data.websiteStatus === 'redesign') && (
          <input aria-label={ui.websiteUrl as string} placeholder={ui.websiteUrl as string}
            value={String(data.website || '')} onChange={(e) => set('website', e.target.value)} />)}
        <label className="check"><input type="checkbox" checked={data.websiteAccessPermission === true}
          onChange={(e) => set('websiteAccessPermission', e.target.checked)} /> {ui.websitePermission as string}</label></>)}
      {step.type === 'databaseDetails' && (<>
        <p className="help">{ui.customerListWhere as string}</p>
        {['crm','spreadsheet','paper','none'].map((o) => (
          <button key={o} className="choice" aria-pressed={data.customerListSource === o} onClick={() => set('customerListSource', o)}>{choices[o] || o}</button>))}
        <label className="check"><input type="checkbox" checked={data.databasePermission === true}
          onChange={(e) => set('databasePermission', e.target.checked)} /> {ui.databasePermission as string}</label></>)}
      {step.type === 'quoteDetails' && (<>
        <p className="help">{ui.quotesWhereLabel as string}</p>
        {['housecall','jobber','email-quotes','paper-quotes','other'].map((o) => (
          <button key={o} className="choice" aria-pressed={data.quotesWhere === o} onClick={() => set('quotesWhere', o)}>{choices[o] || o}</button>))}
        {data.quotesWhere === 'other' && (
          <input aria-label={ui.quotesOther as string} placeholder={ui.quotesOther as string}
            value={String(data.quotesOther || '')} onChange={(e) => set('quotesOther', e.target.value)} />)}
        <label className="check"><input type="checkbox" checked={data.quotePermission === true}
          onChange={(e) => set('quotePermission', e.target.checked)} /> {ui.quotePermission as string}</label></>)}
      {step.type === 'speedLeadDetails' && (<>
        <p className="help">{ui.leadSourcesLabel as string}</p>
        {chips('leadSources', ['website','facebook','google','thumbtack','angi','other'], ui.leadSources as Record<string,string>)}
        <label className="check"><input type="checkbox" checked={data.speedLeadPermission === true}
          onChange={(e) => set('speedLeadPermission', e.target.checked)} /> {ui.speedLeadPermission as string}</label></>)}
      {step.type === 'phoneSystemDetails' && (<>
        {data.ringWhere === 'other' && (
          <input aria-label={ui.phoneSystemName as string} placeholder={ui.phoneSystemName as string}
            value={String(data.phoneSystemName || '')} onChange={(e) => set('phoneSystemName', e.target.value)} />)}
        <input type="tel" aria-label={ui.phoneSystemNumber as string} placeholder={ui.phoneSystemNumber as string}
          value={String(data.phoneSystemNumber || data.customerNumber || '')} onChange={(e) => set('phoneSystemNumber', e.target.value)} /></>)}
      {step.type === 'calendarDetails' && (<>
        <input aria-label={ui.bookingLink as string} placeholder={ui.bookingLink as string}
          value={String(data.bookingLink || '')} onChange={(e) => set('bookingLink', e.target.value)} />
        <input type="email" aria-label={ui.calendarAccountEmail as string} placeholder={ui.calendarAccountEmail as string}
          value={String(data.calendarAccountEmail || '')} onChange={(e) => set('calendarAccountEmail', e.target.value)} />
        <label className="check"><input type="checkbox" checked={data.calendarUseSignupEmail === true}
          onChange={(e) => set('calendarUseSignupEmail', e.target.checked)} /> {ui.calendarUseSignupEmail as string}</label></>)}
      {step.type === 'calendarPermission' && (<>
        <label className="check"><input type="checkbox" checked={data.calendarPermission === true}
          onChange={(e) => set('calendarPermission', e.target.checked)} /> {ui.calendarPermissionText as string}</label>
        <button className="choice" onClick={() => { const d = { ...data, calendarWhere: 'setup-for-me', calendarPermission: false }; setData(d); setError(''); setIdx(visibleSteps(d).findIndex((x) => x.key === 'jobLength')); }}>
          {ui.calendarFallback as string}</button></>)}
      {step.type === 'calendar' && (<>
        {step.options?.map((o) => (
          <button key={o} className="choice" aria-pressed={data.calendarWhere === o}
            onClick={() => { const d = { ...data, calendarWhere: o }; setData(d); if (o !== 'other') advance(d); }}>
            {choices[o] || o}</button>))}
        {data.calendarWhere === 'other' && (<>
          <p className="help">{ui.calendarOtherHelp as string}</p>
          <input aria-label={ui.calendarOther as string} placeholder={ui.calendarOther as string} autoFocus
            value={String(data.calendarOther || '')} onChange={(e) => set('calendarOther', e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') advance(); }} /></>)}</>)}
      {step.type === 'days' && chips('days', step.options || [], dayLabels)}
      {step.type === 'area' && (<>
        {chips('area', step.options || [], {})}
        <input aria-label={ui.otherCityZip as string} placeholder={ui.otherCityZip as string}
          value={String(data.areaOther || '')} onChange={(e) => set('areaOther', e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') advance(); }} /></>)}
      {step.type === 'trades' && (<>
        {chips('trade', step.options || [], tradeLabels)}
        {hasItem(data.trade, 'Other') && (<>
          <p className="help">{ui.tradeOtherHelp as string}</p>
          <input aria-label={ui.tradeOther as string} placeholder={ui.tradeOther as string} autoFocus
            value={String(data.tradeOther || '')} onChange={(e) => set('tradeOther', e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') advance(); }} /></>)}</>)}
      {step.type === 'hours' && (<>
        <label>{ui.open as string}
          <select value={String(data.openTime || '08:00')} onChange={(e) => set('openTime', e.target.value)}>
            {TIMES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}</select></label>
        <label>{ui.close as string}
          <select value={String(data.closeTime || '17:00')} onChange={(e) => set('closeTime', e.target.value)}>
            {TIMES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}</select></label></>)}
      {step.type === 'agree' && (<>
        <p className="offer">{ui.agreeSummary as string}</p>
        {(['agreePilot', 'agreeRecording', 'checkCalendarDaily', 'deliverWork'] as const).map((k) => (
          <label key={k} className="check"><input type="checkbox" checked={data[k] === true}
            onChange={(e) => set(k, e.target.checked)} /> {ui[k] as string}</label>))}
        <input placeholder={ui.typedName as string} value={String(data.typedName || data.ownerName || '')}
          onChange={(e) => set('typedName', e.target.value)} />
        <p className="small">{ui.signatureHelp as string} {new Date().toLocaleDateString(lang === 'es' ? 'es-US' : 'en-US')}</p>
        <p className="small">{ui.drawOptional as string}</p>
        <canvas ref={padRef} width={560} height={140} aria-label={ui.drawOptional as string}
          style={{ width: '100%', height: 140, border: '1.5px solid #c4d6e4', borderRadius: 12, touchAction: 'none', background: '#fff' }}
          onPointerDown={(e) => { const c = padRef.current; if (!c) return; drawing.current = true;
            const ctx = c.getContext('2d'); const rect = c.getBoundingClientRect();
            ctx?.beginPath(); ctx?.moveTo((e.clientX - rect.left) * c.width / rect.width, (e.clientY - rect.top) * c.height / rect.height);
            c.setPointerCapture(e.pointerId); }}
          onPointerMove={(e) => { const c = padRef.current; if (!c || !drawing.current) return;
            const ctx = c.getContext('2d'); if (!ctx) return; const rect = c.getBoundingClientRect();
            ctx.lineWidth = 2.5; ctx.lineCap = 'round';
            ctx.lineTo((e.clientX - rect.left) * c.width / rect.width, (e.clientY - rect.top) * c.height / rect.height); ctx.stroke();
            if (!data.signatureDrawn) set('signatureDrawn', true); }}
          onPointerUp={() => { drawing.current = false; }} />
        <p><button type="button" className="plain" onClick={() => { const c = padRef.current;
          c?.getContext('2d')?.clearRect(0, 0, c.width, c.height); set('signatureDrawn', false); }}>
          {ui.clearDraw as string}</button></p>
        <p className="small">{ui.agreeRequired as string}</p></>)}
      {step.type === 'file' && (
        <input type="file" accept="image/*" onChange={(e) => set('logo', e.target.files?.[0]?.name || '')} />)}
      {step.type === 'textarea' && (<>
        {step.key === 'servicesDo' && (
          <div className="chips" role="group" aria-label={question}>
            {(ui.serviceChips as string[]).map((c) => (
              <button key={c} type="button" className="chip" aria-pressed={String(data.servicesDo || '').includes(c)}
                onClick={() => toggle('servicesDo', c)}>{c}</button>))}
          </div>)}
        <textarea rows={3} value={String(data[step.key] || '')} onChange={(e) => set(step.key, e.target.value)} /></>)}
      {['text', 'tel', 'email'].includes(step.type) && (
        <input type={step.type} value={String(data[step.key] || (step.key === 'transferNumber' ? data.phone || '' : ''))} autoFocus
          onChange={(e) => set(step.key, e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') advance(); }} />)}
      {error && <p className="err" role="alert">{error}</p>}
      <div className="nav">
        <button className="plain" disabled={idx === 0} onClick={() => setIdx(Math.max(0, idx - 1))}>{ui.back as string}</button>
        <span className="spacer" />
        {step.phase === 'optional' && (
          <button className="plain" onClick={skip}>{ui.skip as string}</button>)}
        {(step.type !== 'choice' && (step.type !== 'calendar' || data.calendarWhere === 'other')) && (
          <button className="primary" disabled={sending || (step.phase === 'agree' && !(data.agreePilot && data.agreeRecording && data.checkCalendarDaily && data.deliverWork))} onClick={() => advance()}>
            {step.phase === 'agree' ? (sending ? (lang === 'es' ? 'Enviando…' : 'Sending…') : (lang === 'es' ? 'Registrarme en mi piloto gratis' : 'Sign up for my free pilot')) : ui.next as string}
          </button>)}
      </div>
      {step.phase === 'optional' && (
        <p className="finish-later">
          <button className="plain small-link" onClick={() => setIdx(steps.length - 1)}>
            {ui.finishLater as string}</button></p>)}
      <p className="small">{ui.saved as string}</p>
    </main>);
}
