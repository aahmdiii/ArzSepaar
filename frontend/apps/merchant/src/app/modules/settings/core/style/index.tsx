import { styled } from '@mui/material/styles';
import TableRow from '@mui/material/TableRow';
import Box from '@mui/material/Box';
import { ZionColor } from '@mui/material/styles/createPalette';
import {
  ICurrencyBox,
  ICurrencyButton,
} from '@merchant/app/modules/settings/core/model';
import Button from '@mui/material/Button';

export const TableRowSettingsPage = styled(TableRow)(({ theme }) => ({
  '& td': {
    padding: '5px 5px',
    width: '100%',
  },
}));

export const CurrencyBox = styled(Box)(({ theme }) => ({
  display: 'flex',
  border: '1px solid',
  alignItems: 'center',
  justifyContent: 'center',
  borderColor: (theme.palette.secondary as ZionColor)['400'],
  cursor: 'default',
}));

export const CoinButton = styled(Button)<ICurrencyButton>(
  ({ theme, activeCurrency }) => ({
    display: 'flex',
    gap: 1,
    padding: '7px 12px',
    margin: 0,
    color: (theme.palette.tertiary as ZionColor)['600'],
    alignItems: 'center',
    border: '1px solid',
    borderColor: (theme.palette.success as ZionColor)['main'],
    filter: activeCurrency ? 'unset' : 'grayscale(100%)',
    '&:disabled': {
      color: `${(theme.palette.tertiary as ZionColor)['600']}!important`,
    },
  })
);
export const WidgetCardCurrency = styled(Box)<ICurrencyBox>(
  ({ activeCoinCategory }) => ({
    maxHeight: activeCoinCategory ? 'unset' : '0',
    opacity: activeCoinCategory ? 1 : 0,
    transitions: '0.3s all ease-in-out',
  })
);
