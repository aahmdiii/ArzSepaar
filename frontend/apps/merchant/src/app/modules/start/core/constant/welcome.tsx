import bitcoinConverter from '@new-zion/assets/svg/bitcoin-convert.svg?url';
import percentage from '@new-zion/assets/svg/percentage.svg?url';
import shapeMask from '@new-zion/assets/svg/shape-mask.svg?url';
import headset from '@new-zion/assets/svg/headset-one.svg?url';
import Box from '@mui/material/Box';
import Ball from '@new-zion/assets/svg/ball.svg';

export const welcomeList = [
  {
    title: '50+',
    description1: 'start.cryptocurrencies',
    description2: 'start.available',
    icon: bitcoinConverter,
  },
  {
    title: ' 1%',
    description1: 'start.commission',
    description2: 'start.eachTransaction',
    icon: percentage,
  },
  {
    title: 'start.all',
    description1: 'start.useFull',
    description2: 'start.youNeed',
    icon: shapeMask,
  },
  {
    title: ' 24/7',
    description1: 'start.personalManager',
    description2: 'start.support',
    icon: headset,
  },
];

export const shapes = {
  top: (
    <Box
      position={'absolute'}
      left={-100}
      top={-120}
      style={{
        border: "1px solid white",
        borderRadius: "60%",
        filter: "blur(2px) brightness(.4)",
        transform: "scale(6)"
      }}
    >
      <Ball />
    </Box>
  ),
  rightTop: (
    <Box
      position={'absolute'}
      right={50}
      top={50}
      style={{
        filter: "blur(8px) brightness(.7)",
        transform: "scale(1)"
      }}
    >
      <Ball />
    </Box>
  ),
  left: (
    <Box
      position={'absolute'}
      left={100}
      top={120}
      style={{
        border: ".5px solid white",
        borderRadius: "100%",
        filter: "blur(2px) brightness(.5)",
        transform: "scale(.4)"
      }}
    >
      <Ball />
    </Box>
  ),
  rightBottom: (
    <Box
      position={'absolute'}
      right={10}
      bottom={50}
      style={{
        filter: "blur(8px) brightness(.7)",
        transform: "scale(1.5)"
      }}
    >
      <Ball />
    </Box>
  ),
};
