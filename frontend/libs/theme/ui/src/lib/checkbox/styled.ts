import styled from '@mui/material/styles/styled';
import Checkbox from '@mui/material/Checkbox';
import {ArzSepaarColor} from '@mui/material/styles/createPalette';

export const CheckBoxSquare = styled(Checkbox)(({theme}) => ({
  color: (theme.palette.secondary as ArzSepaarColor)['800'],
  backgroundColor: (theme.palette.secondary as ArzSepaarColor)['200'],
  width: 24,
  height: 26,
  padding: 1,
  border: '1px solid',
  borderRadius: '7px !important',
  borderColor: (theme.palette.secondary as ArzSepaarColor)['800'],
  '&.Mui-checked': {
    color: theme.palette.secondary.main,
    backgroundColor: theme.palette.secondary.main,
  },
}))
