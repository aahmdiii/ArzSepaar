import tether from '/assets/tether.svg';
import bitcoin from '/assets/btc.svg';
import tron from '/assets/trx.svg';
import bitcoinCash from '/assets/bch.svg';
import bNB from '/assets/bnb.svg';
import binanceUSD from '/assets/busd.svg';
import dash from '/assets/dash.svg';
import dogeCoin from '/assets/doge.svg';
import ethereum from '/assets/eth.svg';
import litecoin from '/assets/ltc.svg';
import monero from '/assets/xmr.svg';
import xrp from '/assets/xrp.svg';
import usdCoin from '/assets/usdc.svg';
import zcash from '/assets/zec.svg';
import ton from '/assets/toncoin.svg';
import dai from '/assets/dai.svg';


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
  USDTBEP20: {
    color: '#26A17B',
    img: tether,
  },
  DASH: {
    color: '#008DE4',
    img: dash,
  },
  DOGE: {
    color: '#BA9F33',
    img: dogeCoin,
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
    img: xrp,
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
    img: usdCoin,
  },
  USDCBEP20: {
    color: '#2675CA',
    img: usdCoin,
  },
  ZEC: {
    color: '#E5AB24',
    img: zcash,
  },
  DAIBEP20: {
    color: '#E5AB24',
    img: dai,
  },
  DAIERC20: {
    color: '#E5AB24',
    img: dai,
  },
  TON: {
    color: '#2675CA',
    img: ton,
  },
  USDTTEP74: {
    color: '#2675CA',
    img: tether,
  },
};

export default currencyInfo;
