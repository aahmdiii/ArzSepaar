import {INavItem} from '../../../../../libs/theme/ui/src/lib/sidebar/model';
import Account from '@new-zion/assets/svg/user-circle-outline.svg';
import ShopSvg from '@new-zion/assets/svg/shop.svg';
import User from '@new-zion/assets/svg/group.svg';

export const sidebarTop: Array<INavItem> = [
  {
    title: 'User',
    icon: <User/>,
    path: '/'
  },
  {
    title: 'Shops',
    icon: <ShopSvg/>,
    path: '/shops'
  },
  {
    title: 'Transaction',
    icon: <Account/>,
    path: '/transaction'
  },
]
