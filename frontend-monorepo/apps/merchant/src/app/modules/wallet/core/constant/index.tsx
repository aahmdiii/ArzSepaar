import BtcIcon from '@new-zion/assets/svg/btc.svg';
import EthIcon from '@new-zion/assets/svg/eth.svg';
import {ReactNode} from 'react';

export interface IHeaderCell {
  id: string;
  label: string;
  textAlign: string,
}

export const headerTable:IHeaderCell[] = [
  {
    id: '1',
    label: 'global.headerCurrency',
    textAlign: 'left',
  },
  {
    id: '2',
    label: 'global.sum',
    textAlign: 'right',
  }
];

export interface IIDetailTable {
  currency: string,
  icon:  ReactNode,
  sum: string
}


export const rows:IIDetailTable[] = [
  {
    currency: 'BTC',
    icon: <BtcIcon />,
    sum: '10'
  },
  {
    currency: 'Eth',
    icon: <EthIcon />,
    sum: '10'
  }
];
