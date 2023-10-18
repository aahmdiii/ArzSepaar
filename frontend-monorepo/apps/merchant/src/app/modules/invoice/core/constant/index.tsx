import BtcIcon from '@new-zion/assets/svg/btc.svg';
import EthIcon from '@new-zion/assets/svg/eth.svg';
import React from 'react';

export interface IHeaderCell {
  id: string;
  label: string;
  textAlign: string,
}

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

export const rows = [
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
