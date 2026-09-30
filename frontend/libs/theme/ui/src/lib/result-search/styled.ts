import { styled } from '@mui/material/styles';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';

export const StyledResult = styled('div')(({ theme }) => ({
  backgroundColor: (theme.palette.success as ArzSepaarColor)['50'],
  color: (theme.palette.success as ArzSepaarColor)['main'],
  padding: '0 10px',
  borderRadius: '4px',
  fontWeight: '500',
  fontSize: 12,
  display: 'flex',
  alignItems: 'center',
}));
