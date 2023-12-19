import { styled} from '@mui/material/styles';
import Accordion from '@mui/material/Accordion';

export const AccordionFaq = styled(Accordion)(({theme}) => ({
  boxShadow: 'unset',
  backgroundColor: '#E5F9E6',
  margin: '10px 0',
  borderRadius: '8px',
  '&:before': {
    display: 'none',
  }
}))
