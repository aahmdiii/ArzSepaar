import {styled} from '@mui/material/styles';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';


export const WalletWidgetContainer = styled(Box)(({theme}) => ({
  display: 'flex',
  gap: 30,
  [theme.breakpoints.down('lg')]: {
    flexDirection: 'column',
  }
}))


export const BalanceContainer = styled(Card)(({ theme }) => ({
  padding: '20px'
}))
