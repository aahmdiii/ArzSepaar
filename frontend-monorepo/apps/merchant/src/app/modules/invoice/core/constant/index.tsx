import { IHeaderCell } from '@merchant/src/core/models/TableModel';
import BtcIcon from '@new-zion/assets/svg/btc.svg';
import EthIcon from '@new-zion/assets/svg/eth.svg';
import React, {ReactNode} from 'react';

export const headerTable:IHeaderCell[] = [
  {
    id: '1',
    label: 'global.reference',
    textAlign: 'center',
  },
  {
    id: '2',
    label: 'global.orderId',
    textAlign: 'center',
  },
  {
    id: '3',
    label: 'global.amount',
    textAlign: 'center',
  },
  {
    id: '4',
    label: 'global.invoiceLink',
    textAlign: 'center',
  },
  {
    id: '5',
    label: 'global.createdAt',
    textAlign: 'center',
  },
  {
    id: '6',
    label: 'global.action',
    textAlign: 'center',
  },
];

export interface IRows {
  currency: string,
  icon: ReactNode,
  sum: string | number
}
export const rows:IRows[] = [
  {
    currency: 'BTC',
    icon: <BtcIcon />,
    sum: '10'
  },
  {
    currency: 'Eth',
    icon: <EthIcon />,
    sum: '10'
  },
];

export const selectOptions = [
  {
    label: 'currency',
    value: 'currency1'
  },
  {
    label: 'currency',
    value: 'name'
  },
]

export interface IListTabsItem {
  label: string,
  value: string,
  isDisable: boolean,
}

export const listTabsItem:IListTabsItem[] = [
  {
    label: 'Invoice Links',
    value: 'invoice',
    isDisable: false,
  },
  {
    label: 'Donations',
    value: 'donations',
    isDisable: true,
  },
  {
    label: 'Subscriptions',
    value: 'subscriptions',
    isDisable: false,
  },
  {
    label: 'POS Terminal link',
    value: 'pos-terminal',
    isDisable: false,
  },
  {
    label: 'Mass Payouts',
    value: 'mass-payouts',
    isDisable: false,
  },
];
