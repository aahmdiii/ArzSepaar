import React, { useEffect, useState } from 'react';
import { HiOutlineClock } from 'react-icons/hi';
import moment from 'moment';
import Countdown, { zeroPad } from 'react-countdown';
import styles from './index.module.scss';

export default function Timer({
  timer,
  setExp,
  completedAt,
}) {
  const [expired, setExpired] = useState(false);
  const timeCounter = () => {
    const now = moment();
    const diff = timer?.date.diff(now);
    if (diff < 0) {
      setExpired(true);
      setExp([]);
    }
    const renderer = ({
      hours,
      minutes,
      seconds,
    }) => (
      <span>
        { zeroPad(hours) }
        :
        { zeroPad(minutes) }
        :
        { zeroPad(seconds) }
      </span>
    );
    return (
      <div>
        <Countdown date={Date.now() + diff} renderer={renderer} />
      </div>
    );
  };

  useEffect(() => {
    const secTimer = setInterval(() => {
      if (expired) clearInterval(secTimer);
      timeCounter();
    }, 1000);

    return () => clearInterval(secTimer);
  }, []);

  let message = '';
  let time = '';
  if (completedAt) {
    message = '00:00:00';
  } else if (expired) {
    message = '00:00:00';
  } else {
    time = (
      <>
        {timeCounter()}
      </>
    );
  }
  let color;
  if (expired) {
    color = styles.backgroundExpired;
  } else {
    color = styles.back;
  }

  return (
    <div className={`${styles.wrapper} ${color}`}>
      <HiOutlineClock className={styles.icon} />
      {time}
      <div>{message}</div>
    </div>
  );
}
