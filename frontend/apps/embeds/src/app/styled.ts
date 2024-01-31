import {styled} from '@mui/material/styles';
import {ZionColor} from '@mui/material/styles/createPalette';
import Box from '@mui/material/Box';
export const MainContainerApp = styled(Box)(({ theme }) => ({
  width: '100%',
  minHeight: '100vh',
  backgroundColor: (theme.palette.secondary as ZionColor)['50'],
}));

export const InvoiceOrderButton = styled(Box)(({ theme }) => ({
  backgroundColor: (theme.palette.primary as ZionColor).contrastText,
  padding: '8px 15px',
  borderRadius:'8px',
  width: 'fit-content',
}));
