import moment from 'moment/moment';

export const PROVIDER_PANEL_OPTIONS = [
  { type: 'Provider', value: 'Start' },
  { type: 'Provider', value: 'Wallet' },
  { type: 'Provider', value: 'Invoice tools' },
  { type: 'Provider', value: 'Transactions' },
  { type: 'Provider', value: 'Analytics' },
  { type: 'Provider', value: 'Affiliate program' },
];

export const PROVIDER_PANEL_LOGIN_OPTIONS = [
  { type: 'Provider', value: 'Logout' },
];

export const PROVIDER_PANEL_SETTINGS_OPTIONS = [
  { type: 'Provider', value: 'Settings' },
  { type: 'Provider', value: 'Account' },
];

export const PROVIDER_ANALYTICS_OPTIONS = [
  { type: 'Provider', value: 'Payment statistics' },
  { type: 'Provider', value: 'Currency statistics' },
];

export const PROVIDER_USER = [
  { type: 'Provider', value: 'Ip-address' },
  { type: 'Provider', value: 'Wallet' },
  { type: 'Provider', value: 'Information' },
];

export const PROVIDER_TRANSACTIONS_OPTIONS = [
  { type: 'Provider', value: 'Payments' },
  { type: 'Provider', value: 'Conversions' },
  { type: 'Provider', value: 'Withdrawals' },

];

export const PROVIDER_SETTINGS_OPTIONS = [
  { type: 'Provider', id: 1, value: 'General' },
  { type: 'Provider', id: 2, value: 'Payments' },
  { type: 'Provider', id: 3, value: 'Auto Convert' },
  { type: 'Provider', id: 4, value: 'Coin Settings' },
  // { type: "Provider", id: 4, value: "Notifications" },
  // { type: 'Provider', id: 5, value: 'Shop settings' },
];

export const PROVIDER_AFFILIATE_PROGRAM = [
  { type: 'Provider', id: 1, value: 'Dashboard' },
  { type: 'Provider', id: 2, value: 'Referral links' },
];

export const PROVIDER_AFFILIATE_DASHBOARD = [
  { type: 'Provider', id: 1, value: 'Income' },
  { type: 'Provider', id: 2, value: 'Referrals' },
  { type: 'Provider', id: 3, value: 'Withdrawal history' },
];

export const PROVIDER_ACCOUNTS_OPTIONS = [
  { type: 'Provider', id: 1, value: 'General' },
  { type: 'Provider', id: 2, value: 'Security' },
  { type: 'Provider', id: 3, value: 'Shops' },
];

export const PROVIDER_PAYMENT_METHODS = [
  { type: 'Provider', id: 1, value: 'Popular' },
  { type: 'Provider', id: 2, value: 'Stable coins' },
  { type: 'Provider', id: 2, value: 'All' },
];

export const SOCIAL_ICONS = [
  { type: 'Provider', component: 'Facebook', class: 'icon-social' },
  { type: 'Provider', component: 'Twitter', class: 'icon-social' },
  { type: 'Provider', component: 'Youtube', class: 'icon-social' },
  { type: 'Provider', component: 'Telegram', class: 'icon-social' },
];

export const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export const PAYMENTS_STATUS_OPTIONS = [
  { value: 0, label: 'All Status' },
  { value: 2, label: 'Pending' },
  { value: 3, label: 'Confirming' },
  { value: 4, label: 'Expired' },
  { value: 5, label: 'Completed' },
  { value: 6, label: 'Rejected' },
  { value: 7, label: 'Refunding' },
  { value: 8, label: 'Refunded' },
  { value: 9, label: 'Canceled' },
  { value: 10, label: 'Delayed' },
  { value: 11, label: 'Underpaid' },
  { value: 12, label: 'Overpaid' },
  { value: 13, label: 'Multiple' },
];

export const PAYMENTS_STATUS_OPTIONS_WITHDRAW = [
  { value: 0, label: 'All Status' },
  { value: 1, label: 'Accepting' },
  { value: 2, label: 'Pending' },
  { value: 3, label: 'Confirming' },
  { value: 5, label: 'Completed' },
];

export const AMOUNT_THRESHOLD = [
  { label: '0%', value: '0.00' },
  { label: '1%', value: '0.01' },
  { label: '2%', value: '0.02' },
  { label: '3%', value: '0.03' },
  { label: '4%', value: '0.04' },
  { label: '5%', value: '0.05' },
  { label: '6%', value: '0.06' },
  { label: '7%', value: '0.07' },
  { label: '8%', value: '0.08' },
  { label: '9%', value: '0.09' },
  { label: '10%', value: '0.10' },
];

