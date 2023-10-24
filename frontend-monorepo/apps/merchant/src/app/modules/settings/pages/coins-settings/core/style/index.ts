import {styled} from '@mui/material/styles';
import Box, {BoxProps} from '@mui/material/Box';
import { ZionColor } from '@mui/material/styles/createPalette';

export interface ICurrencyBox extends BoxProps {
  activeCurrency?: boolean,
  activeCoinCategory?: boolean
}

export const CurrencyBox = styled(Box)<ICurrencyBox>(({theme, activeCurrency}) => ({
  display: 'flex',
  gap: 1,
  alignItems: 'center',
  border: '1px solid',
  borderColor: (theme.palette.success as ZionColor)['300'],
  filter: activeCurrency ? 'unset' : 'grayscale(100%)',
}))
export const WidgetCardCurrency = styled(Box)<ICurrencyBox>(({activeCoinCategory}) => ({
  maxHeight: activeCoinCategory ? 'unset' : '0',
  opacity: activeCoinCategory ? 1 : 0,
  transitions: '0.3s all ease-in-out'
}))
