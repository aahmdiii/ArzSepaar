import {styled} from '@mui/material/styles';
import {ZionColor} from '@mui/material/styles/createPalette';

export const ZionWrapper = styled('div')(({ theme }) => ({
  display: 'flex',
  width: '100%',
  overflow: 'hidden',
  marginBottom: '20px',
  height: '40px',
  borderRadius: '8px',
  backgroundColor: (theme.palette.secondary as ZionColor)['500'],
}))
