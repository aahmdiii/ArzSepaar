import {ReactNode} from 'react';

export interface IListSession {
  ip_address: string,
  created_at: string,
  id: string,
}

export interface IGridSection {
  children: ReactNode,
}

export interface IFilter {
  setInputValues: (values: {
    ip_address: string
  }) => void,
  inputValues: {
    ip_address: string,
  }
  apply: () => void,
  isLoading: boolean,
  totalCount: number,
  closeFilter: () => void,
}

export interface IFilterSession {
  limit?: number,
  offset?: number,
  ipAddress?: string,
}

