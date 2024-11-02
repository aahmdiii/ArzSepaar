export interface IWithdrawalData {
  address: string;
  amount: number;
  currency: {
    name: string;
    fee: number;
    price: number;
    coin_code: string;
    network_token_standard: string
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

export interface IWalletAddress {
  address: string,
  created_at: string,
  currency: string,
  id: string,
  modified_at: string,
  shop: string,
  status: string
}
