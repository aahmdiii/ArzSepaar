import { IPos, IPosDtoOut } from '@checkout/app/modules/pos/core/model';

export const initialPos: IPos = {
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
  shop: '',
  slug: '',
};

export const posDtoOut: IPosDtoOut = {
  currency: '',
  amount: 0,
};
