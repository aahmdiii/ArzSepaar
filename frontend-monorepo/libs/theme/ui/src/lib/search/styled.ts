import styled from '@mui/material/styles/styled';
import { CustomColor } from '@mui/material/styles/createPalette';
import TextField from '@mui/material/TextField';

const StyledContainer = styled('div')(({ theme }) => ({
  backgroundColor: (theme.palette.secondary as CustomColor)['100'],
  borderRadius: '8px',
}));

const StyledTextField = styled(TextField)(() => ({
  '& .MuiInputBase-input': { padding: '10px 0' },
}));

export { StyledContainer,StyledTextField };
