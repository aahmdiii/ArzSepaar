import {ReactNode} from 'react';

export interface IListSession {
  ip_address: string,
  created_at: string,
  id: string,
}

export interface IGridSection {
  children: ReactNode,
}
