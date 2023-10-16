import {INavItem} from '../../../../../libs/theme/ui/src/lib/sidebar/model';
import CogOutlineSvg from '@new-zion/assets/svg/cog-outline.svg';
import Account from '@new-zion/assets/svg/user-circle-outline.svg';

export const sidebarTop: Array<INavItem> = [
  {
    title: 'Home',
    icon: <CogOutlineSvg/>,
    path: '/'
  },
  {
    title: 'Transaction',
    icon: <Account/>,
    path: '/transaction'
  },
]
