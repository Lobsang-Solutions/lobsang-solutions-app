import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { phoneForPath } from '../site';
import { useLang } from '../i18n';

/**
 * Call sheet: shown when a tap on a phone number did not hand off to
 * the dialer. Gives every phone tap a working result: a Call now
 * button that opens the number in a new browsing context, a Text us
 * button on the same path, and a Copy button so the number can be
 * pasted into the phone app and dialed by hand.
 *
 * Phone taps hand the number off in a NEW browsing context (window.open
 * with '_blank', called inside the tap so it keeps the user-gesture
 * popup allowance), the same escape path the booking buttons use. If
 * about a second later the page is still in front, the handoff did not
 * happen and the call sheet opens.
 */
export default function CallSheet() {
  const { t } = useLang();
  /* Audience-specific: no phone sheet on enterprise/staffing/careers,
     where no phone number is published. */
  const phone = phoneForPath(useLocation().pathname);
  const [open, setOpen] = useState(false);
  const [copyMsg, setCopyMsg] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);
  const handedOffRef = useRef(false);

  useEffect(() => {
    const cancelWatch = () => {
      handedOffRef.current = true;
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
    const onVisibility = () => {
      if (document.hidden) {
        cancelWatch();
        setOpen(false);
      }
    };
    const onBlur = cancelWatch;
    const onPageHide = cancelWatch;

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur', onBlur);
    window.addEventListener('pagehide', onPageHide);

    const handOff = (url: string, showSheetOnFail: boolean) => {
      handedOffRef.current = false;
      if (timerRef.current) window.clearTimeout(timerRef.current);
      try {
        window.open(url, '_blank');
      } catch {
        // fall through to the sheet
      }
      if (showSheetOnFail) {
        timerRef.current = window.setTimeout(() => {
          timerRef.current = null;
          if (!handedOffRef.current && !document.hidden) {
            setCopyMsg(null);
            setOpen(true);
          }
        }, 1200);
      }
    };

    const findAnchor = (node: EventTarget | null): HTMLAnchorElement | null => {
      let n = node as HTMLElement | null;
      while (n) {
        if (n.tagName === 'A') return n as HTMLAnchorElement;
        n = n.parentElement;
      }
      return null;
    };

    const onClick = (e: MouseEvent) => {
      const a = findAnchor(e.target);
      if (!a) return;
      const direct = a.getAttribute('data-call-direct');
      if (direct) {
        e.preventDefault();
        handOff(direct, false);
        return;
      }
      const href = a.getAttribute('href') || '';
      if (href.indexOf('tel:') !== 0) return;
      e.preventDefault();
      handOff(href, true);
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('pagehide', onPageHide);
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const copyNumber = () => {
    const showResult = (ok: boolean) => {
      setCopyMsg(
        ok
          ? t('call.copied')
          : t('call.copyFailed'),
      );
    };
    const legacyCopy = () => {
      const ta = document.createElement('textarea');
      ta.value = phone ? phone.tel.replace('tel:', '') : '';
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try {
        ok = document.execCommand('copy');
      } catch {
        ok = false;
      }
      document.body.removeChild(ta);
      return ok;
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(phone ? phone.tel.replace('tel:', '') : '')
        .then(() => showResult(true), () => showResult(legacyCopy()));
    } else {
      showResult(legacyCopy());
    }
  };

  if (!open || !phone) return null;

  return (
    <div className="call-sheet-wrap">
      <div className="call-sheet-backdrop" onClick={() => setOpen(false)} />
      <div className="call-sheet" role="dialog" aria-modal="true" aria-label={t('call.aria')}>
        <button className="cs-close" type="button" onClick={() => setOpen(false)} aria-label={t('call.close')}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
        <p className="cs-label">{t('call.label')}</p>
        <p className="cs-num">{phone.display}</p>
        <p className="cs-note">
          {t('call.note')}
        </p>
        <a
          className="btn btn-blue"
          href={phone.tel}
          target="_blank"
          rel="noopener"
          data-call-direct={phone.tel}
        >
          {t('call.now')}
        </a>
        <div className="call-sheet-row">
          <button className="cs-alt" type="button" onClick={copyNumber}>
            {t('call.copy')}
          </button>
          <a className="cs-alt" href={phone.sms} target="_blank" rel="noopener" data-call-direct={phone.sms}>
            {t('chat.textUs')}
          </a>
        </div>
        {copyMsg ? <p className="cs-copy-msg">{copyMsg}</p> : null}
      </div>
    </div>
  );
}
