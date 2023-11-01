import {ReactNode} from 'react';

export interface IGridSection {
  children: ReactNode,
}

export interface ICurrencies {
  name: string,
  fee: number,
  disable: string,
  id: string,
  network: string,
  price: string,
}


