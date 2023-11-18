import { IDonation, IDonationDtoOut } from '@checkout/app/modules/donation/core/model';

export const initialDonation: IDonation = {
  id: '',
  shop_name: '',
  shop_active: true,
  shop_currencies: [
    {
      currency_id: '',
      coin_name: '',
      currency_name: '',
      name: '',
      currency_popular: 'True',
      currency_stable: 'True',
    },
  ],
  slug: '',
  require_email: false,
  show_email: false,
  require_phone: false,
  show_phone: false,
  require_name: false,
  show_name: false,
  require_social_link: false,
  show_social_link: false,
};

export const donationDtoOut: IDonationDtoOut = {
  currency: '',
  donation_name: '',
  donation_email: '',
  donation_phone: '',
  donation_social_link: '',
  amount: 0,
};
