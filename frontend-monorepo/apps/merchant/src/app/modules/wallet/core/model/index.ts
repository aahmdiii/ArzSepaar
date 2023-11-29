export interface IWithdrawalData {
  address: string;
  amount: number;
  currency: {
    name: string;
    fee: number;
    price: number;
  };
  note: string;
}

export interface IConversionData {
  destination_currency: {
    name: string;
    price: string;
    fee: string;
  };
  amount: number;
  currency: {
    name: string;
    fee: number;
    price: number;
  };
}

export interface IAvailableCoin {
  balance: number;
  currency_name: string;
}

export interface IOptionItem {
  value?: string;
  label?: string;
}
