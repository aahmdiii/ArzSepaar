import React from 'react';
import CircularProgress from '@mui/material/CircularProgress';
import { StyledResult } from './styled';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import SvgIcon from '@mui/material/SvgIcon';
import { FC } from 'react';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';
import { ISearchResult } from './model';
import useTheme from '@mui/material/styles/useTheme';
// @ts-ignore
import CloseIcon from '@new-arzsepaar/assets/svg/close-menu.svg';
import { useTranslation } from 'react-i18next';

const ResultSearch: FC<ISearchResult> = ({
  isLoading,
  totalCount,
  closeFilter,
}) => {
  const theme = useTheme();
  const { t } = useTranslation();

  return (
    <StyledResult>
      <Typography variant="xxSmallSemiBold">{t('global.resultsFound')}</Typography>
      &nbsp;
      {isLoading ? (
        <CircularProgress color="inherit" size={15} />
      ) : (
        <Typography variant="xxSmallSemiBold">{totalCount}</Typography>
      )}
      <IconButton disableRipple onClick={closeFilter} sx={{ padding: '4px' }}>
        <SvgIcon
          sx={{ width: 12, height: 12 }}
          style={{ color: (theme.palette.success as ArzSepaarColor)['main'] }}
        >
          <CloseIcon />
        </SvgIcon>
      </IconButton>
    </StyledResult>
  );
};

export default ResultSearch;
