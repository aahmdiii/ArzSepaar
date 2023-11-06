import { styled } from '@mui/material/styles';
import colors from '../../config/variable/colors';
import Typography from '@mui/material/Typography';

export const Container = styled('div')({
  minWidth: '245px',
  height: '42px',
  border: `1px solid ${colors.tertiary['400']}`,
  borderRadius: '8px',
  padding: '4px 5px 5px 5px',
  textAlign: 'left',
  cursor: 'pointer',
  display: 'flex',
  flexFlow: 'column',
});

export const LastDateTitle = styled(Typography)({
  width: '100%',
  margin: '0 0 0 5px',
  opacity: '.4',
  lineHeight: '16px',
  padding: '0 0 0 0',
  verticalAlign: 'middle',
  display: 'inline',
});

export const PeriodDate = styled(Typography)({
  padding: '0 0 0 6px',
  opacity: '.7',
  lineHeight: '1.2',
  whiteSpace: 'nowrap',
});
