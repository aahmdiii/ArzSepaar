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
    permissionField: 'dashboard',
    path: '/',
  },
  {
    title: 'Users',
    icon: User,
    permissionField: 'users',
    path: '/users',
  },
  {
    title: 'Shops',
    icon: ShopSvg,
    permissionField: 'shops',
    path: '/shops',
  },
  {
    title: 'Blockchain transactions',
    icon: Transaction,
    permissionField: 'blockchain_txs',
    path: '/blockchain-transactions',
  },
  {
    title: 'Transactions',
    icon: Request,
    permissionField: 'txs',
    path: '/transactions',
  },
  {
    title: 'Currencies',
    icon: Currencies,
    permissionField: 'currencies',
    path: '/currencies',
  },
  {
    title: 'Sessions',
    icon: Session,
    permissionField: 'sessions',
    path: '/sessions',
  },
  {
    title: 'Wallets',
    icon: wallet,
    permissionField: 'wallets',
    path: '/wallets',
  },
  {
    title: 'Ips',
    icon: Ip,
    permissionField: 'ips',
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