export const FIXED_RATE = [
  { value: '', label: 'Fixed Rate' },
  { value: 'true', label: 'True' },
  { value: 'false', label: 'False' },
];

export const LEVEL = [
  { value: 0, label: 'Level' },
  { value: 1, label: 'Level 1' },
  { value: 2, label: 'Level 2' },
  { value: 3, label: 'Level 3' },
];

export const FEE_PAID_BY_USER = [
  { value: '', label: 'Fee paid by user' },
  { value: 'true', label: 'True' },
  { value: 'false', label: 'False' },
];

export const PAYMENTS_CURRENCY_OPTIONS = [
  { label: 'All currencies', value: '' },
  { label: 'BTC', value: 'BTC' },
  { label: 'ETH', value: 'ETH' },
  { label: 'USDT', value: 'USDT' },
  { label: 'USDC', value: 'USDC' },
  { label: 'BNB', value: 'BNB' },
  { label: 'BUSD', value: 'BUSD' },
  { label: 'XRP', value: 'XRP' },
  { label: 'BCH', value: 'BCH' },
];

export const PAYMENTS_CURRENCY_FROM_OPTIONS = [
  { label: 'Currency From', value: '' },
  { label: 'BTC', value: 'BTC' },
  { label: 'ETH', value: 'ETH' },
  { label: 'USDT', value: 'USDT' },
  { label: 'USDC', value: 'USDC' },
  { label: 'BNB', value: 'BNB' },
  { label: 'BUSD', value: 'BUSD' },
  { label: 'XRP', value: 'XRP' },
  { label: 'BCH', value: 'BCH' },
];

export const PAYMENTS_CURRENCY_TO_OPTIONS = [
  { label: 'Currency To', value: '' },
  { label: 'BTC', value: 'BTC' },
  { label: 'ETH', value: 'ETH' },
  { label: 'USDT', value: 'USDT' },
  { label: 'USDC', value: 'USDC' },
  { label: 'BNB', value: 'BNB' },
  { label: 'BUSD', value: 'BUSD' },
  { label: 'XRP', value: 'XRP' },
  { label: 'BCH', value: 'BCH' },
];

export const TransactionTableHead = [
  { item: 'fiat_amount', title: 'Amount', flex: 1 },
  { item: 'sender', title: 'Address', flex: 2 },
  { item: 'created_at', title: 'Time', flex: 1 },
];

export const CoinColors = {
  BTC: '#F7931A',
  BCH: '#0AC18E',
  BNB: '#FBC132',
  BUSD: '#F0B90B',
  DASH: '#008DE4',
  DOGE: '#BA9F33',
  ETH: '#C7C7C6',
  LTC: '#345D9D',
  XMR: '#FF6600',
  XRP: '#23292F',
  TRX: '#EB0029',
  USDT: '#26A17B',
  USDC: '#2675CA',
  ZEC: '#E5AB24',
};

export const CoinColorsName = {
  BTC: '#F7931A',
  BCH: '#0AC18E',
  BNB: '#FBC132',
  BUSDBEP20: '#F0B90B',
  DASH: '#008DE4',
  DOGE: '#BA9F33',
  ETH: '#C7C7C6',
  LTC: '#345D9D',
  XMR: '#FF6600',
  XRP: '#23292F',
  TRX: '#EB0029',
  USDTERC20: '#26A17B',
  USDTTRC20: '#26A17B',
  USDCERC20: '#2675CA',
  USDC: '#2675CA',
  ZEC: '#E5AB24',
};

export const ErrorNumbers = {
  429: { title: 'You have exceeded the request limit', subTitle: 'Please try again after a few minuets' },
  404: { title: 'Order not found!', subTitle: 'Please check the url and try again' },
  999: { title: 'Payment has been expired!', subTitle: 'Please create another one' },
};

const StartDate = '2022-01-01';

export const GeneralSettings = {
  General: {
    langList: [
      'English',
      // 'Russian',
    ],
    langKeyName: 'i18nLang',
    userLang: localStorage.getItem('i18nLang') || 'English',
  },
  Analytics: {
    ChartStartDate: StartDate,
    ChartEndDate: moment(new Date()).format('YYYY-MM-DD'),
  },
  InvoiceTools: {
    TableResultsStartDate: moment(new Date(StartDate)).toISOString(),
    TableResultsEndDate: moment(new Date()).toISOString(),
  },
  Transaction: {
    TableResultsStartDate: moment(new Date(StartDate)).toISOString(),
    TableResultsEndDate: moment(new Date()).toISOString(),
  },
};
