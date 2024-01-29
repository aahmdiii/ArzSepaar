import CashOutlineSvg from '@new-zion/assets/svg/BankNotes.svg';
import CogOutlineSvg from '@new-zion/assets/svg/cog-outline.svg';
import QueueListSvg from '@new-zion/assets/svg/QueueList.svg';
import BriefcaseSvg from '@new-zion/assets/svg/Briefcase.svg';
import ChartBarSvg from '@new-zion/assets/svg/chartBar.svg';
import Account from '@new-zion/assets/svg/user-circle-outline.svg';
import Start from '@new-zion/assets/svg/StartLinear.svg';
import Affiliate from '@new-zion/assets/svg/group.svg';
import Russia from '@new-zion/assets/svg/ru.svg';
import UnitedKingdom from '@new-zion/assets/svg/gb.svg';
import HelpIcon from '@new-zion/assets/svg/help.svg';
import { ILanguageSelect, INavItem } from '@merchant/core/models';

export const sidebarTop: Array<INavItem> = [
  {
    title: 'sidebar.start',
    icon: <Start />,
    path: '/',
  },
  {
    title: 'sidebar.wallet',
    icon: <CashOutlineSvg />,
    path: '/wallet',
  },
  {
    title: 'sidebar.paymentTools',
    icon: <BriefcaseSvg />,
    path: '/payment-tools/invoices',
  },
  {
    title: 'sidebar.transactions',
    icon: <QueueListSvg />,
    path: '/transactions/payments',
  },
  {
    title: 'sidebar.analytics',
    icon: <ChartBarSvg />,
    path: '/analytics/payment/line',
  },
  {
    title: 'sidebar.affiliate',
    icon: <Affiliate />,
    path: '/affiliate/start',
  },
];

export const sidebarBottom: Array<INavItem> = [
  {
    title: 'sidebar.settings',
    icon: <CogOutlineSvg />,
    path: '/settings/general',
  },
  {
    title: 'sidebar.account',
    icon: <Account />,
    path: '/account/general',
  },
  {
    title: 'Help',
    icon: <HelpIcon />,
    path: '/help',
  },
];

export const language: Array<ILanguageSelect> = [
  {
    title: 'English',
    value: 'en',
    icon: <UnitedKingdom />,
  },
  {
    title: 'Russia',
    value: 'ru',
    icon: <Russia />,
  },
];
