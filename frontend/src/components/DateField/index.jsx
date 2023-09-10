import React from 'react';
import { Typography } from '@mui/material';
import propTypes from 'prop-types';
import { styled } from '@mui/material/styles';
import colors from '../../helpers/colors';
import { GeneralSettings } from '../../configs/consts';

export default function DateField({
  state, setShow, hasLeftMargin, isAllTime,
}) {
  const Container = styled('div')({
    minWidth: '245px',
    height: '30px',
    border: `1px solid ${colors.grey}`,
    borderRadius: '8px',
    padding: '4px 5px 5px 5px',
    textAlign: 'left',
    cursor: 'pointer',
    display: 'flex',
    flexFlow: 'column',
  });
  const Differencer = () => parseInt(
    (
      state[0].endDate - state[0].startDate
    )
    / (1000 * 3600 * 24),
    10,
  );
  const FromToday = () => parseInt(
    (
      new Date() - state[0].startDate
    )
    / (1000 * 3600 * 24),
    10,
  );
  const RangeNamer = () => {
    if (isAllTime === true) return 'All time';
    if (Differencer() === 0 && FromToday() === 0) return 'Today';
    if (Differencer() === 0 && FromToday() > 0) return 'Yesterday';
    if (Differencer() === 6 && FromToday() <= 6) return 'This Week';
    if (Differencer() === 6 && FromToday() > 6) return 'Last Week';
    if (Differencer() > 28 && Differencer() < 31 && FromToday() <= 30) return 'This Month';
    if (Differencer() > 28 && Differencer() < 31 && FromToday() > 30) return 'Last Month';
    return 'Period';
  };

  return (
    <Container
      sx={{
        marginLeft: hasLeftMargin ? '16px' : '0',
      }}
      onClick={() => setShow(true)}
    >
      <Typography
        color="grayText.primary"
        variant="xSmallDarkText"
        sx={{
          width: '100%',
          margin: '0 0 0 5px',
          opacity: '.4',
          lineHeight: '16px',
          padding: '0 0 0 0',
          verticalAlign: 'middle',
          display: 'inline',
        }}
      >
        <RangeNamer />
      </Typography>
      <Typography
        color="grayText.primary"
        variant="smallDarkText"
        sx={{
          padding: '0 0 0 6px',
          opacity: '.7',
          lineHeight: '1.2',
          whiteSpace: 'nowrap',
        }}
      >
        {!isAllTime ? `${state[0].startDate.toLocaleString('default', { month: 'long' })}
          ${state[0].startDate.toLocaleString('default', { day: 'numeric' })},
          ${state[0].startDate.getFullYear()}
          — 
          ${state[0].endDate.toLocaleString('default', { month: 'long' })}
          ${state[0].endDate.toLocaleString('default', { day: 'numeric' })},
          ${state[0].endDate.getFullYear()}` : '------- -, ---- — ------- -, ---- '}
      </Typography>
    </Container>
  );
}

DateField.propTypes = {
  state: propTypes.arrayOf(
    propTypes.objectOf(
      propTypes.string,
    ),
  ),
  setShow: propTypes.func,
};

DateField.defaultProps = {
  state: [{
    startDate: new Date(GeneralSettings.Analytics.ChartStartDate),
    endDate: new Date(GeneralSettings.Analytics.ChartEndDate),
    key: 'selection',
  }],
  setShow() {},
};
