export interface IListIPs {
  address: string,
  created_at: string,
  status: number,
  id: number | string,
}

export interface IFilterSession {
  limit?: number,
  offset?: number,
  address?: string,
  status?: string,
  shop?: string | null,
}

export interface IFilter {
  setInputValues: (values: {
    status: string,
    address__icontains: string,
    shop: string | null,
  }) => void,
  inputValues: {
    status: string,
    address__icontains: string,
    shop: string | null,
  }
  apply: () => void,
  isLoading: boolean,
  totalCount: number,
  closeFilter: () => void,
}

