import {styled} from '@mui/material/styles';
import {ArzSepaarColor} from '@mui/material/styles/createPalette';
import Box from '@mui/material/Box';
import {IPercent} from './model';
import currencyInfo from '../../constant/currency-info';

export const ArzSepaarWrapper = styled('div')(({theme}) => ({
  display: 'flex',
  width: '100%',
  overflow: 'hidden',
  marginBottom: '20px',
  height: '40px',
  borderRadius: '8px',
  backgroundColor: (theme.palette.secondary as ArzSepaarColor)['500'],
}));

export const Percent = styled(Box)<IPercent>(
  ({theme, percentage, currencyName}) => ({
    width: `${percentage}%`,
    height: '100%',
    backgroundColor: currencyInfo[currencyName] ? currencyInfo[currencyName].color : (theme.palette.tertiary as ArzSepaarColor)[900],
    cursor: 'pointer',
  })
);
