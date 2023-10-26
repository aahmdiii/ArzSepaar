import {ReactNode} from 'react';

export interface IGridSection {
  children: ReactNode,
}

export interface IUserList {
  first_name: string,
  last_name: string,
  email: string,
  status: string,
  date_joined: string,
  id: number,
}


