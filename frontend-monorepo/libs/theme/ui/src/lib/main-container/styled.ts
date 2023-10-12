import styled from '@mui/material/styles/styled';
import { ZionColor } from '@mui/material/styles/createPalette';

const StyledContainer = styled('div')(({ theme }) => ({
  backgroundColor: theme.palette.secondary.main,
  borderRadius: '8px',
  padding: '15px 20px',
  border: '1px solid',
  borderColor: (theme.palette.secondary as ZionColor)['800'],
}));

export default StyledContainer
