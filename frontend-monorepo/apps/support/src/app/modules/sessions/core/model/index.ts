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
    ip_address__icontains: string,
    user: string | null,

  }) => void,
  inputValues: {
    ip_address__icontains: string,
    user: string | null,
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
  user?: string | null,
}

