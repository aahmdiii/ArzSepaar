import { IListTabsItem } from '@merchant/core/models';
import { IHeaderCell } from '@merchant/core/models/TableModel';
import Box from '@mui/material/Box';
import BlackLeftTop from '@new-zion/assets/png/black_left_top.png';
import Coin from '@new-zion/assets/png/coin.png';
import BlackLeftBottom from '@new-zion/assets/png/black_left_bottom.png';
import WalletB from '@new-zion/assets/png/walletB.png';
import BlackRightTop from '@new-zion/assets/svg/black_top_right.svg?url';
import BlackRightBottom from '@new-zion/assets/png/black-right-bottom.png';
import BlackBig from '@new-zion/assets/png/black_big.png';
import BlackNormal from '@new-zion/assets/png/black_normal.png';
import BlackSmall from '@new-zion/assets/png/black_small.png';
import leftMask from '@new-zion/assets/png/left_mask.png';
import middleMask from '@new-zion/assets/png/middle_mask.png';
import rightMask from '@new-zion/assets/png/right_mask.png';

export const maskCard = [
  {
    title: 'affiliate.start.zionHero',
    description: 'affiliate.start.earnWithEveryTransaction',
    big: (
      <Box position={'absolute'} left={5} top={10}>
        <img src={BlackBig} alt={'circle'} />
      </Box>
    ),
    normal: (
      <Box position={'absolute'} right={100} bottom={-10} sx={{opacity: '0.4'}}>
        <img src={BlackNormal} alt={'circle'} />
      </Box>
    ),
    small: (
      <Box position={'absolute'} right={5} top={3}>
        <img src={BlackSmall} alt={'circle'} />
      </Box>
    ),
    mask: (
      <Box marginRight="20px">
        <img src={leftMask} alt={'circle'} />
      </Box>
    )
  },
  {
    title: 'affiliate.start.salesHero',
    description: 'affiliate.start.earnUpTo20',
    big: (
      <Box position={'absolute'} right={0} bottom={0} top={100}>
        <img src={BlackBig} alt={'circle'} />
      </Box>
    ),
    normal: (
      <Box position={'absolute'} left={5} top={50}>
        <img src={BlackNormal} alt={'circle'} />
      </Box>
    ),
    small: (
      <Box position={'absolute'} left={60} top={10}>
        <img src={BlackSmall} alt={'circle'} />
      </Box>
    ),
    mask: (
      <Box marginRight="20px" display="flex" marginTop="-18px">
        <img width="160px" height="155px" src={middleMask} alt={'circle'} />
      </Box>
    )
  },
  {
    title: 'affiliate.start.affiliateHero',
    description: 'affiliate.start.earnMoneyFrom',
    big: (
      <Box position={'absolute'} right={75} top={0}>
        <img src={BlackBig} alt={'circle'} />
      </Box>
    ),
    normal: (
      <Box position={'absolute'} left={30} top={50}>
        <img src={BlackNormal} alt={'circle'} />
      </Box>
    ),
    small: (
      <Box position={'absolute'} right={0} bottom={0}>
        <img src={BlackSmall} alt={'circle'} />
      </Box>
    ),
    mask: (
      <Box marginRight="20px">
        <img src={rightMask} alt={'circle'} />
      </Box>
    )
  }
]

export const listTabsItemAffiliate: IListTabsItem[] = [
  {
    label: 'sidebar.start',
    value: '',
    isDisable: false,
  },
  {
    label: 'tabs.dashboard',
    value: 'dashboard',
    isDisable: false,
  },
  {
    label: 'tabs.referralLink',
    value: 'referral-links',
    isDisable: false,
  },
];

export const shapeImage = [
  {
    left: 90,
    top: 50,
    path: BlackLeftTop,
  },
  {
    left: 5,
    top: 90,
    path: Coin,
  },
  {
    left: 40,
    bottom: 20,
    path: BlackLeftBottom,
  },
  {
    right:60,
    top:75,
    path: WalletB
  },
  {
    right:0,
    top:0,
    path: BlackRightTop
  },
  {
    right:90,
    bottom: 85,
    path: BlackRightBottom
  },
];
export const headerTableReferral: IHeaderCell[] = [
  {
    id: '1',
    label: 'donation.name',
    textAlign: 'center',
  },
  {
    id: '2',
    label: 'affiliate.referralLink.page',
    textAlign: 'center',
  },
  {
    id: '3',
    label: 'donation.link',
    textAlign: 'center',
  },
  {
    id: '4',
    label: 'affiliate.referralLink.earnings',
    textAlign: 'center',
  },
  {
    id: '5',
    label: 'global.action',
    textAlign: 'center',
  },
];
export const headerTableReferralMobile: IHeaderCell[] = [
  {
    id: 'name',
    label: 'donation.name',
    textAlign: 'center',
  },
  {
    id: '2',
    label: 'affiliate.referralLink.page',
    textAlign: 'center',
  },
  {
    id: '5',
    label: 'global.action',
    textAlign: 'center',
  },
];
export const optionDataReferral = [
  {
    label: 'Website',
    value: 'WEBSITE',
  },
  {
    label: 'Registration page',
    value: 'REGISTER',
  },
];

export const fieldOrderReferral = [
  {
    label: 'affiliate.referralLink.page',
    value: 'page',
  },
  {
    label: 'donation.link',
    value: 'slug',
  },
  {
    label: 'donation.name',
    value: 'name',
  },
  {
    label: 'affiliate.referralLink.modal.numberOfVisits',
    value: 'visited_count',
  },
  {
    label: 'affiliate.referralLink.modal.registrations',
    value: 'registrations_count',
  },
  {
    label: 'affiliate.referralLink.earnings',
    value: 'earnings',
  },
];

export const level = [
  { value: '', label: 'All Levels' },
  { value: '1', label: 'Level 1' },
  { value: '2', label: 'Level 2' },
  { value: '3', label: 'Level 3' },
];

export const status = [
  { value: '', label: 'All Status' },
  { value: 'APPROVING', label: 'Approving' },
  { value: 'DISAPPROVED', label: 'Disapproving' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'CONFIRMING', label: 'Confirming' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'FAILED', label: 'Failed' },
];
