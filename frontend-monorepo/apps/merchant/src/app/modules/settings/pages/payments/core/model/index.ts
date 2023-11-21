export interface ITableCommissionTableCell {
  active: boolean;
  auto_convert: boolean;
  commission_paid_by_user: boolean;
  currency_fee: string;
  currency_id: string;
  currency_name: string;
  currency_popular: string;
  currency_price: string;
  currency_stable: string;
  fee_paid_by_user: boolean;
  id: string;
}

export interface ISelectBoxCard {
  title: string;
  optionsSelect: Array<object>;
  callback: (event: string | number) => void;
  description: string;
  value: string;
  isLoading: boolean;
  tooltipText?: string;
}
