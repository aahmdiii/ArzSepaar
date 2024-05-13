import {styled} from '@mui/material/styles';
import Accordion from '@mui/material/Accordion';


export const ZionAccordion = styled(Accordion)(({ theme }) => ({
  boxShadow: '0 0 0',
  color: theme.palette.primary.main,
  padding: '0 20px 2px 20px',
}))
