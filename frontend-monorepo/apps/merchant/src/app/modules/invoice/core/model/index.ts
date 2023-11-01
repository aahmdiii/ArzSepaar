export interface IInvoiceListDto {
  amount: string,
  commission_paid_by_user: null | string,
  created_at: string,
  currency_name: string,
  fee_paid_by_user: null | string,
  fixed_rate: boolean,
  id: string,
  modified_at: string,
  order_description: null | string,
  order_id: string | null
  reference: string,
  standard_amount: string,
  [key: string]: string | null | boolean;
}

export interface IResponse {
  results: IInvoiceListDto[]
}

export type Generate = {
  id: string | undefined,
  payload: any
}
