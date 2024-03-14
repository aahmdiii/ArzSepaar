// @ts-ignore
import Tether from '@new-zion/assets/svg/usdt.svg?url';
// @ts-ignore
import Bitcoin from '@new-zion/assets/svg/btc.svg?url';
// @ts-ignore
import Tron from '@new-zion/assets/svg/trx.svg?url';
// @ts-ignore
import BitcoinCash from '@new-zion/assets/svg/bch.svg?url';
// @ts-ignore
import BNB from '@new-zion/assets/svg/bnb.svg?url';
// @ts-ignore
import BinanceUSD from '@new-zion/assets/svg/busd.svg?url';
// @ts-ignore
import Dash from '@new-zion/assets/svg/dash.svg?url';
// @ts-ignore
import Dogecoin from '@new-zion/assets/svg/doge.svg?url';
// @ts-ignore
import Ethereum from '@new-zion/assets/svg/eth.svg?url';
// @ts-ignore
import Litecoin from '@new-zion/assets/svg/ltc.svg?url';
// @ts-ignore
import Monero from '@new-zion/assets/svg/xmr.svg?url';
// @ts-ignore
import XRP from '@new-zion/assets/svg/xrp.svg?url';
// @ts-ignore
import USDCoin from '@new-zion/assets/svg/usdc.svg?url';
// @ts-ignore
import Zcash from '@new-zion/assets/svg/zec.svg?url';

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
