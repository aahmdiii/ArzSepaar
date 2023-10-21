import {ReactNode} from 'react';

export interface IRows {
  date: string,
  Ip: ReactNode,
  location: string,
  status: boolean,
  statusMessage: string | boolean
}
