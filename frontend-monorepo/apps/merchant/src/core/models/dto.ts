
export interface IShopInformation {
  id: string,
  created_at: string,
  modified_at: string,
  name: string,
  active: boolean,
  default: boolean,
  webhook_url: string,
  underpaid_threshold: string,
  overpaid_threshold: string,
  auto_convert_currency: null,
  auto_convert: boolean
}

export interface IProfile {
  id: string,
  created_at: string,
  modified_at: string,
  name: string,
  membership: string | null,
  hmac_secret: string | null,
  active: boolean,
  default: boolean,
  webhook_url: string,
  underpaid_threshold: string,
  overpaid_threshold: string,
  auto_convert_currency_name: null | string,
  auto_convert_currency: null | string,
  auto_convert: boolean
}
