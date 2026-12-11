import {styled} from '@mui/material/styles';
import Box from '@mui/material/Box';
import {ArzSepaarColor} from '@mui/material/styles/createPalette';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';

export const ArzSepaarMain = styled(Box)(({ theme }) => ({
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



export const InvoiceContainer = styled(Box)(({ theme }) => ({
  width: '100%',
  marginX: 'auto',
  transition: '0.5s all ease-in-out',
  minHeight: '100vh',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
}));
export const InvoiceMain = styled(Box)(({ theme }) => ({
  display: 'block',
  width: '100%',
  margin: '20px auto',
  [theme.breakpoints.up('md')]: {
    width: '80%',
  },
  [theme.breakpoints.up('lg')]: {
    width: '70%',
  },
}));
export const SearchBox = styled(Stack)(({ theme }) => ({
  width: '100%',
  position: 'relative',
  '& input': {
    textIndent: '2.5rem',
    fontSize: '14px',
    fontWeight: 700,
    height: '25px',
    color: (theme.palette.tertiary as ArzSepaarColor)['200'],
    '&::placeholder': {
      color: (theme.palette.tertiary as ArzSepaarColor)['200'],
      opacity: 0.7,
    },
  },
  '& svg': {
    width: '22px',
    position: 'absolute',
    left: '15px',
    top: '50%',
    transform: 'translateY(-50%)',
  },
  [theme.breakpoints.up('md')]: {
    width: '49%',
  },
}));

export const CoinCardItem = styled(Button)(({ theme }) => ({
  display: 'flex',
  justifyContent: 'space-between',
  gap: '20px',
  padding: '15px',
  width: '100%',
  border: `1px solid ${(theme.palette.secondary as ArzSepaarColor)['600']}`,
  borderRadius: '8px',
  textAlign: 'start',
  cursor: 'pointer',
  '& img': {
    width: 56,
    height: 56,
  },
}));

