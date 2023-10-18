import {INavItem} from '../../../../../libs/theme/ui/src/lib/sidebar/model';
import Account from '@new-zion/assets/svg/user-circle-outline.svg';
import User from '@new-zion/assets/svg/group.svg';

export const sidebarTop: Array<INavItem> = [
  {
    title: 'User',
    icon: <User/>,
    path: '/'
  },
  {
    title: 'Transaction',
    icon: <Account/>,
    path: '/transaction'
  },
]
