import { styled } from '@mui/material/styles';

export const StyledModal = styled('div')(({ theme }) => ({
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  backgroundColor: theme.palette.background.paper,
  boxShadow: '24px',
  borderRadius: '8px',
  padding: '20px 25px 25px 25px',
  display: 'flex',
  flexDirection: 'column',
}));
