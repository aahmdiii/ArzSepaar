import React, { useEffect, useState } from 'react';
import { HiOutlineClock } from 'react-icons/hi';
import moment from 'moment';
import styles from './Timer.module.scss';

export default function Timer({ timer, setExp, completedAt }) {
  const [expired, setExpired] = useState(false);
  const [hr, setHr] = useState(0);
  const [min, setMin] = useState(0);
  const [sec, setSec] = useState(0);

  const timeCounter = () => {
    const now = moment();
    const diff = timer?.date.diff(now);
    // eslint-disable-next-line
    const data = moment.duration(diff)._data;
    if (diff < 0) {
      setExpired(true);
      setExp([]);
    }
    setHr(data.hours < 10 ? `0${data.hours}` : data.hours);
    setMin(data.minutes < 10 ? `0${data.minutes}` : data.minutes);
    setSec(data.seconds < 10 ? `0${data.seconds}` : data.seconds);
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
        <div>{hr ?? '00'}</div>
        <div>:</div>
        <div>{min ?? '00'}</div>
        <div>:</div>
        <div>{sec ?? '00'}</div>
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
