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


export type UsersParams = {
  id: string;
};

export type UsersApiRequestOptions = {
  limit?: number;
  offset?: number;
};
