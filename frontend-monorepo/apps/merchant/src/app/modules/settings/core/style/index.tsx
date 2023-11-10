import {styled} from '@mui/material/styles';
import TableRow from '@mui/material/TableRow';
import Box from '@mui/material/Box';
import {ZionColor} from '@mui/material/styles/createPalette';

export const TableRowSettingsPage = styled(TableRow)(({ theme }) => ({
  '& td': {
    padding: '5px 5px',
    width: '100%'
  }
}))

export const CurrencyBox = styled(Box)(({ theme }) => ({
  display: 'flex',
  border: '1px solid',
  alignItems: 'center',
  justifyContent: 'center',
  borderColor: (theme.palette.secondary as ZionColor)['400']
}))
