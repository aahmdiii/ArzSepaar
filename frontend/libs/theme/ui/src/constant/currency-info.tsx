// @ts-ignore
import Tether from '@new-zion/assets/png/tether.png';
// @ts-ignore
import Bitcoin from '@new-zion/assets/png/bitcoin.png';
// @ts-ignore
import Tron from '@new-zion/assets/png/tron.png';
// @ts-ignore
import BitcoinCash from '@new-zion/assets/png/bitcoin_cash.png';
// @ts-ignore
import BNB from '@new-zion/assets/png/bnb.png';
// @ts-ignore
import BinanceUSD from '@new-zion/assets/png/busd.png';
// @ts-ignore
import Dash from '@new-zion/assets/png/dash.png';
// @ts-ignore
import Dogecoin from '@new-zion/assets/png/dogecoin.png';
// @ts-ignore
import Ethereum from '@new-zion/assets/png/ethereum.png';
// @ts-ignore
import Litecoin from '@new-zion/assets/png/litecoin.png';
// @ts-ignore
import Monero from '@new-zion/assets/png/monero.png';
// @ts-ignore
import XRP from '@new-zion/assets/png/xrp.png';
// @ts-ignore
import USDCoin from '@new-zion/assets/png/usdcoin.png';
// @ts-ignore
import Zcash from '@new-zion/assets/png/zcash.png';

interface CoinInfo {
  color: string;
  img: string;
}

const currencyInfo: Record<string, CoinInfo> = {
  BTC: {
    color: '#F7931A',
    img: Bitcoin,
  },
  BCH: {
    color: '#0AC18E',
    img: BitcoinCash,
  },
  BNB: {
    color: '#FBC132',
    img: BNB,
  },
  BUSDBEP20: {
    color: '#F0B90B',
    img: BinanceUSD,
  },
  DASH: {
    color: '#008DE4',
    img: Dash,
  },
  DOGE: {
    color: '#BA9F33',
    img: Dogecoin,
  },
  ETH: {
    color: '#C7C7C6',
    img: Ethereum,
  },
  LTC: {
    color: '#345D9D',
    img: Litecoin,
  },
  XMR: {
    color: '#FF6600',
    img: Monero,
  },
  XRP: {
    color: '#23292F',
    img: XRP,
  },
  TRX: {
    color: '#EB0029',
    img: Tron,
  },
  USDTERC20: {
    color: '#26A17B',
    img: Tether,
  },
  'USDTTRC20': {
    color: '#26A17B',
    img: Tether,
  },
  USDCERC20: {
    color: '#2675CA',
    img: USDCoin,
  },
  ZEC: {
    color: '#E5AB24',
    img: Zcash,
  },
};

export default currencyInfo;
