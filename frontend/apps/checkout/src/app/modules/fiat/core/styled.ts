import { styled } from '@mui/material/styles';
import Box from '@mui/material/Box';

export const FiatContainer = styled(Box)(({ theme }) => ({
  width: '100%',
  marginX: 'auto',
  transition: '0.5s all ease-in-out',
  minHeight: '100vh',
  display: 'flex',
  justifyContent: 'center',
}));
