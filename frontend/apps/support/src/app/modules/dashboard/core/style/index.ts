import styled from '@mui/material/styles/styled';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';
import Box, { BoxProps } from '@mui/material/Box';
// import { currencyInfo } from '@new-arzsepaar/theme-ui';

const StyledWidget = styled(Box)(({ theme }) => ({
  backgroundColor: (theme.palette.success as ArzSepaarColor)['100A'],
  borderRadius: '8px',
  border: '1px solid',
  borderColor: (theme.palette.secondary as ArzSepaarColor)['800'],
  width: '100%',
}));

export default StyledWidget;

export interface IPercentBox extends BoxProps {
  percent?: number;
}

export const ArzSepaarWrapper = styled(Box)(({ theme }) => ({
  overflow: 'hidden',
  height: '15px',
  borderRadius: '8px',
  backgroundColor: (theme.palette.secondary as ArzSepaarColor)['500'],
}));
export const PercentBox = styled(Box)<IPercentBox>(({ theme, percent }) => ({
  width: `${percent}%`,
  height: '100%',
  backgroundColor: (theme.palette.success as ArzSepaarColor)['main'],
  cursor: 'pointer',
  padding: '5px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
}));
