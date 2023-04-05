import React, { useEffect, useState } from 'react';
import { HiOutlineClock } from 'react-icons/hi';
import moment from 'moment';
import styles from './Timer.module.scss';

export default function Timer({ timer, setExp, completed_at }) {
  const [expired, setExpired] = useState(false);
  const [hr, setHr] = useState(0);
  const [min, setMin] = useState(0);
  const [sec, setSec] = useState(0);

  const timeCounter = () => {
    const now = moment();
    const diff = timer?.date.diff(now);
    if (diff < 0) {
      setExpired(true);
      setExp([]);
    }
    setHr(moment.duration(diff)._data.hours < 10 ? `0${moment.duration(diff)._data.hours}` : moment.duration(diff)._data.hours);
    setMin(moment.duration(diff)._data.minutes < 10 ? `0${moment.duration(diff)._data.minutes}` : moment.duration(diff)._data.minutes);
    setSec(moment.duration(diff)._data.seconds < 10 ? `0${moment.duration(diff)._data.seconds}` : moment.duration(diff)._data.seconds);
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
  if (completed_at) {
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
