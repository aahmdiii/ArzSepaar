import React from 'react';
import { useTranslation } from 'react-i18next';
import { styled, useTheme } from '@mui/material/styles';
import {
  CircularProgress,
  IconButton,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { ReactComponent as IconClose } from '../../media/svg/close-menu.svg';
import colors from '../../helpers/colors';

const StyledResult = styled('div')({
  backgroundColor: '#D9F99D',
  color: '#65A30D',
  padding: '4px 10px',
  borderRadius: '4px',
  fontWeight: '500',
  fontSize: 12,
  display: 'flex',
  alignItems: 'center',
});

export default function ResultFound({ applyLoading, totalCount, closeFilter }) {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  return (
    <StyledResult sx={{ display: isMobile ? 'none' : 'flex' }}>
      <Typography variant="xxSmallSemiBold">
        {t('global.resultFound')}
      </Typography>
      &nbsp;
      {
        applyLoading
          ? <CircularProgress color="inherit" size={15} />
          : <Typography variant="xxSmallSemiBold">{totalCount}</Typography>
      }
      <IconButton disableRipple onClick={closeFilter} sx={{ padding: '2px 0' }}>
        <IconClose width="15px" fill={colors.green800} style={{ marginLeft: '2px' }} />
      </IconButton>
    </StyledResult>
  );
}
