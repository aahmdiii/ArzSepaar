import BtcIcon from '@new-zion/assets/svg/btc.svg';
import EthIcon from '@new-zion/assets/svg/eth.svg';
import {ReactNode} from 'react';
import {IHeaderCell} from '@merchant/core/models/TableModel';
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
  currency_name: string,
  icon:  ReactNode,
  balance: string
}


export const rows:IIDetailTable[] = [
  {
    currency_name: 'BTC',
    icon: <BtcIcon />,
    balance: '0'
  },
  {
    currency_name: 'Eth',
    icon: <EthIcon />,
    balance: '0'
  }
];
