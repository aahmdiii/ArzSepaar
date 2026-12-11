import { useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { PAYMENT_STATUS } from '@checkout/app/modules/payment/core/model';
import usePaymentStatus from '@checkout/app/modules/payment/core/useApiHook';
import { useCountdown } from '@checkout/app/modules/payment/core/useCountdown';
import {
  Lang,
  dictFor,
  getInitialLang,
  persistLang,
} from '@checkout/app/modules/payment/core/i18n';
import {
  buildVM,
  makeTr,
  makeTrHtml,
  successKind,
  withParams,
} from '@checkout/app/modules/payment/core/vm';
import { PAYMENT_CSS } from '@checkout/app/modules/payment/core/styles';
import { ArzSepaarMark } from '@checkout/app/modules/payment/core/icons';
import LangSwitcher from '@checkout/app/modules/payment/core/components/LangSwitcher';
import SupportModal from '@checkout/app/modules/payment/core/components/SupportModal';
import PaymentAction, {
  ActionGroup,
} from '@checkout/app/modules/payment/core/components/PaymentAction';
import PaymentInfoPanel from '@checkout/app/modules/payment/core/components/PaymentInfoPanel';
import {
  INITIAL_LANG_SRC,
  trackLangChange,
  trackPageView,
  trackSupportOpen,
} from '@checkout/app/modules/payment/core/visitAnalytics';

const REDIRECT_DELAY = 5000;

// Terminal-successful statuses that redirect to the shop's success_url.
const SUCCESS_REDIRECT: PAYMENT_STATUS[] = [
  PAYMENT_STATUS.COMPLETED,
  PAYMENT_STATUS.OVERPAID,
  PAYMENT_STATUS.UNDERPAID,
  PAYMENT_STATUS.MULTIPLE,
];
// Statuses that redirect to the shop's cancel_url.
const CANCEL_REDIRECT: PAYMENT_STATUS[] = [
  PAYMENT_STATUS.EXPIRED,
  PAYMENT_STATUS.CANCELED,
  PAYMENT_STATUS.REJECTED,
];

function groupFor(status: PAYMENT_STATUS): ActionGroup {
  switch (status) {
    case PAYMENT_STATUS.PENDING:
      return 'pending';
    case PAYMENT_STATUS.CONFIRMING:
      return 'confirming';
    case PAYMENT_STATUS.COMPLETED:
    case PAYMENT_STATUS.OVERPAID:
    case PAYMENT_STATUS.UNDERPAID:
    case PAYMENT_STATUS.MULTIPLE:
    case PAYMENT_STATUS.DELAYED:
    case PAYMENT_STATUS.RESOLVED:
      // Underpaid is still credited on our side — no separate underpaid screen.
      return 'success';
    case PAYMENT_STATUS.EXPIRED:
    case PAYMENT_STATUS.CANCELED:
    case PAYMENT_STATUS.REJECTED:
      return 'expired';
    default:
      return 'pending';
  }
}

const prefersDark = (): boolean =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-color-scheme: dark)').matches
    : false;

