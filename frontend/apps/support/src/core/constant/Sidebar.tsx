import { INavItem } from '../../../../../libs/theme/ui/src/lib/sidebar/core/model/model';
import Transaction from '/assets/QueueList.svg';
import ShopSvg from '/assets/shop.svg';
import Currencies from '/assets/BankNotes.svg';
import User from '/assets/group.svg';
import Session from '/assets/black-clock.svg';
import Request from '/assets/inbox-arrow-down.svg';
import wallet from '/assets/wallet.svg';
import Ip from '/assets/ips.svg';
import dashboard from '/assets/dashboard.svg';
import Account from '/assets/user-circle-outline.svg';

export const sidebarTop: Array<INavItem> = [
  {
    title: 'Dashboard',
    icon: dashboard,
    path: '/',
  },
  {
    title: 'Users',
    icon: User,
    path: '/users',
  },
  {
    title: 'Shops',
    icon: ShopSvg,
    path: '/shops',
  },
  {
    title: 'Blockchain transactions',
    icon: Transaction,
    path: '/blockchain-transactions',
  },
  {
    title: 'Transactions',
    icon: Request,
    path: '/transactions',
  },
  {
    title: 'Currencies',
    icon: Currencies,
    path: '/currencies',
  },
  {
    title: 'Sessions',
    icon: Session,
    path: '/sessions',
  },
  {
    title: 'Wallets',
    icon: wallet,
    path: '/wallets',
  },
  {
    title: 'Ips',
    icon: Ip,
    path: '/ips',
  },
];

export const sidebarBottom: Array<INavItem> = [
  {
    title: 'Account',
    icon: Account,
    path: '/account',
  }
];
