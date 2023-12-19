import { styled } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { ZionColor } from '@mui/material/styles/createPalette';
import ListItem from '@mui/material/ListItem';
import Card from '@mui/material/Card';
import List from '@mui/material/List';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import { colors } from '@new-zion/theme-ui';

export const StartContainer = styled(Box)(({ theme }) => ({
  width: '100%',
  // backgroundColor: (theme.palette.secondary as ZionColor)['50'],
}));
export const WelcomeContainer = styled(Box)(({ theme }) => ({
  width: '100%',
  display: 'flex',
  justifyContent: 'space-between',
  borderRadius: '8px',
  backgroundColor: theme.palette.tertiary['700'],
}));

export const WelcomeTitle = styled(Typography)(({ theme }) => ({
  fontSize: '40px',
  fontWeight: 700,
  color: (theme.palette.secondary as ZionColor)['50'],
}));

export const WelcomeTitleZion = styled(WelcomeTitle)({
  color: '#09BA69',
});

export const WelcomeListItem = styled(ListItem)(({theme}) => ({
  width: '50%',
  display: 'flex',
  gap: '25px',
  border: '1px solid #191919',
  padding: '10px 20px',
  '&::nth-of-type(2)': {
    borderRadius: '0 20px 0 0',
  },
  '&:odd': {
    borderLeft: 'unset',
  },
  '&::nth-of-type(n+2)': {
    borderBottom: 'unset',
  },
  [theme.breakpoints.down('lg')]: {
    width: '100%',
  },
}));

export const BoundCard = styled(Card)(({ theme }) => ({
  height: '100%',
  border: `1px solid ${(theme.palette.secondary as ZionColor)['800']}`,
  boxShadow: 'unset',
  borderRadius: '8px',
}));

export const Header = styled(Stack)(({ theme }) => ({
  backgroundColor: '#EBEBEB',
  padding: 20,
  gap: '9px',
}));

export const StartButton = styled(Button)(({ theme }) => ({
  height: 40,
  display: 'flex',
  textWrap: 'nowrap',
  backgroundColor: '#09BA69',
  color: 'white',
  padding: 12,
  '&:hover': {
    backgroundColor: '#09BA69',
    opacity: 0.8,
  },
}));
export const ListItemPayment = styled(ListItem)(({theme}) => ({
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  padding: '20px',
  [theme.breakpoints.down('lg')]: {
    flexDirection: 'column',
  },
}));

export const StepButton = styled(Box)({
  width: 72,
  border: `1px solid ${colors.secondary['800']}`,
  borderRadius: '8px',
  textAlign: 'center',
  padding: '10px 0',
});

export const IconContainer = styled(Box)(({ theme }) => ({
  width: 35,
  height: 35,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  border: `1px solid ${(theme.palette.secondary as ZionColor)['600']}`,
  borderRadius: '8px',
  backgroundColor: (theme.palette.secondary as ZionColor)['300'],
}));

export const ImageContainer = styled(Box)({
  width: '45%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
});

export const MoreQuestion = styled(Button)({
  display: 'inline-flex',
  height: '22px',
  padding: '3px 10px',
  alignItems: 'center',
  gap: '8px',
  borderRadius: '8px',
  border: '1px solid #09BA69',
});

