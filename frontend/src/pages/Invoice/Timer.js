import React, { useEffect, useState } from "react";
import styles from './Timer.module.scss';
import { HiOutlineClock } from "react-icons/hi";
import moment from "moment";

export default function Timer ({ timer, setExp,completed_at }) {
  const [tempTime, setTime] = useState(timer);
  const [expired, setExpired] = useState(false);
  const [hr, setHr] = useState(0);
  const [min, setMin] = useState(0);
  const [sec, setSec] = useState(0);

  useEffect(() => {
    if (tempTime < 0) {
      setExpired(true);
      setExp([]);
    }
    setHr(moment.duration(tempTime)._data.hours < 10 ? "0" + moment.duration(tempTime)._data.hours : moment.duration(tempTime)._data.hours);
    setMin(moment.duration(tempTime)._data.minutes < 10 ? "0" + moment.duration(tempTime)._data.minutes : moment.duration(tempTime)._data.minutes);
    setSec(moment.duration(tempTime)._data.seconds < 10 ? "0" + moment.duration(tempTime)._data.seconds : moment.duration(tempTime)._data.seconds);
  }, [tempTime]);

  useEffect(() => {
    let secTimer = setInterval(() => {
      if (expired) clearInterval(secTimer);
      else setTime((old) => old - 1000);
    }, 1000);

    return () => clearInterval(secTimer);
  }, [])

  let x ="";
  if(completed_at){
    x="Successful";
  }
  else if(expired){
    x="Expired";
  }
  console.log(completed_at)

  return (
    <div className={styles.wrapper}>
      <HiOutlineClock className={styles.icon} />
      {!expired && (
        <>
          <div>{hr ?? "00"}</div>
          <div>:</div>
          <div>{min ?? "00"}</div>
          <div>:</div>
          <div>{sec ?? "00"}</div>
        </>
      )}
      <div>{x}</div>
    </div>
  );
};

