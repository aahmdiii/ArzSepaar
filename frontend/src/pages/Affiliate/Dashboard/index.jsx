import React, { useEffect, useState } from 'react';
import styles from './index.module.scss';
import TipTextBox from '../../Invoice/Tip';
import Button from '../../../components/Button';
import WidgetCards from './WidgetCards';
import Statistics from './Statistics';
import Offers from './Offers';
import { stats } from '../../../apis';

export default function Dashboard() {
  const dataForTipTextBox = {
    title: <div className={styles.title}>Affiliate program</div>,
    text:
  <div>
    <div className={styles.top}>
      Zion affiliate program allows you to earn money by inviting users.
      You are going to receive passive income from every transaction shop makes.
      <span>&nbsp;Read more about affiliate program.</span>
      <br />
      To join affiliate program and start inviting users
      you will need to sign additional agreement.
    </div>
    <Button
      title="Become a partner"
      style={{
        color: '#fff',
        backgroundColor: '#65B567',
        height: 42,
        paddingTop: 0,
        paddingBottom: 0,
        opacity: 0.5,
      }}
    />
  </div>,
  };
  const [data, setData] = useState();
  function cardData() {
    stats().then((res) => {
      setData(res);
    });
  }
  useEffect(() => {
    cardData();
  }, []);
  return (
    <div className={styles.container}>
      <div className={styles.dashboardWrapper}>
        <div className={styles.wrapper}>
          <TipTextBox data={dataForTipTextBox} />
          <WidgetCards data={data} />
          <Statistics />
          <Offers />
        </div>
      </div>
    </div>
  );
}
