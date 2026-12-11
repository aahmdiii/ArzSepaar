import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import HumberIcon from '@new-arzsepaar/assets/svg/menu-button-black.svg';
import SvgIcon from '@mui/material/SvgIcon';
import {FC} from 'react';

export interface IHeaderMenu {
  callback: () => void
}

export const HeaderMenu: FC<IHeaderMenu> = ({callback}) => {
  return (
    <Box width='100%' padding={1} alignItems='center' justifyContent='space-between' position='absolute' top={0}
      left={0} sx={{backgroundColor: '#F8FAFC', display: {md: 'none', xs: 'flex'}}}>
      <Box></Box>
      <Box>
        <Typography variant='xLargeMedium'>
          ArzSepaar payment
        </Typography>
      </Box>
      <Box marginTop={2} onClick={callback}>
        <SvgIcon sx={{width: 40, height: 40}}>
          <HumberIcon/>
        </SvgIcon>
      </Box>
    </Box>
  )
}
