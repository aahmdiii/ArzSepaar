import { Clock, Time } from '@checkout/app/modules/payment/core/styled';
import ClockIcon from '@new-zion/assets/svg/black-clock.svg';
import Typography from '@mui/material/Typography';
import React, { FC, useEffect, useState } from 'react';
import { initTimer } from '@checkout/app/modules/payment/core/constant';
import { TimerType } from '@checkout/app/modules/payment/core/model';

type Props = {
  expiryDate: Date;
  isPause: boolean;
  onExpiryDate?: () => void;
};

const Timer: FC<Props> = ({ expiryDate, isPause, onExpiryDate }) => {
  // ---------------------------- variables --------------------------
  const [isTime, setIsTime] = useState<boolean | null>(null);
  const calculateTime = (): TimerType => {
    const difference = +expiryDate - +new Date();
    if (difference > 0) {
      return {
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60),
      };
    } else {
      return initTimer;
    }
  };
  const [timeLeft, setTimeLeft] = useState<TimerType>(calculateTime());
  // ---------------------------- methods --------------------------
  const calculateTimeLeft = () => {
    const time = calculateTime();
    if (time === initTimer) {
      setIsTime(false);
      if (onExpiryDate) {
        onExpiryDate();
      }
    } else {
      setIsTime(true);
      if (!isPause) setTimeLeft(time);
    }
  };
  const formatNumber = (num: number): string => {
    return num < 10 ? `0${num}` : `${num}`;
  };

  // ---------------------------- useEffects --------------------------
  useEffect(() => {
    const timer = setInterval(() => {
      calculateTimeLeft();
    }, 1000);
    // Clear timeout if the component is unmounted
    return () => clearTimeout(timer);
  }, [timeLeft]);

  return (
    <Time>
      <Clock
        width={'20px'}
        height={'auto'}
        display={'flex'}
        alignItems={'center'}
        isTime={isTime}
      >
        <ClockIcon />
      </Clock>
      <Typography
        variant={'xLarge'}
        color={isTime !== false ? 'tertiary.600' : 'error.main'}
      >
        {`${formatNumber(timeLeft.hours)}:${formatNumber(
          timeLeft.minutes
        )}:${formatNumber(timeLeft.seconds)}`}
      </Typography>
    </Time>
  );
};
export default Timer;
