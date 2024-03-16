export interface IListWallet {
  address: string,
  created_at: string,
  id: number,
  currency: string;
  shop_name: string;
  owner_email: string;
}

export interface IFilterSession {
  limit?: number,
  offset?: number,
  address?: string,
  status?: string,
  shop?: string | null,
}

export type Params = {
  limit?: number;
  offset?: number;
  address__icontains?: string;
  status?: string;
  shop?: string | null;
};

export interface IFilter {
  setInputValues: (values: {
    address__icontains: string,
    shop: string | null,
  }) => void,
  inputValues: {
    address__icontains: string,
    shop: string | null,
  }
  apply: () => void,
  isLoading: boolean,
  totalCount: number,
  closeFilter: () => void,
}