const Payment = () => {
  const { id } = useParams();
  // `?noredirect=1|true` disables the automatic return to the shop (to view the page as the customer does).
  const [searchParams] = useSearchParams();
  const noRedirect = ['1', 'true'].includes((searchParams.get('noredirect') || '').toLowerCase());
  const { paymentInfo, status, isLoading, isNotFound } = usePaymentStatus();

  const [dark, setDark] = useState<boolean>(prefersDark);
  const [lang, setLang] = useState<Lang>(getInitialLang);
  const [supportOpen, setSupportOpen] = useState(false);

  // Auto theme: follow the OS/browser color scheme (no persistence needed).
  useEffect(() => {
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setDark(e.matches);
    if (mql.addEventListener) mql.addEventListener('change', handler);
    else mql.addListener(handler);
    return () => {
      if (mql.removeEventListener) mql.removeEventListener('change', handler);
      else mql.removeListener(handler);
    };
  }, []);

  const landing =
    (import.meta.env.VITE_LANDING as string | undefined) || 'https://arzsepaar.com/';
  const tgBotBase = `https://t.me/${
    (import.meta.env.VITE_SUPPORT_TELEGRAM as string | undefined) || 'ArzSepaarTechSupportBot'
  }`;

  const t = dictFor(lang);
  const vm = useMemo(
    () => (paymentInfo && id ? buildVM(paymentInfo, id) : null),
    [paymentInfo, id]
  );
  const tr = useMemo(() => (vm ? makeTr(vm) : (s: string) => s), [vm]);
  const trHtml = useMemo(() => (vm ? makeTrHtml(vm) : (s: string) => s), [vm]);

  const countdown = useCountdown(paymentInfo?.due_date ?? null);

  const group: ActionGroup = isNotFound
    ? 'notfound'
    : status
      ? groupFor(status)
      : 'pending';

  const successHref =
    paymentInfo?.success_url && id
      ? withParams(paymentInfo.success_url, id, status ?? '')
      : null;
  const cancelHref =
    paymentInfo?.cancel_url && id
      ? withParams(paymentInfo.cancel_url, id, status ?? '')
      : null;
  const autoReturn =
    !noRedirect && status !== null && SUCCESS_REDIRECT.includes(status) && !!successHref;
  const kind = successKind(status);

  // Redirect from an effect (never during render), with payment_id + status params.
  useEffect(() => {
    if (noRedirect) return;
    if (!paymentInfo || !id || !status) return;
    if (SUCCESS_REDIRECT.includes(status) && paymentInfo.success_url) {
      const url = withParams(paymentInfo.success_url, id, status);
      const to = window.setTimeout(() => {
        window.location.href = url;
      }, REDIRECT_DELAY);
      return () => window.clearTimeout(to);
    }
    if (CANCEL_REDIRECT.includes(status) && paymentInfo.cancel_url) {
      const url = withParams(paymentInfo.cancel_url, id, status);
      const to = window.setTimeout(() => {
        window.location.href = url;
      }, REDIRECT_DELAY);
      return () => window.clearTimeout(to);
    }
    return;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, id, paymentInfo?.success_url, paymentInfo?.cancel_url, noRedirect]);

  // Anonymous page_view: once, after the first paymentInfo load (polling does not repeat it).
  useEffect(() => {
    if (paymentInfo && id)
      trackPageView({
        pid: id.toLowerCase(),
        ui: lang,
        us: INITIAL_LANG_SRC,
        st: paymentInfo.status,
        th: dark ? 'dark' : 'light',
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [!!paymentInfo, id]);

  const changeLang = (l: Lang) => {
    if (id && l !== lang) trackLangChange({ pid: id.toLowerCase(), from: lang, to: l, st: status ?? '' });
    persistLang(l);
    setLang(l);
  };

  const openSupport = (src: 'action' | 'info' | 'footer') => {
    if (id) trackSupportOpen({ pid: id.toLowerCase(), src, st: status ?? '' });
    setSupportOpen(true);
  };
  const tgPayLink = isNotFound || !id ? tgBotBase : `${tgBotBase}?start=p_${id}`;
  const showTimebar = group === 'pending' && !isNotFound && !!vm;
  const showLoader = isLoading && !vm && !isNotFound;

  return (
    <div className="zpay" data-theme={dark ? 'dark' : 'light'} lang={lang}>
      <style dangerouslySetInnerHTML={{ __html: PAYMENT_CSS }} />
      <div className="zp-wrap">
        <header className="zp-top">
          {vm && !isNotFound ? (
            <div className="zp-shop">
              <div className="zp-shopname">{vm.shop}</div>
            </div>
          ) : (
            <div className="zp-shop" aria-hidden="true" />
          )}
          <div className="zp-top-right">
            <LangSwitcher current={lang} onChange={changeLang} />
            <a className="zp-mark" href={landing} target="_blank" rel="noopener noreferrer">
              <ArzSepaarMark />
              <span>ArzSepaar&nbsp;Payment</span>
            </a>
          </div>
        </header>

        <div className="zp-card">
          <div
            className={`zp-timebar ${countdown.crit ? 'crit' : countdown.low ? 'low' : ''}`}
            style={{ display: showTimebar ? undefined : 'none' }}
          >
            <i style={{ width: `${countdown.frac * 100}%` }} />
          </div>

          {showLoader ? (
            <div className="zp-grid">
              <section className="zp-action">
                <div className="zp-state">
                  <div className="zp-sicon wait" />
                </div>
              </section>
            </div>
          ) : (
            <div className="zp-grid">
              <section className="zp-action" aria-live="polite">
                <PaymentAction
                  t={t}
                  vm={vm}
                  group={group}
                  kind={kind}
                  tr={tr}
                  trHtml={trHtml}
                  successHref={successHref}
                  cancelHref={cancelHref}
                  landing={landing}
                  autoReturn={autoReturn}
                  onSupport={() => openSupport('action')}
                />
              </section>
              <aside className="zp-info">
                <PaymentInfoPanel
                  t={t}
                  vm={vm}
                  group={group}
                  kind={kind}
                  tr={tr}
                  trHtml={trHtml}
                  countdown={countdown}
                  langCode={lang}
                  tgPayLink={tgPayLink}
                  onSupport={() => openSupport('info')}
                />
              </aside>
            </div>
          )}
        </div>

        <footer className="zp-foot">
          <a className="zp-foot-brand" href={landing} target="_blank" rel="noopener noreferrer">
            <ArzSepaarMark />
            <span>Powered by</span>&nbsp;<b>ArzSepaar</b>&nbsp;<span>© 2026</span>
          </a>
          <nav>
            <a href={`${landing}policy/`} target="_blank" rel="noopener noreferrer">
              {t.nav[0]}
            </a>
            <a href={`${landing}agreement/`} target="_blank" rel="noopener noreferrer">
              {t.nav[1]}
            </a>
            <button type="button" onClick={() => openSupport('footer')}>
              {t.nav[2]}
            </button>
          </nav>
        </footer>
      </div>

      {supportOpen && (
        <SupportModal t={t} vm={vm} tgBotBase={tgBotBase} onClose={() => setSupportOpen(false)} />
      )}
    </div>
  );
};

export default Payment;
