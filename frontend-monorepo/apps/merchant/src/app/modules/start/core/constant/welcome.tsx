import BitcoinConverter from '@new-zion/assets/svg/bitcoin-convert.svg';
import Percentage from '@new-zion/assets/svg/percentage.svg';
import ShapeMask from '@new-zion/assets/svg/shape-mask.svg';
import Headset from '@new-zion/assets/svg/headset-one.svg';

import CircleStyleTop from '@new-zion/assets/svg/dealerz_top.svg';
import CircleStyleRightTop from '@new-zion/assets/svg/dealerz_right_top.svg';
import circleStyleLeft from '@new-zion/assets/png/dealerz_left.png';
import CircleStyleRightBottom from '@new-zion/assets/svg/dealerz_right_button.svg';

import SvgIcon from '@mui/material/SvgIcon';
import Box from '@mui/material/Box';

export const welcomeList = [
  {
    title: '50+',
    description1: 'cryptocurrencies',
    description2: 'available',
    icon: (
      <Box>
        <SvgIcon sx={{ width: 25, height: 25 }}>
          <BitcoinConverter />
        </SvgIcon>
      </Box>
    ),
  },
  {
    title: ' 1%',
    description1: 'commission for',
    description2: ' each transaction',
    icon: <Percentage />,
  },
  {
    title: 'All',
    description1: 'useful features',
    description2: 'you need',
    icon: <ShapeMask />,
  },
  {
    title: ' 24/7',
    description1: 'Personal manager',
    description2: ' and support',
    icon: <Headset />,
  },
];

export const shapes = {
  top: (
    <Box position={'absolute'} left={0} top={0}>
      <CircleStyleTop />
    </Box>
  ),
  rightTop: (
    <Box position={'absolute'} right={20} top={20}>
      <CircleStyleRightTop />
    </Box>
  ),
  left: (
    <Box position={'absolute'} left={'30%'} top={100}>
      <img src={circleStyleLeft} alt={'circle'} />
    </Box>
  ),
  rightBottom: (
    <Box position={'absolute'} right={1} bottom={0}>
      <CircleStyleRightBottom />
    </Box>
  ),
};
