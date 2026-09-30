import { styled } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';

export const InvoiceHeader = styled(Box)(({ theme }) => ({
  width: '100%',
  height: '60px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderBottom: `1px solid ${(theme.palette.secondary as ArzSepaarColor)['800']}`,
  backgroundColor: (theme.palette.secondary as ArzSepaarColor)['300'],
}));

export const InvoiceOrderButton = styled(Box)(({ theme }) => ({
  backgroundColor: (theme.palette.primary as ArzSepaarColor).contrastText,
  padding: '8px 15px',
  borderRadius:'8px',
  width: 'fit-content',
}));

export const MainContainerApp = styled(Box)(({ theme }) => ({
  width: '100%',
  minHeight: '100vh',
  backgroundColor: (theme.palette.secondary as ArzSepaarColor)['50'],
}));
