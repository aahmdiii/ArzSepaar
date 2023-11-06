export interface IListWallet {
  address: string,
  status: number,
  created_at: string,
  id: number,
}

export interface IFilterSession {
  limit?: number,
  offset?: number,
  address?: string,
  status?: string,
}

export interface IFilter {
  setInputValues: (values: {
    status: string,
    address__icontains: string,
  }) => void,
  inputValues: {
    status: string,
    address__icontains: string,
  }
  apply: () => void,
  isLoading: boolean,
  totalCount: number,
  closeFilter: () => void,
}
