import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';

export const IconFooterBox = styled(Box)(({ theme }) => ({
  backgroundColor: theme.palette.secondary.main,
  borderRadius: 8,
  padding: 6,
  border: '1px solid',
  borderColor: (theme.palette.secondary as ArzSepaarColor)['200'],
  '& svg': {
    minWidth: 17,
  },
}));

export const ContainerBox = styled(Box)(({ theme }) => ({
  display: 'flex',
  justifyContent: 'end',
  alignItems: 'start',
  padding: '20px 15px',
  flexWrap: 'wrap',
  gap: '2px',
  flexDirection: 'column-reverse',
  borderTop: '1px solid',
  borderColor: (theme.palette.secondary as ArzSepaarColor)[600],
  [theme.breakpoints.up('md')]: {
    flexDirection: 'row',
    padding: '20px 75px',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
}));
