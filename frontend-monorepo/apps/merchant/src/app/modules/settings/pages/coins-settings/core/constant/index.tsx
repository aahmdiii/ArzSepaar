import BNBIcon from '@new-zion/assets/svg/bnb.svg';
import {ICurrencyCard} from '@merchant/app/modules/settings/pages/coins-settings/core/model';

export const currencyList: ICurrencyCard[] = [
  {
    currencyName: 'BNB',
    currencyIcon: <BNBIcon />,
    activeCoin: true
  },
  {
    currencyName: 'BNB',
    currencyIcon: <BNBIcon />,
    activeCoin: false
  }
]
