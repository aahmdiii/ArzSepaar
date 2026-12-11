import { FC, useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { InvoiceInfo } from '@checkout/app/modules/invoice/core/model';
import {
  Lang,
  dictFor,
  fmt,
  getInitialLang,
  netsBadge,
  persistLang,
} from '@checkout/app/modules/invoice/core/i18n';
import { INVOICE_CSS } from '@checkout/app/modules/invoice/core/styles';
import {
  CoinGroup,
  buildGroups,
  coinIconSrc,
  coinInitials,
  netIconSrc,
} from '@checkout/app/modules/invoice/core/vm';
import {
  IconArrowRight,
  IconBack,
  IconSearch,
  ArzSepaarMark,
} from '@checkout/app/modules/invoice/core/icons';
import LangSwitcher from '@checkout/app/modules/invoice/core/components/LangSwitcher';
import { useCreatePayment } from '@checkout/app/modules/invoice/core/useApiHook';

const TAB_POPULAR = 0;
const TAB_STABLE = 1;
const TAB_ALL = 2;
const SKELETON_CELLS = 8;

const prefersDark = (): boolean =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-color-scheme: dark)').matches
    : false;

interface Props {
  /** Fetched once by InvoiceRoutes; null while loading → skeleton state. */
  invoice: InvoiceInfo | null;
}

