import React, { useEffect, useState } from 'react';
import { HiOutlineClock } from 'react-icons/hi';
import moment from 'moment';
import Countdown, { zeroPad } from 'react-countdown';
import styles from './Timer.module.scss';

export default function Timer({ timer, setExp, completedAt }) {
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
    message = 'Successful';
  } else if (expired) {
    message = 'Expired';
  } else {
    time = (
      <>
        {timeCounter()}
      </>
    );
  }

  return (
    <div className={styles.wrapper}>
      <HiOutlineClock className={styles.icon} />
      {time}
      <div>{message}</div>
    </div>
  );
}
