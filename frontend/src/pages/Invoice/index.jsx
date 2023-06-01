/* eslint-disable */
import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import moment from 'moment';
import ActivityIndicator from '../../components/elements/LoadingPage';
import Timer from './Timer';
import 'react-toastify/dist/ReactToastify.min.css';
import { getOrder } from '../../apis';
import styles from './index.module.scss';
import Expired from './Expired';
import Pending from './Pending';
import Successful from './Successful';
import Accordion from './Accordion';
import StepperVertical from './StepperVertical';
import { SOCIAL_ICONS } from '../../configs/consts';
import FooterSocialWrapper from '../../components/elements/MainFooter/FooterSocialWrapper';

export default function Invoice() {
  const [searchParams] = useSearchParams();
  const id = searchParams.get('id');
  const [statusErr, setStatusErr] = useState(0);
  const [data, setData] = useState([]);
  const [expired, setExpired] = useState(false);
  const [timer, setTimer] = useState({ fill: false, value: '' });
  const accordionItems = [
    {
      id: 1,
      title: 'How long will payment take?',
      content: `After sending ${data.coin_code}(${data.network_name}) , you should wait for 3 confirmations of the blockchain. On average, one confirmation takes 10-60 minutes. As soon as the confirmation is received, amount will be sent to you account within 30 minutes - 3 hours.`,
    },
  ];
  useEffect(() => {
    setInterval(() => {
      getOrder(id).then((res) => {
        const date = moment(res.due_date);

        setTimer({ fill: true, date });
        setData(res);
        console.log(res);
        if (res.error) {
          setStatusErr(res.msg.status);
        } else setStatusErr(200);
      });
    }, 5000);
  }, []);
  let timerComponent = <Timer
      timer={timer}
      setData={setData}
      setExp={setExpired}
      completedAt={data.completed_at}
  />;
  if (statusErr === 0) return <ActivityIndicator />;
  let statusBox = <Pending data={data} timer={timerComponent} />;

  if(data.invoice_status === 'Pending' ){
    <Pending data={data} />;
  }else  if (data.invoice_status !== 'Expired' && data.invoice_status !== 'Confirming' && data.invoice_status !== 'Rejected') {
    statusBox = <Successful />;
  } else if (data.invoice_status === 'Expired' || expired || data.invoice_status === 'Rejected') {
    statusBox = <Expired data={data} />;
  }
  return (
    <div style={{
      height: '100vh', display: 'flex', position: 'relative', flexDirection: 'column', justifyContent: 'space-between', backgroundColor: '#FAFAF9',
    }}
    >
      <div className={styles.header}>
        <h2>
          <span>DB Zion</span>
        </h2>
      </div>
      <div className={styles.container}>
        <div className={styles.wrapper}>
          <div className={styles.sideStatus} style={{ padding: '11px' }}>
            <h2 className={styles.headerTitle}>DB Zion</h2>
            <div className={styles.caption} style={{ opacity: 1 }}>
              The address is valid for the specified period only
            </div>
            {timer.fill
            &&
            (
                <div className={styles.timerSection}>
                  <Timer
                      timer={timer}
                      setData={setData}
                      setExp={setExpired}
                      completedAt={data.completed_at}
                  />
                </div>
            )}
            <div>
              <p>
                <span style={{ fontWeight: 'bold' }}>Order Reference: </span>
                { data.invoice_reference }
              </p>
              <p><span style={{ fontWeight: 'bold' }}>Order description: </span>Premium subscription payment for my blog</p>
            </div>
            <div className={styles.divider} style={{ marginTop: 20, marginBottom: 20 }} />
            <StepperVertical data={data} />
            <div className={styles.divider} style={{ marginTop: 20, marginBottom: 20 }} />
            <div>
              <Accordion data={accordionItems} />
            </div>
            <div className={styles.divider} style={{ marginTop: 20, marginBottom: 20 }} />
            <div>
              <h5>Zion</h5>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <p>Commission</p>
                <p>Referral program</p>
                <p>Privacy policy</p>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <p>Terms of use</p>
                <p>About us</p>
                <p>Help</p>
              </div>
            </div>
            <div className={styles.iconSocialWrapper}>
              {
                SOCIAL_ICONS.map((i) => (
                  <FooterSocialWrapper
                    key={i.component}
                    component={i.component}
                  />
                ))
              }
            </div>
          </div>
          <div className={styles.statusBox}>
            {statusBox}
          </div>
        </div>
        <ToastContainer hideProgressBar closeButton={false} />
      </div>
    </div>
  );
}
