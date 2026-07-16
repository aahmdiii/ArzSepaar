// View-model helpers for the redesigned invoice page: the "coin → networks"
// grouping is built purely on the frontend from the flat shop_currencies list
// (no backend change), plus the network-logo and speed-pill mappings from the
// approved demo.
import currencyInfo from '@checkout/core/constant/curency-info';
import { InvoiceShopCurrency } from '@checkout/app/modules/invoice/core/model';

/** One selectable network option inside a coin group (step 2). */
export interface NetOption {
  /** Currency `name` (e.g. "USDTBEP20") — the exact value POSTed to create the payment. */
  name: string;
  /** Token standard, e.g. "BEP20"; '' for native coins. */
  std: string;
  /** Full network name, e.g. "BNB Smart Chain"; '' when the backend sends null. */
  network: string;
  /** Speed pill value in minutes (e.g. "1–3"), or null → pill hidden. */
  speed: string | null;
}

/** A coin card on step 1 — all network variants of one coin_code. */
export interface CoinGroup {
  /** Grouping key, e.g. "USDT". */
  code: string;
  /** Human coin name, e.g. "Tether". */
  coinName: string;
  popular: boolean;
  stable: boolean;
  nets: NetOption[];
  /** currencyInfo lookup candidates: every variant name, then the coin code. */
  iconKeys: string[];
}

// Blockchain logo for step 2: network name → currencyInfo key (the network's
// native coin). Networks outside this map render without a logo.
const NET_ICON: Record<string, string> = {
  'BNB Smart Chain': 'BNB',
  TRON: 'TRX',
  Ethereum: 'ETH',
  Bitcoin: 'BTC',
  TON: 'TON',
  Litecoin: 'LTC',
  Dogecoin: 'DOGE',
  Monero: 'XMR',
};

// Typical confirmation time in minutes, keyed by token standard or network
// name. Anything outside this map shows no speed pill (no guessing).
const SPEED: Record<string, string> = {
  BEP20: '1–3',
  TRC20: '1–2',
  ERC20: '2–5',
  TON: '~1',
  Bitcoin: '10–40',
  Litecoin: '5–15',
  Dogecoin: '5–15',
  Monero: '10–30',
};

function toNetOption(c: InvoiceShopCurrency): NetOption {
  const std = (c.network_token_standard || '').trim();
  const network = (c.network_name || '').trim();
  return {
    name: c.name,
    std,
    network,
    speed: SPEED[std] ?? SPEED[network] ?? null,
  };
}

/**
 * Group the flat shop_currencies list by coin_code.
 * Only active, non-fiat entries are shown. A group is "popular"/"stable" when
 * any of its variants is (backend sends 'True'/'False' as strings).
 * The API response order is not guaranteed → deterministic sort: popular
 * groups first, then alphabetically by coin code; networks inside a group are
 * sorted by their display label.
 */
export function buildGroups(list: InvoiceShopCurrency[] | undefined): CoinGroup[] {
  const visible = (list || []).filter((c) => c.active === true && c.fiat !== true);

  const byCode = new Map<string, InvoiceShopCurrency[]>();
  for (const c of visible) {
    const code = (c.coin_code || c.name || '').trim();
    if (!code) continue;
    const bucket = byCode.get(code);
    if (bucket) bucket.push(c);
    else byCode.set(code, [c]);
  }

  const groups: CoinGroup[] = [];
  byCode.forEach((items, code) => {
    const nets = items
      .map(toNetOption)
      .sort((a, b) => (a.std || a.network).localeCompare(b.std || b.network));
    groups.push({
      code,
      coinName: (items[0].coin_name || code).trim(),
      popular: items.some((x) => x.currency_popular === 'True'),
      stable: items.some((x) => x.currency_stable === 'True'),
      nets,
      iconKeys: [...nets.map((n) => n.name), code],
    });
  });

  groups.sort((a, b) => {
    if (a.popular !== b.popular) return a.popular ? -1 : 1;
    const ia = COIN_ORDER.indexOf(a.code);
    const ib = COIN_ORDER.indexOf(b.code);
    if (ia !== -1 || ib !== -1) {
      return (ia === -1 ? COIN_ORDER.length : ia) - (ib === -1 ? COIN_ORDER.length : ib);
    }
    return a.code.localeCompare(b.code);
  });
  return groups;
}

/**
 * Familiar display order for well-known coins (stables first, then majors) —
 * pure presentation heuristic; unknown coins go after these, alphabetically.
 */
const COIN_ORDER = ['USDT', 'USDC', 'DAI', 'BTC', 'ETH', 'BNB', 'TON', 'TRX', 'LTC', 'DOGE', 'XMR'];

/** Coin logo for step 1: currencyInfo[variant name] || currencyInfo[coin_code]. */
export function coinIconSrc(g: CoinGroup): string | null {
  for (const key of g.iconKeys) {
    const hit = currencyInfo[key];
    if (hit) return hit.img;
  }
  return null;
}

/** Fallback initials for coins without an icon (same rule as the payment page). */
export function coinInitials(code: string): string {
  return (code || '•').replace(/[^A-Za-z0-9]/g, '').slice(0, 3) || '•';
}

/** Network logo for step 2 (native coin of the network), or null → no logo. */
export function netIconSrc(n: NetOption): string | null {
  const key = NET_ICON[n.network];
  return key ? (currencyInfo[key]?.img ?? null) : null;
}
