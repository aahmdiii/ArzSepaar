import styled from '@mui/material/styles/styled';
import { ZionColor } from '@mui/material/styles/createPalette';
import Box from '@mui/material/Box';

const StyledContainer = styled(Box)(({ theme }) => ({
  backgroundColor: theme.palette.secondary.main,
  borderRadius: '8px',
  border: '1px solid',
  borderColor: (theme.palette.secondary as ZionColor)['800'],
  width: '100%',
}));

export default StyledContainer;
