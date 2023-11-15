export interface IWithdrawalData {
  address: string,
  amount: number,
  currency: {
    currency_name: string,
    currency_fee: number,
    currency_price: number,
  },
  note: string,
}

export interface IConversionData {
  destination_currency: {
    currency_name: string,
    currency_price: string,
  },
  amount: number,
  currency: {
    currency_name: string,
    currency_fee: number,
    currency_price: number,
  },
}

export interface IAvailableCoin {
  balance: number,
  currency_name: string
}

export interface IOptionItem {
  value?: string,
  label?: string
}
