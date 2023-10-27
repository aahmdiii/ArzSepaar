import {styled} from '@mui/material/styles';
import Box, {BoxProps} from '@mui/material/Box';
import {CurrencyInfo} from '@merchant/src/core/constant/currency-info';
import {ZionColor} from '@mui/material/styles/createPalette';

export interface IPercentBox extends BoxProps{
  percent: number,
  currency: string,
}

export const ZionWrapper = styled(Box)(({ theme }) => ({
  overflow: 'hidden',
  height: '15px',
  borderRadius: '18px',
  backgroundColor: (theme.palette.secondary as ZionColor)['500'],
}));

export const PercentBox = styled(Box)<IPercentBox>(({ theme, percent, currency }) => ({
  width: `${percent}%`,
  height: '100%',
  backgroundColor: CurrencyInfo[currency]['color'],
  cursor: 'pointer',
}));
