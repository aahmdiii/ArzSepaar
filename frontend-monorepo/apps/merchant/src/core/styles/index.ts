import {styled} from '@mui/material/styles';
import Box, {BoxProps} from '@mui/material/Box';
import {ZionColor} from '@mui/material/styles/createPalette';

export interface IUserShopContainer extends BoxProps{
  isDefault: string
}

export const UserShopContainer = styled(Box)<IUserShopContainer>(
  ({ theme, isDefault }) => ({
    display: 'flex',
    alignItems: 'center',
    border: isDefault === 'true' ? 'none' : '1px solid' ,
    borderColor: (theme.palette.secondary as ZionColor)['600'],
    backgroundColor: isDefault === 'true' ? (theme.palette.secondary as ZionColor)['300'] : '#fff !important',
    transition: '0.1s all ease-out',
    width: '100%',
    margin: '0 auto',
    cursor: isDefault === 'true' ? '' : 'pointer'
  })
);
