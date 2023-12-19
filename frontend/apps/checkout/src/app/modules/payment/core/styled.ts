import { styled } from '@mui/material/styles';
import Box from '@mui/material/Box';
import { ZionColor } from '@mui/material/styles/createPalette';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';

export const Main = styled(Box)(({ theme }) => ({
  minHeight: '100vh',
  backgroundColor: (theme.palette.secondary as ZionColor)['50'],
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
}));
export const ContainerBox = styled(Container)(({ theme }) => ({
  minHeight: '100vh',
  backgroundColor: (theme.palette.secondary as ZionColor)['50'],
  [theme.breakpoints.up('lg')]: {
    display: 'flex',
    flexDirection: 'row-reverse',
    padding: '80px 80px 60px',
  },
  [theme.breakpoints.up('xl')]: {
    padding: '80px 100px 60px',
    maxWidth: '90%',
    justifyContent: 'space-between',
  },
  [theme.breakpoints.up('xxl')]: {
    padding: '80px 160px 60px',
    maxWidth: '85%',
  },
}));

export const ContentOne = styled(Stack)(({ theme }) => ({
  [theme.breakpoints.up('lg')]: {
    backgroundColor: (theme.palette.secondary as ZionColor).main,
    border: `1px solid ${(theme.palette.secondary as ZionColor)['800']}`,
    borderRadius: '8px',
    padding: '30px',
    width: '50%',
    height: '100%',
  },
}));

export const ContentTwo = styled(Stack)(({ theme }) => ({
  [theme.breakpoints.up('lg')]: {
    padding: '0 30px 0 0',
    width: '40%',
    '& .footer': {
      padding: '15px 0 0 ',
      display: 'flex',
      justifyContent: 'end',
      alignItems: 'start',
      flexWrap: 'wrap',
      gap: '2px',
      flexDirection: 'column-reverse',
      '& .copyWrite': {
        order: 1,
      },
      '& .navigation': {
        order: 3,
      },
      '& .socialNetwork': {
        order: 2,
      },
    },
  },
  [theme.breakpoints.up('xl')]: {
    padding: '0 60px 0 0',
  },
}));

export const PaymentHeader = styled(Box)(({ theme }) => ({
  height: '60px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderBottom: `1px solid ${(theme.palette.secondary as ZionColor)['800']}`,
  backgroundColor: (theme.palette.secondary as ZionColor)['300'],
  [theme.breakpoints.up('lg')]: {
    display: 'none',
  },
}));

export const Clock = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'isTime',
})<{
  isTime: boolean | null;
}>(({ theme, isTime }) => ({
  width: '20px',
  display: 'flex',
  alignItems: 'center',
  '& svg': {
    color:
      isTime !== false
        ? (theme.palette.tertiary as ZionColor)['700']
        : (theme.palette.error as ZionColor).main,
  },
}));
export const Time = styled(Box)(({ theme }) => ({
  minWidth: '150px',
  width: '40%',
  height: '60px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '12px',
  borderRadius: '8px',
  marginBottom: '17px',
  backgroundColor: (theme.palette.secondary as ZionColor).main,
}));

export const AddressWallet = styled(Typography)({
  background: '#65b5672e',
  padding: '3px 10px',
  wordBreak: 'break-word',
});

export const Warning = styled(Stack)(({ theme }) => ({
  borderRadius: '8px',
  padding: '20px',
  background: '#FFE6BC',
  gap: '10px',
}));

export const StepWithIcon = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  '& svg': {
    width: '19.5px',
    height: '19.5px',
  },
}));
export const StepNoIcon = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  '&::before': {
    content: '""',
    width: '16px',
    height: '16px',
    border: `2px solid ${(theme.palette.tertiary as ZionColor)['600']}`,
    borderRadius: '50%',
    opacity: 0.5,
  },
}));

export const Question = styled(Stack)<{ isopen: string }>(({ isopen }) => ({
  padding: '20px 0',
  gap: '17px',
  transition: 'all .3s ease-in-out',
  maxHeight: isopen === 'true' ? '500px' : '40px',
  overflow: 'hidden',
  cursor: 'pointer',
  marginBottom: '25px',
}));

export const QuestionIcon = styled(Box)<{ isopen: string }>(({ isopen }) => ({
  transition: 'all .3s ease-in-out',
  transform: isopen === 'true' ? 'rotate(0deg)' : 'rotate(180deg)',
  width: 25,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  '& svg': {
    width: 20,
    marginTop: '5px',
  },
}));
