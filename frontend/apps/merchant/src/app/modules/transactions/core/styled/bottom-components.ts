import styled from '@mui/material/styles/styled';
import {ArzSepaarColor} from '@mui/material/styles/createPalette';

const StyledContainer = styled('div')(({theme}) => ({
  backgroundColor: theme.palette.secondary.main,
  borderRadius: '0 0 8px 8px',
  borderBottom: '1px solid',
  borderRight: '1px solid',
  borderLeft: '1px solid',
  borderColor: (theme.palette.secondary as ArzSepaarColor)['800'],
  translate: '0 -6px',
}));

export default StyledContainer
