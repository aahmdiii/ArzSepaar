export interface IDataPercentage {
  currency_name: string;
  amount: number;
  percentage: number;
  coin_code: string;
  network_token_standard: string
  coin_is_native ?:boolean;
}
