import { useEffect, useMemo, useRef, useState } from 'react';
import Seo from '../components/Seo';
import { SEO } from '../site';
import {
  DEFAULT_FB_LEAD_CONFIG,
  customValuesChecklist,
  exportConfig,
  instantText,
  mediaFileList,
  money,
  parseImportedConfig,
  totalMaxSpend,
  validateConfig,
  type FbLeadConfig,
  type FbLanguage,
  type FbMediaType,
} from '../admin/fbLeadConfig';
import '../admin/fbLeadConfig.css';

/**
 * FB Lead Master client config form (prototype, Dec 15, 2026).
 *
 * Private-feeling admin route: noindex, not in public nav or sitemap.
 * This page makes NO API calls and holds NO secrets. It edits one config
 * object, previews the instant text EN/ES, exports/imports config JSON,
 * and produces the HighLevel custom-values checklist to paste. Draft
 * autosaves to this device only (localStorage). Publishing ads and
 * writing HighLevel values stay separate explicit steps.
 */

const STORAGE_KEY = 'fb-lead-config-draft';

function loadDraft(): FbLeadConfig {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) return parseImportedConfig(raw);
  } catch {
    /* fresh draft */
  }
  return DEFAULT_FB_LEAD_CONFIG;
}

export default function FbLeadConfigPage() {
  // Lazy init from the device draft. The app mounts with createRoot
  // (no hydration), and loadDraft falls back to defaults on the server.
  const [config, setConfig] = useState<FbLeadConfig>(() =>
    typeof window === 'undefined' ? DEFAULT_FB_LEAD_CONFIG : loadDraft(),
  );
  const [sampleName, setSampleName] = useState('Sam');
  const [sampleCompany, setSampleCompany] = useState("Sam's Plumbing");
  const [mediaPreview, setMediaPreview] = useState<string>('');
  const [mediaPreviewKind, setMediaPreviewKind] = useState<'image' | 'video' | ''>('');
  const [importText, setImportText] = useState('');
  const [status, setStatus] = useState('');
  const checklistRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(exportConfig(config)),
      );
    } catch {
      /* storage full or blocked: form still works */
    }
  }, [config]);

  useEffect(() => {
    return () => {
      if (mediaPreview.startsWith('blob:')) URL.revokeObjectURL(mediaPreview);
    };
  }, [mediaPreview]);

  const warnings = useMemo(() => validateConfig(config), [config]);
  const checklist = useMemo(() => customValuesChecklist(config), [config]);
  const sample = { firstName: sampleName || 'Sam', companyName: sampleCompany || "Sam's Plumbing" };
  const showEn = config.language !== 'es';
  const showEs = config.language !== 'en';

  function set<K extends keyof FbLeadConfig>(key: K, value: FbLeadConfig[K]) {
    setConfig((c) => ({ ...c, [key]: value }));
    setStatus('');
  }
  function setNum(key: 'ageMin' | 'ageMax' | 'dailyBudget' | 'days' | 'adSetCount' | 'minMissedCallsPerWeek' | 'minMonthlyRevenue', raw: string) {
    const n = Number(raw);
    set(key, Number.isFinite(n) ? n : 0);
  }
  function setTiming(index: number, raw: string) {
    const n = Number(raw);
    const next = [...config.timingDays] as FbLeadConfig['timingDays'];
    next[index] = Number.isFinite(n) ? n : 0;
    set('timingDays', next);
  }

  function onMediaFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    const list = Array.from(files);
    set('mediaFiles', list.map((f) => f.name).join('\n'));
    set('mediaType', list[0].type.startsWith('video') ? 'video' : 'image');
    if (mediaPreview.startsWith('blob:')) URL.revokeObjectURL(mediaPreview);
    setMediaPreview(URL.createObjectURL(list[0]));
    setMediaPreviewKind(list[0].type.startsWith('video') ? 'video' : 'image');
    setStatus(
      `${list.length} file name${list.length === 1 ? '' : 's'} added. Files stay on this device, only names go in the config.`,
    );
  }

  function downloadJson() {
    const blob = new Blob([JSON.stringify(exportConfig(config), null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const slug =
      config.businessName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') ||
      'client';
    a.href = url;
    a.download = `fb-lead-config-${slug}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatus('Config JSON downloaded.');
  }

  function applyImport(text: string) {
    try {
      setConfig(parseImportedConfig(text));
      setStatus('Config imported. Check the preview and total before using it.');
    } catch (e) {
      setStatus(e instanceof Error ? e.message : 'Import failed.');
    }
  }

  async function copyChecklist() {
    try {
      await navigator.clipboard.writeText(checklist);
      setStatus('HighLevel checklist copied.');
    } catch {
      checklistRef.current?.select();
      setStatus('Copy blocked by the browser. The checklist is selected, press copy.');
    }
  }

  function resetDraft() {
    setConfig(DEFAULT_FB_LEAD_CONFIG);
    setMediaPreview('');
    setMediaPreviewKind('');
    setStatus('Reset to current Lobsang defaults.');
  }

  const urlPreview =
    !mediaPreview && /\.(png|jpe?g|gif|webp|svg)(\?.*)?$/i.test(config.mediaUrl)
      ? config.mediaUrl
      : '';

  return (
    <div className="fbc-page">
      <Seo seo={SEO.fbLeadConfig} />
      <header className="fbc-header">
        <div className="fbc-wrap">
          <p className="fbc-eyebrow">Admin prototype, not public</p>
          <h1>Facebook Lead Master config</h1>
          <p className="fbc-lede">
            Fill one form per client. Every variable below plugs into the same
            master workflow. Nothing here sends, publishes, or calls an API.
            Draft saves on this device only.
          </p>
        </div>
      </header>

      <main className="fbc-wrap fbc-grid">
        <form className="fbc-form" onSubmit={(e) => e.preventDefault()}>
          <fieldset>
            <legend>Business</legend>
            <div className="fbc-fields">
              <label>Business name<input value={config.businessName} onChange={(e) => set('businessName', e.target.value)} required /></label>
              <label>Owner first name<input value={config.ownerFirstName} onChange={(e) => set('ownerFirstName', e.target.value)} required /></label>
              <label>Assistant name<input value={config.assistantName} onChange={(e) => set('assistantName', e.target.value)} placeholder="your assistant" /></label>
              <label>Business phone<input value={config.phone} onChange={(e) => set('phone', e.target.value)} inputMode="tel" required /></label>
              <label>Trade
                <select value={config.trade} onChange={(e) => set('trade', e.target.value)}>
                  <option value="home services">home services</option>
                  <option value="roofing">roofing</option>
                  <option value="hvac">hvac</option>
                  <option value="plumbing">plumbing</option>
                  <option value="electrical">electrical</option>
                  <option value="other">other</option>
                </select>
              </label>
              <label>City<input value={config.city} onChange={(e) => set('city', e.target.value)} /></label>
              <label className="fbc-wide">Service area<input value={config.serviceArea} onChange={(e) => set('serviceArea', e.target.value)} required /></label>
              <label>Language
                <select value={config.language} onChange={(e) => set('language', e.target.value as FbLanguage)}>
                  <option value="en">English</option>
                  <option value="es">Spanish</option>
                  <option value="both">English + Spanish</option>
                </select>
              </label>
            </div>
          </fieldset>

          <fieldset>
            <legend>Offer and links</legend>
            <div className="fbc-fields">
              <label className="fbc-wide">Offer headline<input value={config.offerHeadline} onChange={(e) => set('offerHeadline', e.target.value)} /></label>
              <label className="fbc-wide">Pilot terms, English<textarea rows={2} value={config.pilotTerms} onChange={(e) => set('pilotTerms', e.target.value)} /></label>
              <label className="fbc-wide">Pilot terms, Spanish<textarea rows={2} value={config.pilotTermsEs} onChange={(e) => set('pilotTermsEs', e.target.value)} /></label>
              <label>Spots left<input value={config.spotsLeft} onChange={(e) => set('spotsLeft', e.target.value)} placeholder="First 10 shops only" /></label>
              <label>Booking link<input value={config.bookingLink} onChange={(e) => set('bookingLink', e.target.value)} inputMode="url" required /></label>
              <label>Calculator link<input value={config.calculatorLink} onChange={(e) => set('calculatorLink', e.target.value)} inputMode="url" /></label>
              <label>Calculator link, Spanish<input value={config.calculatorLinkEs} onChange={(e) => set('calculatorLinkEs', e.target.value)} inputMode="url" /></label>
            </div>
          </fieldset>

          <fieldset>
            <legend>Creative</legend>
            <div className="fbc-fields">
              <label>Media type
                <select value={config.mediaType} onChange={(e) => set('mediaType', e.target.value as FbMediaType)}>
                  <option value="image">Image</option>
                  <option value="video">Video</option>
                </select>
              </label>
              <label>Pick media files (names only)
                <input type="file" accept="image/*,video/*" multiple onChange={(e) => onMediaFiles(e.target.files)} />
              </label>
              <label className="fbc-wide">Media file names, one per line
                <textarea rows={3} value={config.mediaFiles} onChange={(e) => set('mediaFiles', e.target.value)} />
              </label>
              <label className="fbc-wide">Media URL, optional<input value={config.mediaUrl} onChange={(e) => set('mediaUrl', e.target.value)} inputMode="url" placeholder="https://..." /></label>
              <label className="fbc-wide">Ad primary text<textarea rows={4} value={config.primaryText} onChange={(e) => set('primaryText', e.target.value)} /></label>
              <label>Ad headline<input value={config.adHeadline} onChange={(e) => set('adHeadline', e.target.value)} /></label>
              <label>Ad description<input value={config.adDescription} onChange={(e) => set('adDescription', e.target.value)} /></label>
              <label>Call to action
                <select value={config.cta} onChange={(e) => set('cta', e.target.value)}>
                  <option>Learn More</option>
                  <option>Sign Up</option>
                  <option>Subscribe</option>
                </select>
              </label>
            </div>
            {(mediaPreview || urlPreview) && (
              <div className="fbc-media-preview">
                {mediaPreviewKind === 'video' && mediaPreview ? (
                  <video src={mediaPreview} controls playsInline />
                ) : (
                  <img src={mediaPreview || urlPreview} alt="Ad media preview" />
                )}
                <p>{mediaFileList(config)[0] || 'Media preview'} at phone size. Preview only, nothing uploads.</p>
              </div>
            )}
          </fieldset>

          <fieldset>
            <legend>Targeting and budget</legend>
            <div className="fbc-fields">
              <label className="fbc-wide">Targeting locations<input value={config.targetingLocations} onChange={(e) => set('targetingLocations', e.target.value)} /></label>
              <label>Age min<input type="number" min={18} max={65} value={config.ageMin} onChange={(e) => setNum('ageMin', e.target.value)} /></label>
              <label>Age max<input type="number" min={18} max={65} value={config.ageMax} onChange={(e) => setNum('ageMax', e.target.value)} /></label>
              <label>Daily budget per ad set, $<input type="number" min={0} step={1} value={config.dailyBudget} onChange={(e) => setNum('dailyBudget', e.target.value)} /></label>
              <label>Days<input type="number" min={0} step={1} value={config.days} onChange={(e) => setNum('days', e.target.value)} /></label>
              <label>Ad sets<input type="number" min={0} step={1} value={config.adSetCount} onChange={(e) => setNum('adSetCount', e.target.value)} /></label>
            </div>
            <p className="fbc-total" aria-live="polite">
              Total max spend: <strong>{money(totalMaxSpend(config))}</strong>
              <span> {money(config.dailyBudget)}/day x {config.days} days x {config.adSetCount} ad sets. See the total before any publish.</span>
            </p>
          </fieldset>

          <fieldset>
            <legend>Qualification and timing</legend>
            <div className="fbc-fields">
              <label>Min missed calls / week<input type="number" min={0} step={1} value={config.minMissedCallsPerWeek} onChange={(e) => setNum('minMissedCallsPerWeek', e.target.value)} /></label>
              <label>Min monthly revenue, $<input type="number" min={0} step={100} value={config.minMonthlyRevenue} onChange={(e) => setNum('minMonthlyRevenue', e.target.value)} /></label>
              <label>Instant, day<input type="number" min={0} step={1} value={config.timingDays[0]} onChange={(e) => setTiming(0, e.target.value)} /></label>
              <label>Follow-up 1, day<input type="number" min={0} step={1} value={config.timingDays[1]} onChange={(e) => setTiming(1, e.target.value)} /></label>
              <label>Follow-up 2, day<input type="number" min={0} step={1} value={config.timingDays[2]} onChange={(e) => setTiming(2, e.target.value)} /></label>
              <label>Follow-up 3, day<input type="number" min={0} step={1} value={config.timingDays[3]} onChange={(e) => setTiming(3, e.target.value)} /></label>
            </div>
            <div className="fbc-checks">
              <label><input type="checkbox" checked={config.waitlistUnderRevenue} onChange={(e) => set('waitlistUnderRevenue', e.target.checked)} /> Waitlist owners under revenue threshold</label>
              <label><input type="checkbox" checked={config.stopOnReply} onChange={(e) => set('stopOnReply', e.target.checked)} /> Stop nurture on reply</label>
              <label><input type="checkbox" checked={config.stopOnBooking} onChange={(e) => set('stopOnBooking', e.target.checked)} /> Stop nurture on booking</label>
              <label><input type="checkbox" checked={config.notifyOwner} onChange={(e) => set('notifyOwner', e.target.checked)} /> Notify owner on new lead</label>
            </div>
          </fieldset>

          <fieldset>
            <legend>Import config</legend>
            <label className="fbc-block">Paste exported JSON
              <textarea rows={4} value={importText} onChange={(e) => setImportText(e.target.value)} placeholder='{"version":1,"template":"fb-lead-master",...}' />
            </label>
            <div className="fbc-actions">
              <button type="button" className="btn btn-blue btn-small" onClick={() => applyImport(importText)}>Import pasted JSON</button>
              <label className="fbc-file-btn">
                Import JSON file
                <input
                  type="file"
                  accept="application/json,.json"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void f.text().then(applyImport);
                  }}
                />
              </label>
              <button type="button" className="btn fbc-btn-ghost btn-small" onClick={resetDraft}>Reset to Lobsang defaults</button>
            </div>
          </fieldset>
        </form>

        <aside className="fbc-side">
          <section className="fbc-card" aria-label="Live preview">
            <h2>Live preview</h2>
            <div className="fbc-fields">
              <label>Sample lead first name<input value={sampleName} onChange={(e) => setSampleName(e.target.value)} /></label>
              <label>Sample lead business<input value={sampleCompany} onChange={(e) => setSampleCompany(e.target.value)} /></label>
            </div>
            {showEn && (
              <>
                <h3>Instant text, English</h3>
                <p className="fbc-bubble">{instantText(config, 'en', sample)}</p>
              </>
            )}
            {showEs && (
              <>
                <h3>Instant text, Spanish</h3>
                <p className="fbc-bubble">{instantText(config, 'es', sample)}</p>
              </>
            )}
            <h3>Ad preview</h3>
            <div className="fbc-ad">
              <p className="fbc-ad-page">{config.businessName}</p>
              <p>{config.primaryText}</p>
              {(mediaPreview || urlPreview) && mediaPreviewKind !== 'video' && (
                <img src={mediaPreview || urlPreview} alt="" />
              )}
              <p className="fbc-ad-headline">{config.adHeadline}</p>
              <p className="fbc-ad-desc">{config.adDescription}</p>
              <span className="fbc-ad-cta">{config.cta}</span>
            </div>
            <p className="fbc-total">
              Total max: <strong>{money(totalMaxSpend(config))}</strong>
            </p>
            {warnings.length > 0 ? (
              <ul className="fbc-warnings">
                {warnings.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            ) : (
              <p className="fbc-ok">Config looks complete. Export or copy the checklist.</p>
            )}
            {status && <p className="fbc-status" role="status">{status}</p>}
          </section>

          <section className="fbc-card" aria-label="Export and checklist">
            <h2>Export and HighLevel checklist</h2>
            <div className="fbc-actions">
              <button type="button" className="btn btn-blue btn-small" onClick={downloadJson}>Download config JSON</button>
              <button type="button" className="btn fbc-btn-ghost btn-small" onClick={() => void copyChecklist()}>Copy HighLevel checklist</button>
            </div>
            <label className="fbc-block">Checklist, paste-ready
              <textarea ref={checklistRef} rows={18} readOnly value={checklist} />
            </label>
            <p className="fbc-note">
              Next steps stay manual and explicit: set custom values in the
              client sub-account, map the form once, build or snapshot FB Lead
              Master, test one lead, then publish in Ads Manager. This page
              never publishes or spends.
            </p>
          </section>
        </aside>
      </main>
    </div>
  );
}
