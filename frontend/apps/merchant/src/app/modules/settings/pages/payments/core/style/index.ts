import {styled} from '@mui/material/styles';
import TableRow from '@mui/material/TableRow';
import Radio from '@mui/material/Radio';
import FormControlLabel from '@mui/material/FormControlLabel';
import {ArzSepaarColor} from '@mui/material/styles/createPalette';


export const TableRowCommission = styled(TableRow)(({ theme }) => ({
  '& td': {
    padding: '0px 0 0 15px'
  }
}))

export const RadioButton = styled(Radio)(({ theme }) => ({
  '&.Mui-checked': {
    color: 'green',
    border:'none',
    '& fieldset': {
      borderColor: 'none',
    },
  },
}))


export const FormControlLabelPaymentTab = styled(FormControlLabel)(({ theme }) => ({
  color: 'red',
  '& .MuiFormControlLabel-label': {
    color: (theme.palette.primary as ArzSepaarColor)['contrastText'],
    fontWeight: '500'
  },
}))
