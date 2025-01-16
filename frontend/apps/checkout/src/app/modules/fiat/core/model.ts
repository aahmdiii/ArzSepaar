export type FiatPaymentParam={
  id:string
}

export type CreateFiatPayment= FiatPaymentParam &  {
  payload: any
}

export type offersType = {
  amount_to: string
  fee: string
  inverted_rate: string
  method: string
  method_name: string
  rate: string
}

export type offersProviderType = {
  amount_from: string
  amount_to: string
  fee: string
  inverted_rate: string
  offers: offersType[]
  provider_code: string
  rate: string
}

export type fiatPaymentsType = {
  amount: string
  commission: string
  commission_paid_by_user: boolean
  country: string
  created_at: string
  currency: string
  destination_coin_code: string
  destination_coin_is_native: boolean
  destination_currency: string
  destination_network_name: string
  destination_network_token_standard: string
  external_order_id: string
  external_redirect_url: string
  fee: string
  fee_paid_by_user: boolean
  fixed_rate: boolean
  id: string
  modified_at: string
  offers: offersProviderType[]
  order_description: string
  order_id: string
  payment_method: string
  preliminary_reference: string
  provider: string
  rate: string
  reference: string
  state?: string
  status: string
}