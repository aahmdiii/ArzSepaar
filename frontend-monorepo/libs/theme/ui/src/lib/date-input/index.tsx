import React, { FC, useEffect } from 'react';
import { Container, LastDateTitle, PeriodDate } from './styled';
import moment from 'moment/moment';
import { DateInputType } from './model';

const DateInput: FC<DateInputType> = ({
  state,
  setShow,
  hasLeftMargin,
  isAllTime,
}) => {
  const Difference = () =>
    Math.floor(
      (new Date(state[0].endDate).getTime() -
        new Date(state[0].startDate).getTime()) /
        (1000 * 3600 * 24)
    );
  const FromToday = () =>
    Math.floor(
      (new Date().getTime() - new Date(state[0].startDate).getTime()) /
        (1000 * 3600 * 24)
    );
  const RangeTitle = () => {
    if (isAllTime) return 'All time';
    if (Difference() === 0 && FromToday() === 0) return 'Today';
    if (Difference() === 0 && FromToday() > 0) return 'Yesterday';
    if (Difference() === 6 && FromToday() <= 6) return 'This Week';
    if (Difference() === 6 && FromToday() > 6) return 'Last Week';
    if (Difference() > 28 && Difference() < 31 && FromToday() <= 30)
      return 'This Month';
    if (Difference() > 28 && Difference() < 31 && FromToday() > 30)
      return 'Last Month';
    return 'Period';
  };

  useEffect(() => {
    console.log(state, 'state');
  }, [state]);

  return (
    <Container
      sx={{
        marginLeft: hasLeftMargin ? '16px' : '0',
        minWidth: '275px',
        maxWidth: '270px',
      }}
      onClick={() => setShow(true)}
    >
      <LastDateTitle color="GrayText" variant="xSmallDarkText">
        <RangeTitle />
      </LastDateTitle>
      <PeriodDate color="GrayText" variant="smallDarkText">
        {!isAllTime
          ? `${state[0].startDate.toLocaleString('default', { month: 'long' })}
          ${state[0].startDate.toLocaleString('default', { day: 'numeric' })},
          ${state[0].startDate.getFullYear()}
          —
          ${state[0].endDate.toLocaleString('default', { month: 'long' })}
          ${state[0].endDate.toLocaleString('default', { day: 'numeric' })},
          ${state[0].endDate.getFullYear()}`
          : '------- -, ---- — ------- -, ---- '}
      </PeriodDate>
    </Container>
  );
};

DateInput.defaultProps = {
  state: [
    {
      startDate: new Date(moment(new Date()).format('YYYY-MM-DD')),
      endDate: new Date(moment(new Date()).format('YYYY-MM-DD')),
      key: 'selection',
    },
  ],
  setShow: () => true,
};

DateInput.displayName = 'DateInput';

export default DateInput;
