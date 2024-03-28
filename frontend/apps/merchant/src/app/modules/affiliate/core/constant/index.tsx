import { IListTabsItem } from '@merchant/core/models';
import { IHeaderCell } from '@merchant/core/models/TableModel';
import Box from '@mui/material/Box';
import Ball from '../../../../../../public/assets/ball.svg';
import Coin from '@new-zion/assets/png/coin.png';
import BlackRightTop from '@new-zion/assets/svg/black_top_right.svg?url';
import WalletB from '@new-zion/assets/png/walletB.png';
import leftMask from '@new-zion/assets/png/left_mask.png';
import middleMask from '@new-zion/assets/png/middle_mask.png';
import RightMask from '@new-zion/assets/svg/right-mask.svg';

export const maskCard = [
  {
    title: 'affiliate.start.zionHero',
    description: 'affiliate.start.earnWithEveryTransaction',
    big: (
      <Box
        position={'absolute'}
        left={5}
        top={10}
        style={{
          filter: "blur(8px) brightness(.5)",
          transform: "scale(.6)"
        }}
      >
        <Ball />
      </Box>
    ),
    normal: (
      <Box
        position={'absolute'}
        right={100}
        bottom={-10}
        sx={{opacity: '0.4'}}
        style={{
          filter: "blur(8px) brightness(.3)",
          transform: "scale(.4)"
        }}
      >
        <Ball />
      </Box>
    ),
    small: (
      <Box
        position={'absolute'}
        right={5}
        top={3}
        style={{
          filter: "blur(15px) brightness(.6)",
          transform: "scale(.2)"
        }}
      >
        <Ball />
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
      <Box
        position={'absolute'}
        right={0}
        bottom={0}
        top={100}
        style={{
          filter: "blur(8px) brightness(.5)",
          transform: "scale(.6)"
        }}
      >
        <Ball />
      </Box>
    ),
    normal: (
      <Box
        position={'absolute'}
        left={5}
        top={50}
        style={{
          filter: "blur(8px) brightness(.3)",
          transform: "scale(.4)"
        }}
      >
        <Ball />
      </Box>
    ),
    small: (
      <Box
        position={'absolute'}
        left={60}
        top={10}
        style={{
          filter: "blur(15px) brightness(.6)",
          transform: "scale(.2)"
        }}
      >
        <Ball />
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
      <Box
        position={'absolute'}
        right={75}
        top={0}
        style={{
          filter: "blur(8px) brightness(.5)",
          transform: "scale(.6)"
        }}
      >
        <Ball />
      </Box>
    ),
    normal: (
      <Box
        position={'absolute'}
        left={30}
        top={50}
        style={{
          filter: "blur(8px) brightness(.3)",
          transform: "scale(.4)"
        }}
      >
        <Ball />
      </Box>
    ),
    small: (
      <Box
        position={'absolute'}
        right={0}
        bottom={0}
        style={{
          filter: "blur(15px) brightness(.6)",
          transform: "scale(.2)"
        }}
      >
        <Ball />
      </Box>
    ),
    mask: (
      <Box
        position="relative"
        marginRight="20px"
        right={175}
        bottom={70}
        style={{
          transform: "scale(.045) rotate(10deg)",
          filter: "brightness(.6) grayscale(1)"
        }}
      >
        <Box position="absolute">
          <RightMask />
        </Box>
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
    width: 30,
    height: 30,
    left: 120,
    top: 50,
    path: <Ball />,
    style: {
      filter: "blur(4px) brightness(.2)",
      transform: "scale(.7)",
    }
  },
  {
    left: 45,
    top: 120,
    path: Coin,
    noSVG: true,
  },
  {
    width: 60,
    height: 60,
    left: 90,
    bottom: 80,
    path: <Ball />,
    style: {
      filter: "grayscale(1) blur(3px) brightness(.3)",
      transform: "scale(1.5)"
    }
  },
  {
    right:60,
    top:75,
    path: WalletB,
    noSVG: true,
  },
  {
    right:0,
    top:0,
    path: BlackRightTop,
    noSVG: true,
  },
  {
    width: 15,
    height: 15,
    right: 150,
    bottom: 85,
    path: <Ball />,
    style: {
      filter: "grayscale(1) blur(2px) brightness(.4)",
      transform: "scale(.5)"
    }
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
