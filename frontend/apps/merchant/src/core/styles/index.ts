import {styled} from '@mui/material/styles';
import Box, {BoxProps} from '@mui/material/Box';
import {ArzSepaarColor} from '@mui/material/styles/createPalette';
import currencyInfo from '@merchant/core/constant/curency-info';

export interface IUserShopContainer extends BoxProps{
  isDefault: string
}

export const UserShopContainer = styled(Box)<IUserShopContainer>(
  ({ theme, isDefault }) => ({
    display: 'flex',
    alignItems: 'center',
    border: isDefault === 'true' ? 'none' : '1px solid' ,
    borderColor: (theme.palette.secondary as ArzSepaarColor)['600'],
    backgroundColor: isDefault === 'true' ? (theme.palette.secondary as ArzSepaarColor)['300'] : '#fff !important',
    transition: '0.1s all ease-out',
    width: '100%',
    margin: '0 auto',
    cursor: isDefault === 'true' ? '' : 'pointer',
    marginTop: '5px'
  })
);

export interface IPercentBox extends BoxProps {
  percent?: number;
  currency: string;
}

export const ArzSepaarWrapper = styled(Box)(({theme}) => ({
  overflow: 'hidden',
  height: '15px',
  borderRadius: '18px',
  backgroundColor: (theme.palette.secondary as ArzSepaarColor)['500'],
}));

export const PercentBox = styled(Box)<IPercentBox>(
  ({theme, percent, currency}) => ({
    width: `${percent}%`,
    height: '100%',
    backgroundColor: currencyInfo[currency] ? currencyInfo[currency].color : (theme.palette.tertiary as ArzSepaarColor)[900],
    cursor: 'pointer',
  })
);

