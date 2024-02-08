import { IShopCurrency } from '@checkout/core/models';

export interface IDonation {
  id: string;
  shop_name: string;
  shop_active: boolean;
  shop_currencies: IShopCurrency[];
  slug: string;
  require_email: boolean;
  show_email: boolean;
  require_phone: boolean;
  show_phone: boolean;
  require_name: boolean;
  show_name: boolean;
  require_social_link: boolean;
  show_social_link: boolean;
}

export interface IDonationDtoOut {
  currency: string;
  donation_name: string;
  donation_email: string;
  donation_phone: string;
  donation_social_link: string;
  amount: number | string;
}
