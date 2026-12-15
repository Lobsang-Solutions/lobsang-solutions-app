import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { bookingPropsForPath, EMAIL, phoneForPath } from '../site';
import { useLang } from '../i18n';

// The chat widget is the provider's official install: the loader script
// alone, carrying data-widget-id. Do NOT add a <chat-widget> element by
// hand and do NOT add extra attributes: a pre-existing <chat-widget>
// element makes the loader treat it as the old location-based embed and
// the real widget never appears.
const WIDGET_ID = '69268aae36936d7b94b620aa';
/* HighLevel sets chat language per widget (Sites > Chat Widget >
   Language Preference); the embed has no language parameter. When a
   Spanish widget is created in HighLevel, put its ID here and the
   loader switches automatically with the EN/ES toggle. Until then,
   Spanish visitors get our translated fallback panel below and the
   English widget stays hidden, so nothing shows in the wrong
   language. */
const WIDGET_ID_ES = '';
const LOADER_SRC = 'https://widgets.leadconnectorhq.com/loader.js';
const LOADER_RESOURCES = 'https://widgets.leadconnectorhq.com/chat-widget/loader.js';

declare global {
  interface Window {
    leadConnector?: {
      chatWidget?: { openWidget?: () => void };
    };
  }
}

function lcReady(): boolean {
  return !!(
    window.leadConnector?.chatWidget &&
    typeof window.leadConnector.chatWidget.openWidget === 'function'
  );
}

/**
 * Our own always-rendered chat button and panel. The chat widget draws
 * its own button once its loader script arrives; until then (or if that
 * script is blocked) this button is what visitors see, so there is
 * always a visible way to start a conversation. When the chat widget
 * reports loaded, this fallback hides itself and the real widget
 * button takes over.
 */
export default function ChatWidget() {
  const { lang, t } = useLang();
  const [panelOpen, setPanelOpen] = useState(false);
  const [retired, setRetired] = useState(false);
  const retiredRef = useRef(false);
  const pathname = useLocation().pathname.replace(/\/+$/, '') || '/';
  const bookingProps = bookingPropsForPath(pathname);
  const phone = phoneForPath(pathname);
  const bookLabel = pathname === '/enterprise' ? t('enterprise.ctaButton') : pathname === '/staffing' || pathname === '/careers' ? t('staffing.ctaButton') : pathname === '/automation' ? t('automation.ctaButton') : t('nav.bookCall');

  useEffect(() => {
    const widgetId = lang === 'es' ? WIDGET_ID_ES : WIDGET_ID;
    if (!widgetId) {
      /* Spanish selected, no Spanish HighLevel widget yet: show the
         translated fallback panel, hide the English widget. */
      document.body.classList.add('chat-es-fallback');
      retiredRef.current = false;
      setRetired(false);
      return () => document.body.classList.remove('chat-es-fallback');
    }
    document.body.classList.remove('chat-es-fallback');
    const retire = () => {
      if (retiredRef.current) return;
      retiredRef.current = true;
      setRetired(true);
      setPanelOpen(false);
    };

    // Load the provider loader script once, at the end of the document,
    // so the button appears on every route.
    if (!document.querySelector(`script[data-widget-id="${widgetId}"]`)) {
      const s = document.createElement('script');
      s.src = LOADER_SRC;
      s.setAttribute('data-resources-url', LOADER_RESOURCES);
      s.setAttribute('data-widget-id', widgetId);
      s.async = true;
      document.body.appendChild(s);
    }

    window.addEventListener('LC_chatWidgetLoaded', retire);
    let tries = 0;
    const poll = window.setInterval(() => {
      tries++;
      if (lcReady()) {
        retire();
        window.clearInterval(poll);
      } else if (tries > 40) {
        window.clearInterval(poll);
      }
    }, 500);

    return () => {
      window.removeEventListener('LC_chatWidgetLoaded', retire);
      window.clearInterval(poll);
    };
  }, [lang]);

  if (retired) return null;

  const onFabClick = () => {
    /* Spanish fallback: the English HighLevel widget may already be
       loaded (visitor switched EN -> ES) but it is hidden by
       body.chat-es-fallback. Opening it here and retiring the fallback
       made chat vanish entirely (Tenzin, Dec 15). In Spanish with no
       Spanish widget, always toggle our translated panel. */
    const useFallback = lang === 'es' && !WIDGET_ID_ES;
    if (!useFallback && lcReady()) {
      try {
        window.leadConnector?.chatWidget?.openWidget?.();
        setRetired(true);
        setPanelOpen(false);
        return;
      } catch {
        // fall through to the panel
      }
    }
    setPanelOpen((v) => !v);
  };

  return (
    <>
      <button
        className="chat-fab"
        type="button"
        aria-haspopup="dialog"
        aria-expanded={panelOpen ? 'true' : 'false'}
        aria-controls="chatPanel"
        onClick={onFabClick}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z" />
        </svg>
        {t('chat.button')}
      </button>
      <div
        className="chat-panel"
        id="chatPanel"
        role="dialog"
        aria-label={t('chat.aria')}
        hidden={!panelOpen}
      >
        <button
          className="chat-close"
          type="button"
          aria-label={t('chat.close')}
          onClick={() => setPanelOpen(false)}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
        <h3>{t('chat.title')}</h3>
        <p>{t('chat.sub')}</p>
        {phone ? <><a className="chat-opt primary" href={phone.tel} onClick={() => setPanelOpen(false)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.13.96.36 1.9.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0122 16.92z" />
          </svg>
          {t('nav.call', { phone: phone.display })}
        </a>
        <a className="chat-opt" href={phone.sms} onClick={() => setPanelOpen(false)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z" />
          </svg>
          {t('chat.textUs')}
        </a></> : null}
        <a className="chat-opt" href={`mailto:${EMAIL}`} onClick={() => setPanelOpen(false)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="4" width="20" height="16" rx="2" />
            <path d="M22 7l-10 6L2 7" />
          </svg>
          {t('chat.emailUs')}
        </a>
        {pathname !== '/careers' ? <a className="chat-opt" {...bookingProps} onClick={() => setPanelOpen(false)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <path d="M16 2v4M8 2v4M3 10h18" />
          </svg>
          {bookLabel}
        </a> : null}
      </div>
    </>
  );
}
