import Box from '@mui/material/Box';
import {styled} from '@mui/material/styles';
import {ZionColor} from '@mui/material/styles/createPalette';


export const IconFooterBox = styled(Box)(({theme}) => ({
  backgroundColor: theme.palette.secondary.main,
  borderRadius: 8,
  padding: 6,
  border: '1px solid',
  borderColor: (theme.palette.secondary as ZionColor)['200']
}))
