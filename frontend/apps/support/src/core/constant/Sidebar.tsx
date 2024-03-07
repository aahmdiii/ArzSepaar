import { INavItem } from '../../../../../libs/theme/ui/src/lib/sidebar/core/model/model';
import Transaction from '@new-zion/assets/svg/QueueList.svg';
import ShopSvg from '@new-zion/assets/svg/shop.svg';
import Currencies from '@new-zion/assets/svg/BankNotes.svg';
import User from '@new-zion/assets/svg/group.svg';
import Session from '@new-zion/assets/svg/black-clock.svg';
import Request from '@new-zion/assets/svg/inbox-arrow-down.svg';
import Wallet from '@new-zion/assets/svg/wallet.svg';
import Ip from '@new-zion/assets/svg/ips.svg';
import Dashboard from '@new-zion/assets/svg/dashboard.svg';
import Account from '@new-zion/assets/svg/user-circle-outline.svg';

export const sidebarTop: Array<INavItem> = [
  {
    title: 'Dashboard',
    icon: <Dashboard />,
    path: '/',
  },
  {
    title: 'Users',
    icon: <User />,
    path: '/users',
  },
  {
    title: 'Shops',
    icon: <ShopSvg />,
    path: '/shops',
  },
  {
    title: 'Blockchain transactions',
    icon: <Transaction />,
    path: '/blockchain-transactions',
  },
  {
    title: 'Transactions',
    icon: <Request />,
    path: '/transactions',
  },
  {
    title: 'Currencies',
    icon: <Currencies />,
    path: '/currencies',
  },
  {
    title: 'Sessions',
    icon: <Session />,
    path: '/sessions',
  },
  {
    title: 'Wallets',
    icon: <Wallet />,
    path: '/wallets',
  },
  {
    title: 'Ips',
    icon: <Ip />,
    path: '/ips',
  },
];

export const sidebarBottom: Array<INavItem> = [
  {
    title: 'Account',
    icon: <Account />,
    path: '/account',
  }
];
