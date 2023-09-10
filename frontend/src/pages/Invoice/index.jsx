import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import moment from 'moment';
import ActivityIndicator from '../../components/LoadingPage';
import Timer from './Timer';
import 'react-toastify/dist/ReactToastify.min.css';
import styles from './index.module.scss';
import Expired from './Expired';
import Pending from './Pending';
import Successful from './Successful';
import Accordion from './Accordion';
import StepperVertical from './StepperVertical';
import { SOCIAL_ICONS } from '../../configs/consts';
import FooterSocialWrapper from '../../components/MainFooter/FooterSocialWrapper';
import { publicApi } from '../../services/_public';

export default function Invoice() {
  const { id } = useParams();
  const [statusErr, setStatusErr] = useState(0);
  const [data, setData] = useState([]);
  const [expired, setExpired] = useState(false);
  const [timer, setTimer] = useState({ fill: false, value: '' });
  const accordionItems = [
    {
      id: 1,
      title: 'How long will payment take?',
      content:
  <div className={styles.according} color="#666E7A">
    After sending
    &nbsp;
    {data.coin_code}
    (
    {data.network_name}
    ), you should wait for 3 confirmations of the blockchain.
    On average, one confirmation takes 10-60 minutes. As soon as the confirmation is received,
    amount will be sent to you account within 30 minutes - 3 hours.
  </div>,
    },
  ];
  const { mutate: getPaymentsId } = publicApi.useGetPaymentsWidthId(id);
  useEffect(() => {
    setInterval(() => {
      getPaymentsId({}, {
        onSuccess: (res) => {
          const date = moment(res.data.due_date);
          setTimer({ fill: true, date });
          setData(res.data);
          setStatusErr(200);
        },
        onError: (error) => {
          setStatusErr(error.msg.status);
        },
      });
    }, 5000);
  }, []);
  const timerComponent = (
    <Timer
      timer={timer}
      setData={setData}
      setExp={setExpired}
      completedAt={data.completed_at}
    />
  );
  if (statusErr === 0) return <ActivityIndicator />;
  let statusBox = <Pending data={data} timer={timerComponent} />;

  if (data.status === 'Pending') {
    <Pending data={data} />;
  } else if (data.status !== 'Expired' && data.status !== 'Confirming' && data.status !== 'Rejected') {
    statusBox = <Successful />;
  } else if (data.status === 'Expired' || expired || data.status === 'Rejected') {
    statusBox = <Expired data={data} />;
  }
  return (
    <div style={{
      display: 'flex', position: 'relative', flexDirection: 'column', justifyContent: 'space-between', backgroundColor: '#FAFAF9',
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
            && (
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
                <span style={{ fontWeight: 'bold' }}>Reference: </span>
                <span className={styles.reference}>
                  { data.reference }
                </span>
              </p>
              <p>
                <span style={{ fontWeight: 'bold' }}>Order ID: </span>
                <span className={styles.reference}>
                  { data.order_id || '-' }
                </span>
              </p>
              <p>
                <span style={{ fontWeight: 'bold' }}>Order description: </span>
                <span className={styles.reference}>
                  { data.order_description || '-' }
                </span>
              </p>
            </div>
            <div className={styles.divider} style={{ marginTop: 20, marginBottom: 20 }} />
            <StepperVertical data={data} />
            <div className={styles.divider} style={{ marginTop: 20, marginBottom: 20 }} />
            <div>
              <Accordion data={accordionItems} />
            </div>
            <div className={styles.divider} style={{ marginTop: 20, marginBottom: 20 }} />
            <div>
              <span className={styles.zionFooter}>Zion</span>
              <div className={styles.footer} style={{ display: 'flex' }}>
                <p>Commission</p>
                <p className={styles.footerItem}>Referral program</p>
                <p className={styles.footerItem}>Privacy policy</p>
              </div>
              <div className={styles.footer} style={{ display: 'flex' }}>
                <p>Terms of use</p>
                <p className={styles.footerItem}>About us</p>
                <p className={styles.footerItem}>Help</p>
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
      </div>
    </div>
  );
}
