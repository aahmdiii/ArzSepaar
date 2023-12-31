import { IListTabsItem } from '@merchant/core/models';
import { IHeaderCell } from '@merchant/core/models/TableModel';
import Box from '@mui/material/Box';
import blackLeftTop from '@new-zion/assets/png/Black_left_top.png';
import coin from '@new-zion/assets/png/coin.png';
import blackLeftBottom from '@new-zion/assets/png/Black_left_bottom.png';
import WalletB from '@new-zion/assets/png/WalletB.png';
import blackRightTop from '@new-zion/assets/png/Black_right_top.png';
import blackRightBottom from '@new-zion/assets/png/Black-right-bottom.png';
import blackBig from '@new-zion/assets/png/Black_big.png';
import blackNormal from '@new-zion/assets/png/Black_normal.png';
import blackSmall from '@new-zion/assets/png/Black_small.png';
import leftMask from '@new-zion/assets/png/left_mask.png';
import middleMask from '@new-zion/assets/png/middle_mask.png';
import rightMask from '@new-zion/assets/png/right_mask.png';

export const maskCard = [
  {
    title: 'affiliate.start.zionHero',
    description: 'affiliate.start.earnWithEveryTransaction',
    big: (
      <Box position={'absolute'} left={5} top={10}>
        <img src={blackBig} alt={'circle'} />
      </Box>
    ),
    normal: (
      <Box position={'absolute'} right={100} bottom={-10} sx={{opacity: '0.4'}}>
        <img src={blackNormal} alt={'circle'} />
      </Box>
    ),
    small: (
      <Box position={'absolute'} right={5} top={3}>
        <img src={blackSmall} alt={'circle'} />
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
        <img src={blackBig} alt={'circle'} />
      </Box>
    ),
    normal: (
      <Box position={'absolute'} left={5} top={50}>
        <img src={blackNormal} alt={'circle'} />
      </Box>
    ),
    small: (
      <Box position={'absolute'} left={60} top={10}>
        <img src={blackSmall} alt={'circle'} />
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
        <img src={blackBig} alt={'circle'} />
      </Box>
    ),
    normal: (
      <Box position={'absolute'} left={30} top={50}>
        <img src={blackNormal} alt={'circle'} />
      </Box>
    ),
    small: (
      <Box position={'absolute'} right={0} bottom={0}>
        <img src={blackSmall} alt={'circle'} />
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
    value: 'start',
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

export const shapes = {
  leftTop: (
    <Box position={'absolute'} left={90} top={50}>
      <img src={blackLeftTop} alt="circleStyle_top" />
    </Box>
  ),
  middleLeft: (
    <Box position={'absolute'} left={5} top={90}>
      <img src={coin} alt="circleStyle_top" />
    </Box>
  ),
  leftBottom: (
    <Box position={'absolute'} left={40} bottom={20}>
      <img src={blackLeftBottom} alt="circleStyleRight_bottom" />
    </Box>
  ),
  middleRight: (
    <Box position={'absolute'} right={60} top={75}>
      <img src={WalletB} alt={'circle'} />
    </Box>
  ),
  rightTop: (
    <Box position={'absolute'} right={0} top={0}>
      <img src={blackRightTop} alt={'circle'} />
    </Box>
  ),
  rightBottom: (
    <Box position={'absolute'} right={90} bottom={85}>
      <img src={blackRightBottom} alt={'circle'} />
    </Box>
  ),
};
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
  { value: '1', label: 'Accepting' },
  { value: '2', label: 'Pending' },
  { value: '3', label: 'Confirming' },
  { value: '5', label: 'Completed' },
];
