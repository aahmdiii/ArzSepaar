import { styled } from '@mui/material/styles';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';

export const DonationContainer = styled(Stack)({
  padding: '60px 0',
  width: '95%',
  height: '100vh',
  maxWidth: '920px',
  margin: '0 auto',
  justifyContent: 'center',
});

export const DonationHeaderDescription = styled(Box)(({ theme }) => ({
  display: 'inline-block',
  marginTop: '10px',
}));
