import { ReactNode } from 'react';

export interface IListSession {
  ip_address: string;
  created_at: string;
  id: string;
}

export interface IGridSection {
  children: ReactNode;
}

export interface IFilter {
  setInputValues: (values: {
    ip_address__icontains: string;
    user: string | null;
    created_at__gt: string;
    created_at__lt: string;
  }) => void;
  inputValues: {
    ip_address__icontains: string;
    user: string | null;
    created_at__gt: string;
    created_at__lt: string;
  };
  apply: () => void;
  isLoading: boolean;
  totalCount: number;
  closeFilter: () => void;
  datePickerState: any;
  setDatePickerState:(values: string[]) => void;
}

export type ApiRequestOptions = {
  limit?: number;
  offset?: number;
  ip_address__icontains?: string;
  user?: string | null;
  created_at__gt?: string;
  created_at__lt?: string;
};
