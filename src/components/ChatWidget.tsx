import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { bookingPropsForPath, EMAIL, phoneForPath } from '../site';
import { useLang } from '../i18n';
import { useDialogFocus } from './useDialogFocus';

// The chat widget is the provider's official install: the loader script
// alone, carrying data-widget-id. Do NOT add a <chat-widget> element by
// hand and do NOT add extra attributes: a pre-existing <chat-widget>
// element makes the loader treat it as the old location-based embed and
// the real widget never appears.
const WIDGET_ID = '69268aae36936d7b94b620aa';
/* HighLevel sets chat language per widget (Sites > Chat Widget >
   Language Preference); the embed has no language parameter. English
   visitors load the English Jackie widget and Spanish visitors load
   the Spanish Jackie widget. The translated fallback panel below is
   only for a blocked or failed loader. */
const WIDGET_ID_ES = '6b219c7d5e60cfe84a176328';
const LOADER_SRC = 'https://widgets.leadconnectorhq.com/loader.js';
const LOADER_RESOURCES = 'https://widgets.leadconnectorhq.com/chat-widget/loader.js';

declare global {
  interface Window {
    leadConnector?: {
      chatWidget?: {
        openWidget?: () => void;
        closeWidget?: () => void;
        isActive?: () => boolean;
      };
    };
  }
}

/* One consistent Jackie avatar for the fallback in both languages.
   The real HighLevel widgets carry their own Jackie picture; this is
   only shown while a loader is blocked or still arriving. */
function JackieAvatar() {
  return (
    <span className="chat-avatar" aria-hidden="true">
      <svg viewBox="0 0 48 48" role="img">
        <circle cx="24" cy="24" r="24" fill="#dbeafe" />
        <path d="M13 39c1.8-6.2 5.8-9 11-9s9.2 2.8 11 9" fill="#188bf6" />
        <path d="M15.5 20c0-6 3.7-10 8.5-10s8.5 4 8.5 10c0 3.2-.7 6.2-2 8.7-.7-4.8-2.8-7.2-6.5-7.2s-5.8 2.4-6.5 7.2c-1.3-2.5-2-5.5-2-8.7Z" fill="#5b3a29" />
        <circle cx="24" cy="20" r="6.6" fill="#f2c9a4" />
        <path d="M17.4 18.8c.7-4.5 3-6.8 6.6-6.8s5.9 2.3 6.6 6.8c-2-2.2-4.2-3.3-6.6-3.3s-4.6 1.1-6.6 3.3Z" fill="#5b3a29" />
        <circle cx="21.6" cy="20.4" r=".8" fill="#243447" />
        <circle cx="26.4" cy="20.4" r=".8" fill="#243447" />
        <path d="M21.8 23.6c1.4 1.1 3 1.1 4.4 0" fill="none" stroke="#9a5b3c" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    </span>
  );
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
  const panelRef = useDialogFocus<HTMLDivElement>(panelOpen, () => setPanelOpen(false), { trap: false });
  const [retired, setRetired] = useState(false);
  /* No-flash grace period: fallback stays hidden for 3s after load
     and after every language switch, appearing only if the real
     widget loader is blocked/slow. Without this the backup button
     flashed 1-2s on each EN<->ES switch. */
  const [fallbackVisible, setFallbackVisible] = useState(false);
  const retiredRef = useRef(false);
  const activeWidgetRef = useRef('');
  const pathname = useLocation().pathname.replace(/\/+$/, '') || '/';
  const bookingProps = bookingPropsForPath(pathname);
  const phone = phoneForPath(pathname);
  const bookLabel = pathname === '/enterprise' ? t('enterprise.ctaButton') : pathname === '/staffing' || pathname === '/careers' || pathname.startsWith('/careers/') ? t('staffing.ctaButton') : pathname === '/automation' ? t('automation.ctaButton') : t('nav.bookCall');

  useEffect(() => {
    const widgetId = lang === 'es' ? WIDGET_ID_ES : WIDGET_ID;
    document.body.classList.remove('chat-es-fallback');

    /* Language switch: HighLevel language is per widget and its loader
       is a page singleton. Remove the other language's widget/script
       and global before loading this language's Jackie widget, and
       bring the fallback back until the new widget reports loaded.
       Without this, EN -> ES left the English widget on screen and
       the fallback retired forever. */
    if (activeWidgetRef.current && activeWidgetRef.current !== widgetId) {
      try {
        window.leadConnector?.chatWidget?.closeWidget?.();
      } catch {
        /* old widget may already be gone */
      }
      document.querySelectorAll('chat-widget').forEach((el) => el.remove());
      document
        .querySelectorAll('script[data-widget-id]')
        .forEach((el) => el.remove());
      delete window.leadConnector;
      retiredRef.current = false;
      setRetired(false);
      setFallbackVisible(false);
      setPanelOpen(false);
    }
    activeWidgetRef.current = widgetId;

    const retire = () => {
      if (activeWidgetRef.current !== widgetId || retiredRef.current) return;
      retiredRef.current = true;
      setRetired(true);
      setPanelOpen(false);
    };

    // Load the provider loader script once per language, at the end
    // of the document, so the button appears on every route.
    if (!document.querySelector(`script[data-widget-id="${widgetId}"]`)) {
      const s = document.createElement('script');
      s.src = LOADER_SRC;
      s.setAttribute('data-resources-url', LOADER_RESOURCES);
      s.setAttribute('data-widget-id', widgetId);
      s.async = true;
      document.body.appendChild(s);
    }

    window.addEventListener('LC_chatWidgetLoaded', retire);
    const grace = window.setTimeout(() => {
      if (!retiredRef.current) setFallbackVisible(true);
    }, 3000);
    let tries = 0;
    const poll = window.setInterval(() => {
      tries++;
      if (lcReady() && document.querySelector('chat-widget')) {
        retire();
        window.clearInterval(poll);
      } else if (tries > 40) {
        window.clearInterval(poll);
      }
    }, 500);

    return () => {
      window.removeEventListener('LC_chatWidgetLoaded', retire);
      window.clearTimeout(grace);
      window.clearInterval(poll);
    };
  }, [lang]);

  if (retired || !fallbackVisible) return null;

  const onFabClick = () => {
    if (lcReady() && document.querySelector('chat-widget')) {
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
        <JackieAvatar />
        {t('chat.button')}
      </button>
      <div
        className="chat-panel"
        id="chatPanel"
        role="dialog"
        aria-label={t('chat.aria')}
        ref={panelRef}
        tabIndex={-1}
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
        <div className="chat-panel-head"><JackieAvatar /><h3>{t('chat.title')}</h3></div>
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
        {pathname !== '/careers' && !pathname.startsWith('/careers/') ? <a className="chat-opt" {...bookingProps} onClick={() => setPanelOpen(false)}>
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
