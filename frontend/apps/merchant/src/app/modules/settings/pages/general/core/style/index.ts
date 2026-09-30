import {styled} from '@mui/material/styles';
import FilledInput from '@mui/material/FilledInput';
import {ArzSepaarColor} from '@mui/material/styles/createPalette';
import InputLabel from '@mui/material/InputLabel';


export const FilledInputCallBack = styled(FilledInput)(({ theme }) => ({
  borderRadius: '8px',
  color: 'none',
  backgroundColor: `${(theme.palette.secondary as ArzSepaarColor)['100']} !important`,
  fontSize:'14px',
  fontWeight: '600',
  width: '85%',
}))


export const InputLabelCallBack = styled(InputLabel)(({ theme }) => ({
  fontSize: '17px',
  fontWeight: '500'
}))
