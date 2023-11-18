import { Clock, Time } from '@checkout/app/modules/payment/core/styled';
import ClockIcon from '@new-zion/assets/svg/black-clock.svg';
import Typography from '@mui/material/Typography';
import React, { FC, useEffect, useState } from 'react';
import { initTimer } from '@checkout/app/modules/payment/core/constant';
import { TimerType } from '@checkout/app/modules/payment/core/model';

type Props = {
  expiryDate: Date;
  onExpiryDate?: (isTime: boolean) => void;
};

const Timer: FC<Props> = ({ expiryDate, onExpiryDate }) => {
  // ---------------------------- variables --------------------------
  const [isTime, setIsTime] = useState<boolean>(false);
  const [timeLeft, setTimeLeft] = useState<TimerType>(initTimer);

  // ---------------------------- methods --------------------------
  const calculateTimeLeft = (): TimerType => {
    const difference = +expiryDate - +new Date();
    if (difference > 0) {
      setIsTime(true);
      return {
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60),
      };
    } else {
      setIsTime(false);
      if (onExpiryDate) {
        onExpiryDate(false);
      }
      return initTimer;
    }
  };

  const formatNumber = (num: number): string => {
    return num < 10 ? `0${num}` : `${num}`;
  };

  // ---------------------------- useEffects --------------------------
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);
    // Clear timeout if the component is unmounted
    return () => clearTimeout(timer);
  }, []);

  return (
    <Time>
      <Clock
        width={'20px'}
        height={'auto'}
        display={'flex'}
        alignItems={'center'}
        istime={isTime.toString()}
      >
        <ClockIcon />
      </Clock>
      <Typography
        variant={'xLarge'}
        color={isTime ? 'tertiary.600' : 'error.main'}
      >
        {`${formatNumber(timeLeft.hours)}:${formatNumber(
          timeLeft.minutes
        )}:${formatNumber(timeLeft.seconds)}`}
      </Typography>
    </Time>
  );
};
export default Timer;
