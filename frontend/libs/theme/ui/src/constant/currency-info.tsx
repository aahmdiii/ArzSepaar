// @ts-ignore
import tether from '@new-arzsepaar/assets/svg/usdt.svg?url';
// @ts-ignore
import bitcoin from '@new-arzsepaar/assets/svg/btc.svg?url';
// @ts-ignore
import tron from '@new-arzsepaar/assets/svg/trx.svg?url';
// @ts-ignore
import bitcoinCash from '@new-arzsepaar/assets/svg/bch.svg?url';
// @ts-ignore
import bNB from '@new-arzsepaar/assets/svg/bnb.svg?url';
// @ts-ignore
import binanceUSD from '@new-arzsepaar/assets/svg/busd.svg?url';
// @ts-ignore
import dash from '@new-arzsepaar/assets/svg/dash.svg?url';
// @ts-ignore
import dogecoin from '@new-arzsepaar/assets/svg/doge.svg?url';
// @ts-ignore
import ethereum from '@new-arzsepaar/assets/svg/eth.svg?url';
// @ts-ignore
import litecoin from '@new-arzsepaar/assets/svg/ltc.svg?url';
// @ts-ignore
import monero from '@new-arzsepaar/assets/svg/xmr.svg?url';
// @ts-ignore
import xRP from '@new-arzsepaar/assets/svg/xrp.svg?url';
// @ts-ignore
import uSDCoin from '@new-arzsepaar/assets/svg/usdc.svg?url';
// @ts-ignore
import zcash from '@new-arzsepaar/assets/svg/zec.svg?url';
// @ts-ignore
import ton from '@new-arzsepaar/assets/svg/toncoin.svg?url';

interface CoinInfo {
  color: string;
  img: string;
}

const currencyInfo: Record<string, CoinInfo> = {
  BTC: {
    color: '#F7931A',
    img: bitcoin,
  },
  BCH: {
    color: '#0AC18E',
    img: bitcoinCash,
  },
  BNB: {
    color: '#FBC132',
    img: bNB,
  },
  BUSDBEP20: {
    color: '#F0B90B',
    img: binanceUSD,
  },
  DASH: {
    color: '#008DE4',
    img: dash,
  },
  DOGE: {
    color: '#BA9F33',
    img: dogecoin,
  },
  ETH: {
    color: '#C7C7C6',
    img: ethereum,
  },
  LTC: {
    color: '#345D9D',
    img: litecoin,
  },
  XMR: {
    color: '#FF6600',
    img: monero,
  },
  XRP: {
    color: '#23292F',
    img: xRP,
  },
  TRX: {
    color: '#EB0029',
    img: tron,
  },
  USDTERC20: {
    color: '#26A17B',
    img: tether,
  },
  'USDTTRC20': {
    color: '#26A17B',
    img: tether,
  },
  USDCERC20: {
    color: '#2675CA',
    img: uSDCoin,
  },
  ZEC: {
    color: '#E5AB24',
    img: zcash,
  },
  TON: {
    color: '#2675CA',
    img: ton,
  },
};

export default currencyInfo;
