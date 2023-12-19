import { styled } from '@mui/material/styles';
import { ZionColor } from '@mui/material/styles/createPalette';

export const StyledResult = styled('div')(({ theme }) => ({
  backgroundColor: (theme.palette.success as ZionColor)['50'],
  color: (theme.palette.success as ZionColor)['main'],
  padding: '0 10px',
  borderRadius: '4px',
  fontWeight: '500',
  fontSize: 12,
  display: 'flex',
  alignItems: 'center',
}));
