import styled from '@mui/material/styles/styled';
import { CustomColor } from '@mui/material/styles/createPalette';

const StyledContainer = styled('div')(({ theme }) => ({
  backgroundColor: theme.palette.secondary.main,
  borderRadius: '8px',
  padding: '15px 20px',
  border: '1px solid',
  borderColor: (theme.palette.secondary as CustomColor)['800'],
}));

export default StyledContainer
