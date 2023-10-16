import { styled } from '@mui/material/styles';
import { ZionColor } from '@mui/material/styles/createPalette';
import Box from '@mui/material/Box';
import { IPercentBox } from './model';
import { CurrencyInfo } from '@merchant/src/core/constant/currency-info';

export const ZionWrapper = styled('div')(({ theme }) => ({
  display: 'flex',
  width: '100%',
  overflow: 'hidden',
  marginBottom: '20px',
  height: '40px',
  borderRadius: '8px',
  backgroundColor: (theme.palette.secondary as ZionColor)['500'],
}));

export const PercentBox = styled(Box)<IPercentBox>(({ theme, item }) => ({
  width: `${item.percentage}%`,
  height: '100%',
  backgroundColor: CurrencyInfo[item.currency]['color'],
  cursor: 'pointer',
}));
