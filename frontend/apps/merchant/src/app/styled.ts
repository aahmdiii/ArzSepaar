import { styled } from '@mui/material/styles';
import Box from '@mui/material/Box';

export const ArzSepaarMain = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'isMiniSidebar',
})<{ isMiniSidebar: boolean }>(({ theme, isMiniSidebar }) => ({
  width: '100%',
  marginX: 'auto',
  transition: '0.5s all ease-in-out',
  minHeight: '100vh',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  [theme.breakpoints.up('md')]: {
    width: isMiniSidebar ? 'calc(97% - 61px)' : 'calc(100% - 350px)',
    marginRight: '24px',
  },
}));
