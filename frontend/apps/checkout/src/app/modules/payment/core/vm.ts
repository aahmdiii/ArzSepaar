import { PaymentInfoType } from '@checkout/app/modules/payment/core/model';
import { PayView, interpolate } from '@checkout/app/modules/payment/core/i18n';

/** Display-ready view model for the payment page. */
export interface PageVM extends PayView {
  id: string;
  idShort: string;
  address: string;
  addrShort: string;
  usd: string;
  order: string;
  desc: string;
  netChip: string;
  coinInitials: string;
  /** Lookup key into the shared coin-icon map (currency.name, e.g. "USDTBEP20"). */
  iconKey: string;
  /** QR payload: amount-carrying URI for native coins, plain address for tokens. */
  qrValue: string;
  /**
   * Amount breakdown (base cost vs. an added service fee), or null if the
   * backend hasn't shipped fee/commission fields yet (older gateway) — the
   * UI simply hides the section in that case, no backend dependency to ship.
   */
  breakdown: { base: string; extra: string; shopCovers: boolean } | null;
}

/** Round to 8 decimals and strip floating-point noise for display. */
function trimNum(n: number): string {
  return String(Math.round(n * 1e8) / 1e8);
}

function buildBreakdown(p: PaymentInfoType): PageVM['breakdown'] {
  if (p.fee == null || p.commission == null) return null; // backend field not shipped yet
  const feePart = p.fee_paid_by_user ? Number(p.fee) : 0;
  const commissionPart = p.commission_paid_by_user ? Number(p.commission) : 0;
  const extra = feePart + commissionPart;
  const base = Number(p.amount) - extra;
  if (!Number.isFinite(base) || base < 0) return null; // defensive — don't show a nonsensical split
  return { base: trimNum(base), extra: trimNum(extra), shopCovers: extra <= 0 };
}

export const escapeHtml = (s: string): string =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const short = (s: string, head: number, tail: number): string =>
  s && s.length > head + tail + 1 ? `${s.slice(0, head)}…${s.slice(-tail)}` : s;

// Native EVM coins → chain id (recipient is the address, so this is safe).
const NATIVE_EVM_CHAIN: Record<string, number> = {
  ETH: 1,
  BNB: 56,
  POL: 137,
  MATIC: 137,
  AVAX: 43114,
};

/** Decimal amount → integer base units (wei/nanoton) as a string, float-safe. */
function toBaseUnits(amount: string, decimals: number): string {
  const clean = amount.replace(/^-/, '');
  const [intPart = '0', fracRaw = ''] = clean.split('.');
  const frac = (fracRaw + '0'.repeat(decimals)).slice(0, decimals);
  const digits = (intPart + frac).replace(/^0+(?=\d)/, '');
  return digits || '0';
}

/**
 * Build the QR payload.
 *
 * For NATIVE coins we encode an amount-carrying payment URI (BIP-21 / EIP-681 /
 * TON / Monero); the recipient is the deposit address, so there is no risk and
 * the wallet pre-fills the amount.
 *
 * For TOKENS (and any native coin we can't map confidently) we fall back to the
 * plain address. This is deliberate: an EIP-681 token-transfer URI
 * (`ethereum:<contract>/transfer?address=…`) can be mis-parsed by some wallets
 * as "send to <contract>", which would send funds to the token contract and
 * lose them. The exact amount is always shown as copyable text alongside.
 */
function buildQrValue(p: PaymentInfoType): string {
  const addr = p.address || '';
  const amount = String(p.amount ?? '');
  if (!addr || !amount || p.coin_is_native !== true) return addr;
  const coin = (p.coin_code || p.currency || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  switch (coin) {
    case 'BTC':
      return `bitcoin:${addr}?amount=${amount}`;
    case 'LTC':
      return `litecoin:${addr}?amount=${amount}`;
    case 'DOGE':
      return `dogecoin:${addr}?amount=${amount}`;
    case 'BCH':
      return `bitcoincash:${addr}?amount=${amount}`;
    case 'DASH':
      return `dash:${addr}?amount=${amount}`;
    case 'XMR':
      return `monero:${addr}?tx_amount=${amount}`;
    case 'TON':
      return `ton://transfer/${addr}?amount=${toBaseUnits(amount, 9)}`;
    default:
      if (NATIVE_EVM_CHAIN[coin]) {
        return `ethereum:${addr}@${NATIVE_EVM_CHAIN[coin]}?value=${toBaseUnits(amount, 18)}`;
      }
      return addr; // native but unmapped (e.g. TRX, XRP) → plain address, safe
  }
}

export function buildVM(p: PaymentInfoType, id: string): PageVM {
  const std = (p.network_token_standard || '').trim();
  const network = (p.network_name || '').trim();
  const coin = (p.coin_code || p.currency || '').trim();
  const shortStd = std || network; // token {std} falls back to full network name
  const netfull = std ? `${network} (${std})` : network;
  const netChip = [std, network].filter(Boolean).join(' · ') || network || coin;

  return {
    id,
    idShort: short(id, 8, 4),
    address: p.address,
    addrShort: short(p.address || '', 10, 8),
    amount: String(p.amount),
    coin,
    usd: String(p.amount_value),
    shop: (p.shop_name || 'Zion').trim(),
    order: p.order_id || '',
    desc: p.order_description || '',
    network,
    std: shortStd,
    netfull,
    netChip,
    coinInitials: (coin || '•').replace(/[^A-Za-z0-9]/g, '').slice(0, 3) || '•',
    iconKey: (p.currency || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, ''),
    qrValue: buildQrValue(p),
    breakdown: buildBreakdown(p),
  };
}

/** Raw (text) interpolation values. */
export const payViewText = (vm: PageVM): PayView => ({
  amount: vm.amount,
  coin: vm.coin,
  shop: vm.shop,
  network: vm.network,
  std: vm.std,
  netfull: vm.netfull,
});

/** HTML-escaped interpolation values, for strings rendered via dangerouslySetInnerHTML. */
export const payViewHtml = (vm: PageVM): PayView => ({
  amount: escapeHtml(vm.amount),
  coin: escapeHtml(vm.coin),
  shop: escapeHtml(vm.shop),
  network: escapeHtml(vm.network),
  std: escapeHtml(vm.std),
  netfull: escapeHtml(vm.netfull),
});

export const makeTr = (vm: PageVM) => (s: string): string => interpolate(s, payViewText(vm));
export const makeTrHtml = (vm: PageVM) => (s: string): string => interpolate(s, payViewHtml(vm));

/** Append payment_id + status to a merchant redirect URL. */
export function withParams(base: string, id: string, status: string): string {
  try {
    const u = new URL(base);
    u.searchParams.set('payment_id', id);
    u.searchParams.set('status', status);
    return u.toString();
  } catch {
    const sep = base.includes('?') ? '&' : '?';
    return `${base}${sep}payment_id=${encodeURIComponent(id)}&status=${encodeURIComponent(status)}`;
  }
}
