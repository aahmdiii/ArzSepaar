import {styled} from '@mui/material/styles';
import Accordion from '@mui/material/Accordion';
import {ZionColor} from '@mui/material/styles/createPalette';


export const ZionAccordion = styled(Accordion)(({ theme }) => ({
  boxShadow: '0 0 0',
  borderWidth: '0 0 1px 0',
  borderColor: (theme.palette.secondary as ZionColor)['600'],
  borderStyle: 'solid',
  color: theme.palette.primary.main,
  padding: '0 5px',
}))
