import Tether from '@new-zion/assets/svg/usdt.svg';
import Bitcoin from '@new-zion/assets/svg/btc.svg';
import Tron from '@new-zion/assets/svg/trx.svg';
import BitcoinCash from '@new-zion/assets/svg/bch.svg';
import BNB from '@new-zion/assets/svg/bnb.svg';
import BinanceUSD from '@new-zion/assets/svg/busd.svg';
import Dash from '@new-zion/assets/svg/dash.svg';
import Dogecoin from '@new-zion/assets/svg/doge.svg';
import Ethereum from '@new-zion/assets/svg/eth.svg';
import Litecoin from '@new-zion/assets/svg/ltc.svg';
import Monero from '@new-zion/assets/svg/xmr.svg';
import XRP from '@new-zion/assets/svg/xrp.svg';
import USDCoin from '@new-zion/assets/svg/usdc.svg';
import Zcash from '@new-zion/assets/svg/zec.svg';
import Ton from '@new-zion/assets/svg/toncoin.svg';

interface CoinInfo {
  color: string;
  img: JSX.Element;
}

const currencyInfo: Record<string, CoinInfo> = {
  BTC: {
    color: '#F7931A',
    img: <Bitcoin />,
  },
  BCH: {
    color: '#0AC18E',
    img: <BitcoinCash />,
  },
  BNB: {
    color: '#FBC132',
    img: <BNB />,
  },
  BUSDBEP20: {
    color: '#F0B90B',
    img: <BinanceUSD />,
  },
  DASH: {
    color: '#008DE4',
    img: <Dash />,
  },
  DOGE: {
    color: '#BA9F33',
    img: <Dogecoin />,
  },
  ETH: {
    color: '#C7C7C6',
    img: <Ethereum />,
  },
  LTC: {
    color: '#345D9D',
    img: <Litecoin />,
  },
  XMR: {
    color: '#FF6600',
    img: <Monero />,
  },
  XRP: {
    color: '#23292F',
    img: <XRP />,
  },
  TRX: {
    color: '#EB0029',
    img: <Tron />,
  },
  USDTERC20: {
    color: '#26A17B',
    img: <Tether />,
  },
  'USDTTRC20': {
    color: '#26A17B',
    img: <Tether />,
  },
  USDCERC20: {
    color: '#2675CA',
    img: <USDCoin />,
  },
  ZEC: {
    color: '#E5AB24',
    img: <Zcash />,
  },
  TON: {
    color: '#2675CA',
    img: <Ton />,
  },
};

export default currencyInfo;
