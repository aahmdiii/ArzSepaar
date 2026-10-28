// Anonymous, fire-and-forget visit analytics for the checkout payment page.
//
// Disabled (every function is a no-op) unless VITE_CHECKOUT_ANALYTICS_URL is an
// https:// URL at build time, the browser supports crypto.getRandomValues and
// fetch, and the visitor has not opted out (Global Privacy Control / Do Not Track).
//
// Nothing is stored on the device (no cookie/localStorage/sessionStorage): the
// view id lives only in a module variable and dies with the page.
// Every function is defensive and never throws.
import { SUPPORTED } from '@checkout/app/modules/payment/core/i18n';

type InitialLangSource = 'saved' | 'detected' | 'fallback';
type SupportSource = 'action' | 'info' | 'footer';

const ENDPOINT = ((import.meta.env.VITE_CHECKOUT_ANALYTICS_URL as string | undefined) || '').trim();

const isOptedOut = (): boolean => {
  try {
    const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
    return nav.globalPrivacyControl === true || navigator.doNotTrack === '1';
  } catch {
    return true;
  }
};

const isEnabled = (): boolean => {
  try {
    return (
      ENDPOINT.startsWith('https://') &&
      typeof crypto !== 'undefined' &&
      typeof crypto.getRandomValues === 'function' &&
      typeof fetch === 'function' &&
      !isOptedOut()
    );
  } catch {
    return false;
  }
};

const ENABLED = isEnabled();

// 16 random bytes -> 22 chars base64url. Per page load only, held in memory.
const makeViewId = (): string => {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 1) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

let VIEW_ID = '';
try {
  if (ENABLED) VIEW_ID = makeViewId();
} catch {
  VIEW_ID = '';
}

// Mirrors getInitialLang() in i18n.ts. Evaluated once at module load, i.e. before
// the page calls persistLang(), so it reflects how the language was picked.
const computeInitialLangSource = (): InitialLangSource => {
  try {
    const saved = localStorage.getItem('i18n');
    if (saved && (SUPPORTED as string[]).includes(saved)) return 'saved';
  } catch {
    /* localStorage unavailable */
  }
  try {
    const l = (navigator.language || 'en').slice(0, 2).toLowerCase();
    if ((SUPPORTED as string[]).includes(l)) return 'detected';
  } catch {
    /* ignore */
  }
  return 'fallback';
};

export const INITIAL_LANG_SRC: InitialLangSource = computeInitialLangSource();
export const initialLangSource = (): InitialLangSource => INITIAL_LANG_SRC;

const send = (payload: Record<string, unknown>): void => {
  if (!ENABLED || !VIEW_ID) return;
  try {
    fetch(ENDPOINT, {
      method: 'POST',
      mode: 'no-cors',
      credentials: 'omit',
      keepalive: true,
      cache: 'no-store',
      body: JSON.stringify(payload),
    }).catch(() => {});
  } catch {
    /* never break the page */
  }
};

const sentPageViews = new Set<string>();

const referrerHost = (): string | undefined => {
  try {
    if (!document.referrer) return undefined;
    const host = new URL(document.referrer).hostname;
    return host && host !== location.hostname ? host : undefined;
  } catch {
    return undefined;
  }
};

const timeZone = (): string | undefined => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || undefined;
  } catch {
    return undefined;
  }
};

export function trackPageView(p: {
  pid: string;
  ui: string;
  us: InitialLangSource;
  st: string;
  th: 'light' | 'dark';
}): void {
  if (!ENABLED || !VIEW_ID) return;
  try {
    if (sentPageViews.has(p.pid)) return;
    sentPageViews.add(p.pid);
    send({
      v: 1,
      e: 'page_view',
      vid: VIEW_ID,
      pid: p.pid,
      ui: p.ui,
      us: p.us,
      nl: navigator.language,
      nls: Array.from(navigator.languages || []).slice(0, 5),
      tz: timeZone(),
      sw: screen.width,
      dpr: window.devicePixelRatio,
      tch: navigator.maxTouchPoints > 1 ? 1 : 0,
      th: p.th,
      ref: referrerHost(),
      st: p.st,
    });
  } catch {
    /* never break the page */
  }
}

export function trackLangChange(p: { pid: string; from: string; to: string; st: string }): void {
  if (!ENABLED || !VIEW_ID) return;
  try {
    send({ v: 1, e: 'lang_change', vid: VIEW_ID, pid: p.pid, ui: p.to, uf: p.from, st: p.st });
  } catch {
    /* never break the page */
  }
}

export function trackSupportOpen(p: { pid: string; src: SupportSource; st: string }): void {
  if (!ENABLED || !VIEW_ID) return;
  try {
    send({ v: 1, e: 'support_open', vid: VIEW_ID, pid: p.pid, src: p.src, st: p.st });
  } catch {
    /* never break the page */
  }
}
