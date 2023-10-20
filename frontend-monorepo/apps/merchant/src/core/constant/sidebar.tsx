import {ILanguageSelect, INavItem} from '../../../../../libs/theme/ui/src/lib/sidebar/model';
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
export const sidebarTop: Array<INavItem> = [
  {
    title: 'sidebar.start',
    icon: <Start/>,
    path: '/'
  },
  {
    title: 'sidebar.wallet',
    icon: <CashOutlineSvg/>,
    path: '/wallet'
  },
  {
    title: 'sidebar.invoiceTools',
    icon: <BriefcaseSvg/>,
    path: '/invoice-tools/invoice'
  },
  {
    title: 'sidebar.transactions',
    icon: <QueueListSvg/>,
    path: '/transactions'
  },
  {
    title: 'sidebar.analytics',
    icon: <ChartBarSvg/>,
    path: '/analytics'
  },
  {
    title: 'sidebar.affiliate',
    icon: <Affiliate/>,
    path: '/affiliate'
  }
]

export const sidebarBottom: Array<INavItem> = [
  {
    title: 'sidebar.settings',
    icon: <CogOutlineSvg/>,
    path: '/settings'
  },
  {
    title: 'sidebar.account',
    icon: <Account/>,
    path: '/account'
  },
]

export const language: Array<ILanguageSelect> = [
  {
    title: 'English',
    value: 'en',
    icon: <UnitedKingdom/>
  },
  {
    title: 'Russia',
    value: 'ru',
    icon: <Russia/>
  }
]
