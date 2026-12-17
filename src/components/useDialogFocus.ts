import { useEffect, useRef } from 'react';

/**
 * Focus management for modal dialogs: on open, remember the element
 * that had focus and move focus to the first focusable element inside
 * the dialog; trap Tab/Shift+Tab inside while open; on close, return
 * focus to the remembered element. Escape closes via onClose.
 */
export function useDialogFocus<T extends HTMLElement>(open: boolean, onClose: () => void, opts?: { trap?: boolean }) {
  const trap = opts?.trap !== false;
  const ref = useRef<T | null>(null);
  const returnRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    returnRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const el = ref.current;
    const focusables = () =>
      el
        ? Array.from(
            el.querySelectorAll<HTMLElement>(
              'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
            ),
          ).filter((n) => n.offsetParent !== null || n === document.activeElement)
        : [];
    const first = focusables()[0];
    (first ?? el)?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key !== 'Tab' || !trap) return;
      const items = focusables();
      if (el && !el.contains(document.activeElement)) {
        e.preventDefault();
        (e.shiftKey ? items[items.length - 1] : items[0])?.focus();
        return;
      }
      if (!items.length) return;
      const firstEl = items[0];
      const lastEl = items[items.length - 1];
      if (e.shiftKey && document.activeElement === firstEl) {
        e.preventDefault();
        lastEl.focus();
      } else if (!e.shiftKey && document.activeElement === lastEl) {
        e.preventDefault();
        firstEl.focus();
      }
    };
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      returnRef.current?.focus?.();
      returnRef.current = null;
    };
  }, [open, trap]);

  return ref;
}
