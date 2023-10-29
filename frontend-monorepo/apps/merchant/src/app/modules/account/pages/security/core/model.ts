import {ReactNode} from 'react';

export interface IRows {
  date: string,
  Ip: ReactNode,
  location: string,
  status: boolean,
  statusMessage: string | boolean
}

export interface ILatestSessionTableItem {
  created_at: string,
  id: string,
  ip_address: string,
  user: string,
};
export interface ILatestSessionTable {
  latestSessions: ILatestSessionTableItem[]
};
