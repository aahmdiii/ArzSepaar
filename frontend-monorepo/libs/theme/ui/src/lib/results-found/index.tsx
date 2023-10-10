import React from 'react';
import CircularProgress from '@mui/material/CircularProgress';
import { StyledResult } from './styled';
import Typography from '@mui/material/Typography';
import CloseIcon from '@new-zion/assets/svg/close-menu.svg';
import IconButton from '@mui/material/IconButton';
import SvgIcon from '@mui/material/SvgIcon';
import { FC } from 'react';
import { CustomColor } from '@mui/material/styles/createPalette';
import { IResultFoundProp } from './model';
import useTheme from '@mui/material/styles/useTheme';

const ResultFound: FC<IResultFoundProp> = ({
  applyLoading,
  totalCount,
  closeFilter,
}) => {
  const theme = useTheme();
  return (
    <StyledResult>
      <Typography variant="xxSmallSemiBold">Results found:</Typography>
      &nbsp;
      {applyLoading ? (
        <CircularProgress color="inherit" size={15} />
      ) : (
        <Typography variant="xxSmallSemiBold">{totalCount}</Typography>
      )}
      <IconButton
        disableRipple
        onClick={() => closeFilter}
        sx={{ padding: '4px' }}
      >
        <SvgIcon
          sx={{ width: 12, height: 12 }}
          style={{ color: (theme.palette.success as CustomColor)['300'] }}
        >
          <CloseIcon />
        </SvgIcon>
      </IconButton>
    </StyledResult>
  );
};

export default ResultFound;
