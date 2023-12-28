import { ReactNode } from 'react';

export interface IGridSection {
  children: ReactNode;
}

export interface IUserList {
  first_name: string;
  last_name: string;
  email: string;
  status: string;
  date_joined: string;
  id: string;
}

export type UsersParams = {
  id: string;
};

export type UsersApiRequestOptions = {
  limit?: number;
  offset?: number;
  first_name__icontains?: string;
  last_name__icontains?: string;
  email__icontains?: string;
  status?: string;
  date_joined__gt?: string;
  date_joined__lt?: string;
};

export interface IFilterSession {
  limit?: number;
  offset?: number;
  firstName?: string;
  lastName?: string;
  email?: string;
  status?: string;
  dateJoinedGt?: string;
  dateJoinedLt?: string;
}

export interface IInputValue {
  first_name__icontains: string;
  last_name__icontains: string;
  email__icontains: string;
  status: string;
  date_joined__gt: string;
  date_joined__lt: string;
}

export interface IFilter {
  setInputValues: (values: {
    first_name__icontains: string;
    last_name__icontains: string;
    email__icontains: string;
    date_joined__gt: string;
    date_joined__lt: string;
    status: string;
  }) => void;
  inputValues: IInputValue;
  apply: () => void;
  isLoading: boolean;
  totalCount: number;
  closeFilter: () => void;
  datePickerState: any;
  setDatePickerState:(values: string[]) => void;
}
