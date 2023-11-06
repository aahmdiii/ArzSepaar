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

