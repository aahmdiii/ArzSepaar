import { styled } from '@mui/material/styles';
import { CustomColor } from '@mui/material/styles/createPalette';

export const StyledResult = styled('div')(({ theme }) => ({
  backgroundColor: (theme.palette.success as CustomColor)['100'],
  color: (theme.palette.success as CustomColor)['300'],
  padding: '0 10px',
  borderRadius: '4px',
  fontWeight: '500',
  fontSize: 12,
  display: 'flex',
  alignItems: 'center',
}));
