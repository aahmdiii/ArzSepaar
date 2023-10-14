import { styled } from '@mui/material/styles';
import Box from '@mui/material/Box';

export const ZionMain = styled(Box)(({ theme }) => ({
  width: '100%',
  marginX: 'auto',
  transition: '0.5s all ease-in-out',
  height: '100vh',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  [theme.breakpoints.up('md')]: {
    width: 'calc(100% - 350px)',
    marginRight: '24px',
  },
}));
