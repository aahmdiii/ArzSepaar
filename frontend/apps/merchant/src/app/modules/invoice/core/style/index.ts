import { styled } from '@mui/material/styles';
import Box from '@mui/material/Box';

export const ContentPage = styled(Box)(() => ({
  backgroundColor: 'white',
  border: '1px solid #e5e7eb',
  borderRadius: '12px',
}));

export const ModalDonation = styled(Box)(({theme}) => ({
  display: 'flex',
  flexDirection: 'column',
  maxHeight: '500px',
  overflowY: 'scroll',
  mt: '10px',
  paddingRight: '40px',
  paddingTop: 0,
  '&::-webkit-scrollbar': {
    width: '2px',
    height: '0',
  },
  '&::-webkit-scrollbar-thumb': {
    backgroundColor: theme.palette.primary.main,
    borderRadius: '8px',
  },
}))
