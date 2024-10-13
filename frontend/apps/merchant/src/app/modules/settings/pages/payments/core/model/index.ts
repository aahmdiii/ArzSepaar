export interface ITableCommissionTableCell {
  active: boolean;
  auto_convert: boolean;
  commission_paid_by_user: boolean;
  coin_code: string;
  network_token_standard: string;
  fee: string;
  fiat: string;
  name: string;
  popular: string;
  price: string;
  stable: string;
  fee_paid_by_user: boolean;
  id: string
}

export interface ISelectBoxCard {
  title: string;
  optionsSelect: Array<object>;
  callback: (event: string | number) => void;
  description: string;
  value: string;
  isLoading: boolean;
  tooltipText?: string;
  disableChange: boolean;
}
