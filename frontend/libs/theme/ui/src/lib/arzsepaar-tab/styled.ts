import {styled} from '@mui/material/styles';
import Tab from '@mui/material/Tab';


export const TabItem = styled(Tab)(({ theme })=> ({
  textTransform: 'capitalize',
  '&.Mui-selected': {
    color: theme.palette.primary.contrastText,
  }
}))
