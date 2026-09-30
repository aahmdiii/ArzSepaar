import { styled } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';
import { colors } from '@new-arzsepaar/theme-ui';
import SvgIcon from '@mui/material/SvgIcon';

export const KeyboardBtnGroup = styled(Box)(({ theme }) => ({
  width: '260px',
  height: '100%',
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: '30px',
}));
export const KeyboardBtnContainer = styled(Box)({
  width: 60,
  height: 60,
  borderRadius: '8px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  overflow: 'hidden',
});

export const KeyboardBtn = styled(Button, {
  shouldForwardProp: (prop) => prop !== 'setColor',
})<{
  setColor?: string;
}>(({ theme, setColor }) => ({
  width: '100%',
  height: '100%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: setColor,
  padding: 0,
  margin: 0,
  fontSize: '24px',
  fontWeight: 500,
  '&:hover': {
    backgroundColor: setColor,
  },
}));

export const KeyboardIconSvg = styled(SvgIcon)({
  width: '20px',
  height: '20px',
  color: colors.secondary.main,
  '& path': {
    fill: colors.secondary.main,
  },
});

export const PoseHeader = styled(Box)(({ theme }) => ({
  height: '60px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  border: `1px solid ${(theme.palette.secondary as ArzSepaarColor)['800']}`,
  backgroundColor: (theme.palette.secondary as ArzSepaarColor)['300'],
}));
