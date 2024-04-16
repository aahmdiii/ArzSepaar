import cashOutlineSvg from '/assets/BankNotes.svg';
import cogOutlineSvg from '/assets/cog-outline.svg';
import queueListSvg from '/assets/QueueList.svg';
import briefcaseSvg from '/assets/Briefcase.svg';
import chartBarSvg from '/assets/chartBar.svg';
import account from '/assets/user-circle-outline.svg';
import affiliate from '/assets/group.svg';
import russia from '/assets/ru.svg';
import unitedKingdom from '/assets/gb.svg';
import helpIcon from '/assets/help.svg';
import startIconActive from '/assets/StartLinear.svg';
import { ILanguageSelect, INavItem } from '@merchant/core/models';

export const sidebarTop: Array<INavItem> = [
  {
    title: 'sidebar.start',
    icon: startIconActive,
    path: '/',
  },
  {
    title: 'sidebar.wallet',
    icon: cashOutlineSvg,
    path: '/wallet',
  },
  {
    title: 'sidebar.paymentTools',
    icon: briefcaseSvg,
    path: '/payment-tools',
  },
  {
    title: 'sidebar.transactions',
    icon: queueListSvg,
    path: '/transactions',
  },
  {
    title: 'sidebar.analytics',
    icon: chartBarSvg,
    path: '/analytics',
  },
  {
    title: 'sidebar.affiliate',
    icon: affiliate,
    path: '/affiliate',
  },
];

export const sidebarBottom: Array<INavItem> = [
  {
    title: 'sidebar.settings',
    icon: cogOutlineSvg,
    path: '/settings',
  },
  {
    title: 'sidebar.account',
    icon: account,
    path: '/account',
  },
  {
    title: 'help.title',
    icon: helpIcon,
    path: '/help',
  },
];

export const language: Array<ILanguageSelect> = [
  {
    title: 'English',
    value: 'en',
    icon:  unitedKingdom,
  },
  {
    title: 'Russia',
    value: 'ru',
    icon: russia,
  },
];
