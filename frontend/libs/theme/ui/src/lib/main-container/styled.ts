import styled from '@mui/material/styles/styled';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';
import Box from '@mui/material/Box';

const StyledContainer = styled(Box)(({ theme }) => ({
  backgroundColor: theme.palette.secondary.main,
  borderRadius: '8px',
  border: '1px solid',
  borderColor: (theme.palette.secondary as ArzSepaarColor)['800'],
  width: '100%',
}));

export default StyledContainer;
