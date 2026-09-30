import styled from '@mui/material/styles/styled';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';

const StyledContainer = styled('div')(({ theme }) => ({
  backgroundColor: theme.palette.secondary.main,
  borderRadius: '8px 8px 0 0',
  borderTop: '1px solid',
  borderRight: '1px solid',
  borderLeft: '1px solid',
  borderColor: (theme.palette.secondary as ArzSepaarColor)['800'],
  paddingBottom: '15px',
}));

export default StyledContainer;
