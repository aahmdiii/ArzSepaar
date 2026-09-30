import Box from '@mui/material/Box';
import HumberIcon from '@new-arzsepaar/assets/svg/menu-button-black.svg';
import logo from '@new-arzsepaar/assets/png/logo.png';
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
        <Box
          component="img"
          src={logo}
          alt="ArzSepaar"
          sx={{ display: 'block', height: 32, width: 'auto' }}
        />
      </Box>
      <Box marginTop={2} onClick={callback}>
        <SvgIcon sx={{width: 40, height: 40}}>
          <HumberIcon/>
        </SvgIcon>
      </Box>
    </Box>
  )
}
