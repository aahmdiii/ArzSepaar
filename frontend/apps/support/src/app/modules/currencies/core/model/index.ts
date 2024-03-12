import {ReactNode} from 'react';

export interface IGridSection {
  children: ReactNode,
}

export interface ICurrencies {
  name: string,
  fee: number,
  id: string,
  network: string,
  price: string,
  created_at: string,
}

export interface IFilter {
  setInputValues: (values: {
    name__icontains: string,
    network__name__icontains: string,
  }) => void,
  inputValues: {
    name__icontains: string,
    network__name__icontains: string,
  }
  apply: () => void,
  isLoading: boolean,
  totalCount: number,
  closeFilter: () => void,
}

export interface IFilterSession {
  limit?: number,
  offset?: number,
  name?: string,
  network?: string,
}