const Invoice: FC<Props> = ({ invoice }) => {
  const { id } = useParams();

  const [dark, setDark] = useState<boolean>(prefersDark);
  const [lang, setLang] = useState<Lang>(getInitialLang);
  const [tabState, setTabState] = useState<number | null>(null);
  const [q, setQ] = useState('');
  const [coin, setCoin] = useState<string | null>(null);
  const [net, setNet] = useState<string | null>(null);
  const { creating, create } = useCreatePayment(id);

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

  const groups = useMemo(
    () => (invoice ? buildGroups(invoice.shop_currencies) : []),
    [invoice]
  );
  const hasPopular = groups.some((g) => g.popular);
  const hasStable = groups.some((g) => g.stable);
  // Tabs without content are hidden; default tab = Popular when it exists.
  const tab = tabState ?? (hasPopular ? TAB_POPULAR : TAB_ALL);

  const visible = useMemo(() => {
    let g = groups;
    if (tab === TAB_POPULAR) g = g.filter((x) => x.popular);
    else if (tab === TAB_STABLE) g = g.filter((x) => x.stable);
    const query = q.trim().toUpperCase();
    if (query) {
      g = g.filter(
        (x) =>
          x.code.toUpperCase().includes(query) ||
          x.coinName.toUpperCase().includes(query)
      );
    }
    return g;
  }, [groups, tab, q]);

  const selGroup: CoinGroup | null = coin
    ? groups.find((g) => g.code === coin) ?? null
    : null;
  const selNet = selGroup && net ? selGroup.nets.find((n) => n.name === net) ?? null : null;

  const changeLang = (l: Lang) => {
    persistLang(l);
    setLang(l);
  };
  const pickTab = (i: number) => {
    setTabState(i);
    setQ('');
  };
  const pickCoin = (g: CoinGroup) => {
    setCoin(g.code);
    // A coin with a single network skips the choice — it is preselected.
    setNet(g.nets.length === 1 ? g.nets[0].name : null);
  };
  const pickNet = (name: string) => {
    if (creating) return;
    setNet(name);
  };
  const backToCoins = () => {
    if (creating) return;
    setCoin(null);
    setNet(null);
  };
  const showAll = () => {
    setQ('');
    setTabState(TAB_ALL);
  };

  const orderId = invoice?.order_id || '';
  const orderDesc = invoice?.order_description || '';
  const invCoin = (invoice?.coin_code || invoice?.currency || '').trim();
  const ctaCoinLabel = selGroup && selNet
    ? `${selGroup.code}${selNet.std ? ` (${selNet.std})` : ''}`
    : '';

  const orderStrip = invoice ? (
    <div className="zi-order">
      <div>
        <p className="zi-lbl">{t.to_pay}</p>
        <span className="zi-total" translate="no">
          ${String(invoice.amount_value)}
          <small>
            ≈ {String(invoice.amount)} {invCoin}
          </small>
        </span>
      </div>
      {(orderId || orderDesc) && (
        <div className="zi-order-meta">
          {orderId && (
            <b translate="no">
              {t.order} {lang === 'ru' ? '№' : '#'}
              {orderId}
            </b>
          )}
          {orderId && orderDesc && <br />}
          {orderDesc}
        </div>
      )}
    </div>
  ) : (
    <div className="zi-order" aria-hidden="true">
      <div style={{ minWidth: 220 }}>
        <p className="zi-lbl">{t.to_pay}</p>
        <div className="zi-skel" style={{ minHeight: 34, maxWidth: 200 }} />
      </div>
    </div>
  );

  const step1 = (
    <>
      <div className="zi-pick-head">
        <span className="zi-step-title">
          <span className="zi-stepnum">1</span>
          {t.step1}
        </span>
      </div>
      <div className="zi-filters">
        {hasPopular && (
          <button
            type="button"
            className={`zi-chipbtn${tab === TAB_POPULAR ? ' on' : ''}`}
            onClick={() => pickTab(TAB_POPULAR)}
          >
            {t.tabs[TAB_POPULAR]}
          </button>
        )}
        {hasStable && (
          <button
            type="button"
            className={`zi-chipbtn${tab === TAB_STABLE ? ' on' : ''}`}
            onClick={() => pickTab(TAB_STABLE)}
          >
            {t.tabs[TAB_STABLE]}
          </button>
        )}
        <button
          type="button"
          className={`zi-chipbtn${tab === TAB_ALL ? ' on' : ''}`}
          onClick={() => pickTab(TAB_ALL)}
        >
          {t.tabs[TAB_ALL]}
        </button>
        <div className="zi-search">
          <IconSearch />
          <input
            type="search"
            value={q}
            placeholder={t.search_ph}
            aria-label={t.search_ph}
            autoComplete="off"
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
      </div>
      {visible.length ? (
        <div className="zi-coins">
          {visible.map((g, i) => {
            const icon = coinIconSrc(g);
            const badge =
              g.nets.length > 1
                ? netsBadge(t, g.nets.length)
                : g.nets[0].std || g.nets[0].network;
            return (
              <button
                key={g.code}
                type="button"
                className="zi-coin"
                style={{ animation: `zifade .3s both ${i * 40}ms` }}
                onClick={() => pickCoin(g)}
              >
                {icon ? (
                  <img src={icon} alt="" aria-hidden="true" />
                ) : (
                  <span className="zi-coinbadge" aria-hidden="true">
                    {coinInitials(g.code)}
                  </span>
                )}
                <span className="zi-coin-txt">
                  <span className="zi-coin-name" translate="no">
                    {g.code}
                  </span>
                  <span className="zi-coin-sub">{g.coinName}</span>
                </span>
                {badge ? <span className="zi-nets-badge">{badge}</span> : null}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="zi-empty">
          <b>{fmt(t.empty, { q })}</b>
          <br />
          <button type="button" onClick={showAll}>
            {t.empty_btn}
          </button>
        </div>
      )}
    </>
  );

  const step2 = selGroup && (
    <>
      <div className="zi-pick-head">
        <span className="zi-step-title">
          <span className="zi-stepnum">2</span>
          {t.step2} — {selGroup.code}
        </span>
        <button type="button" className="zi-back" onClick={backToCoins}>
          <IconBack />
          {t.back}
        </button>
      </div>
      <div className="zi-nets" role="radiogroup" aria-label={t.step2}>
        {selGroup.nets.map((n) => {
          const on = net === n.name;
          const ico = netIconSrc(n);
          const label = n.std || n.network || selGroup.code;
          return (
            <button
              key={n.name}
              type="button"
              role="radio"
              aria-checked={on}
              className={`zi-net-opt${on ? ' on' : ''}`}
              onClick={() => pickNet(n.name)}
            >
              <span className="zi-net-radio" aria-hidden="true" />
              {ico && <img className="zi-net-ico" src={ico} alt="" aria-hidden="true" />}
              <span className="zi-net-txt">
                <span className="zi-net-name" translate="no">
                  {label}
                </span>
                {n.network && n.network !== label && (
                  <span className="zi-net-sub">{n.network}</span>
                )}
              </span>
              {n.speed && (
                <span className="zi-net-speed">{fmt(t.speed, { s: n.speed })}</span>
              )}
            </button>
          );
        })}
      </div>
      {selNet && (
        <div className="zi-ctabar">
          <button
            type="button"
            className="zi-cta"
            disabled={creating}
            onClick={() => selNet && create(selNet.name)}
          >
            {creating ? (
              <>
                <span className="spin" aria-hidden="true" />
                <span>{t.cta_wait}</span>
              </>
            ) : (
              <>
                <span>{fmt(t.cta, { coin: ctaCoinLabel })}</span>
                <IconArrowRight />
              </>
            )}
          </button>
          <span className="zi-cta-hint">{t.cta_hint}</span>
        </div>
      )}
    </>
  );

  const skeleton = (
    <>
      <div className="zi-pick-head">
        <span className="zi-step-title">
          <span className="zi-stepnum">1</span>
          {t.step1}
        </span>
      </div>
      <div className="zi-coins" aria-hidden="true">
        {Array.from({ length: SKELETON_CELLS }, (_, i) => (
          <div key={i} className="zi-skel" />
        ))}
      </div>
    </>
  );

  return (
    <div className="zinv" data-theme={dark ? 'dark' : 'light'} lang={lang}>
      <style dangerouslySetInnerHTML={{ __html: INVOICE_CSS }} />
      <div className="zi-wrap">
        <header className="zi-top">
          {invoice ? (
            <div className="zi-shop">
              <div className="zi-shopname">{invoice.shop_name}</div>
            </div>
          ) : (
            <div className="zi-shop" aria-hidden="true" />
          )}
          <div className="zi-top-right">
            <LangSwitcher current={lang} onChange={changeLang} />
            <a className="zi-mark" href={landing} target="_blank" rel="noopener noreferrer">
              <ArzSepaarMark />
              <span>ArzSepaar&nbsp;Payment</span>
            </a>
          </div>
        </header>

        <div className="zi-card">
          <div className="zi-inner" aria-live="polite">
            {orderStrip}
            {!invoice ? skeleton : selGroup ? step2 : step1}
          </div>
        </div>

        <footer className="zi-foot">
          <a className="zi-foot-brand" href={landing} target="_blank" rel="noopener noreferrer">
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
            <a href={tgBotBase} target="_blank" rel="noopener noreferrer">
              {t.nav[2]}
            </a>
          </nav>
        </footer>
      </div>
    </div>
  );
};

export default Invoice;
