import styled from '@mui/material/styles/styled';
import Switch from '@mui/material/Switch';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';

export const CustomSelectedSwitch = styled(Switch)(({ theme }) => ({
  width: 60,
  height: 28,
  padding: 0,
  margin: 4,
  '& .MuiSwitch-switchBase': {
    padding: 0,
    margin: 4,
    color: theme.palette.tertiary['100'],
    transitionDuration: '300ms',
    '&.Mui-checked': {
      transform: 'translateX(23px)',
      color: (theme.palette.success as ArzSepaarColor)['400'],
      '& + .MuiSwitch-track': {
        backgroundColor: 'transparent',
        opacity: 1,
        border: '1px solid',
        borderColor: (theme.palette.secondary as ArzSepaarColor)['600'],
      },
      '&.Mui-disabled + .MuiSwitch-track': {
        opacity: 0.5,
      },
    },
    '&.Mui-focusVisible .MuiSwitch-thumb': {
      color: (theme.palette.success as ArzSepaarColor)['300'],
      border: '6px solid #fff',
    },
    '&.Mui-disabled + .MuiSwitch-track': {
      opacity: 1,
    },
  },
  '& .MuiSwitch-thumb': {
    boxSizing: 'border-box',
    width: 30,
    height: 20,
    borderRadius: 6,
  },
  '& .MuiSwitch-track': {
    borderRadius: 8,
    backgroundColor: (theme.palette.secondary as ArzSepaarColor)['600'],
    opacity: 1,
    transition: theme.transitions.create(['background-color'], {
      duration: 500,
    }),
  },
}));
