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
  id: number | string,
}


export type UsersParams = {
  id: string;
};

export type UsersApiRequestOptions = {
  limit?: number;
  offset?: number;
  first_name__icontains?: string,
  last_name__icontains?: string,
  email__icontains?: string,
  status?: number,
};

export interface IFilterSession {
  limit?: number,
  offset?: number,
  firstName?: string,
  lastName?: string,
  email?: string,
  status?: number,
}

export interface IFilter {
  setInputValues: (values: {
    first_name__icontains: string,
    last_name__icontains: string,
    email__icontains: string,
    status: number,
  }) => void,
  inputValues: {
    first_name__icontains: string,
    last_name__icontains: string,
    email__icontains: string,
    status: number,
  }
  apply: () => void,
  isLoading: boolean,
  totalCount: number,
  closeFilter: () => void,
}
