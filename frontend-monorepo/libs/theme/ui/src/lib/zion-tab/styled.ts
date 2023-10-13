import {styled} from '@mui/material/styles';
import Tab from '@mui/material/Tab';


export const TabItem = styled(Tab)(({ theme })=> ({
  '&.Mui-selected': {
    color: theme.palette.primary.dark,
  }
}))
