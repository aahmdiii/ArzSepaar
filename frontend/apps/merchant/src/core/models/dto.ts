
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

export interface IMembership {
  affiliate_programs: string,
  created_at: string,
  id: string,
  modified_at: string,
  shop: string,
  analytics: string,
  payments_tools: string,
  shop_settings: string,
  transactions: string,
  wallet: string,
  user: string,
}

export interface IProfile {
  id: string,
  created_at: string,
  modified_at: string,
  name: string,
  membership: IMembership | null,
  hmac_secret: string | null,
  active: boolean,
  default: boolean,
  webhook_url: string,
  underpaid_threshold: string,
  overpaid_threshold: string,
  auto_convert_currency_name: null | string,
  auto_convert_currency: null | string,
  auto_convert: boolean,
  popular_enabled: boolean,
  stable_enabled: boolean,
  other_enabled: boolean
  timezone: string
}
